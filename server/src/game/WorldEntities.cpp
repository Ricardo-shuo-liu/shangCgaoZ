// 联机范围内共享实体：怪物 / 掉落武器 / 跳舞状态（按距离分发 + 客户端懒加载）
#include "GameServer.hpp"
#include <cmath>
#include <cstdio>
#include <cstdarg>
#include <algorithm>

namespace {
const double ENT_VIS_RANGE = 135.0;   // 服务端按此半径向客户端分发实体
const int MAX_ENT_PER_OWNER = 18;
const uint64_t ENT_SYNC_INTERVAL = 160;
const uint64_t ENT_TICK_INTERVAL = 250;
const uint64_t ENT_TTL = 4000;

std::string fmtEnt(const char *f, ...) {
    char buf[512]; va_list ap; va_start(ap, f);
    int n = std::vsnprintf(buf, sizeof(buf), f, ap); va_end(ap);
    if (n < 0) return "";
    return std::string(buf, std::min((size_t)n, sizeof(buf) - 1));
}
bool goodNum(const Json &j, const char *k, double &out) {
    const Json *v = j.get(k);
    if (!v || v->type != Json::Num || !std::isfinite(v->num)) return false;
    out = v->num; return true;
}
std::string cleanRole(const std::string &r) {
    std::string s;
    for (char ch : r) {
        if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || (ch >= '0' && ch <= '9') || ch == '_') s += ch;
        if (s.size() >= 24) break;
    }
    return s;
}
}

void GameServer::handleEntSync(Client &c, const Json &j) {
    if (!c.inWorld || c.matchId >= 0) return;
    if (now - c.lastEntSyncAt < ENT_SYNC_INTERVAL) return;
    c.lastEntSyncAt = now;
    const Json *arr = j.get("e");
    if (!arr || !arr->isArr()) return;
    // 清理该玩家上一轮上报的全部实体，再写入本轮清单（空数组即全部撤销）
    ents.erase(std::remove_if(ents.begin(), ents.end(), [&](const WorldEnt &e) { return e.owner == c.id; }), ents.end());
    int count = 0;
    for (const Json &it : arr->arr) {
        if (!it.isObj() || count >= MAX_ENT_PER_OWNER) continue;
        double x, y, z, yaw;
        if (!goodNum(it, "x", x) || !goodNum(it, "y", y) || !goodNum(it, "z", z)) continue;
        yaw = it.getNum("yaw", 0);
        if (!std::isfinite(yaw)) yaw = 0;
        WorldEnt e;
        e.owner = c.id;
        long long eid = std::max(0LL, std::min(0xFFFFFFFFLL, (long long)it.getInt("id", 0)));
        e.eid = (uint32_t)eid;
        e.uid = ((uint64_t)c.id << 32) | e.eid;
        e.role = cleanRole(it.getStr("r", ""));
        if (e.role.empty()) continue;
        e.x = std::max(-2500.0, std::min(2500.0, x));
        e.y = std::max(-500.0, std::min(500.0, y));
        e.z = std::max(-2500.0, std::min(2500.0, z));
        e.yaw = yaw;
        e.hp = std::max(0, std::min(100000, it.getInt("hp", 0)));
        e.maxHp = std::max(0, std::min(100000, it.getInt("mh", 0)));
        e.flags = std::max(0, std::min(15, it.getInt("f", 0)));
        e.updatedAt = now;
        ents.push_back(e);
        count++;
    }
    c.lastEnts.clear(); // 立即触发向该客户端回送过滤后的快照
}

void GameServer::handleEntHit(Client &c, const Json &j) {
    if (!c.inWorld) return;
    uint64_t uid = (uint64_t)std::max(0LL, (long long)j.getNum("uid", 0));
    int dmg = std::max(0, std::min(500, j.getInt("d", 0)));
    if (!uid || dmg <= 0) return;
    uint32_t owner = (uint32_t)(uid >> 32);
    Client *target = byId(owner);
    if (!target || target == &c || !target->inWorld) return;
    send(*target, fmtEnt("{\"t\":\"ehit\",\"uid\":%llu,\"d\":%d}", (unsigned long long)uid, dmg));
}

std::string GameServer::buildEntsJson(const Client &c) const {
    std::string s = "[";
    bool first = true;
    for (const WorldEnt &e : ents) {
        if (e.owner == c.id) continue;
        double dx = e.x - c.x, dz = e.z - c.z;
        if (dx * dx + dz * dz > ENT_VIS_RANGE * ENT_VIS_RANGE) continue;
        if (!first) s += ",";
        first = false;
        s += fmtEnt("[%llu,%u,\"%s\",%.2f,%.2f,%.2f,%.2f,%d,%d,%d]",
                    (unsigned long long)e.uid, e.owner, e.role.c_str(), e.x, e.y, e.z, e.yaw, e.hp, e.maxHp, e.flags);
    }
    s += "]";
    return s;
}

void GameServer::tickEnts() {
    // 过期实体清理（断线/停止上报的客户端）
    ents.erase(std::remove_if(ents.begin(), ents.end(), [&](const WorldEnt &e) { return now - e.updatedAt > ENT_TTL; }), ents.end());
    if (now - lastEntTick < ENT_TICK_INTERVAL) return;
    lastEntTick = now;
    for (auto &c : clients) {
        if (!c.used || !c.helloDone || !c.inWorld || c.matchId >= 0 || !c.upgraded) continue;
        std::string body = buildEntsJson(c);
        if (body == c.lastEnts) continue;
        c.lastEnts = body;
        send(c, "{\"t\":\"ents\",\"e\":" + body + "}");
    }
}
