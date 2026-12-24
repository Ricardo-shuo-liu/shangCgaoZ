// 会话、漫游大厅、欢迎快照与消息分发
#include "GameServer.hpp"
#include <cmath>
#include <cstdarg>
#include <cstdio>
#include <algorithm>

namespace {
std::string fmt(const char *f, ...) {
    char buf[1024]; va_list ap; va_start(ap, f);
    int n = std::vsnprintf(buf, sizeof(buf), f, ap); va_end(ap);
    if (n < 0) return "";
    return std::string(buf, std::min((size_t)n, sizeof(buf) - 1));
}
bool finiteNum(const Json &j, const char *key, double &out) {
    const Json *v = j.get(key);
    if (!v || v->type != Json::Num || !std::isfinite(v->num)) return false;
    out = v->num; return true;
}
}

GameServer::GameServer(int maxClients_, const Config &config) : cfg(config), maxClients(maxClients_) {
    clients.resize(maxClients);
    rooms.resize(32);
    lotDamage.resize(cfg.buildings.size());
    for (size_t i = 0; i < cfg.buildings.size(); i++) { lotDamage[i].until.assign(cfg.buildings[i].cellCount(), 0); lotDamage[i].stage.assign(cfg.buildings[i].cellCount(), 0); }
}

Client *GameServer::acceptClient(sock_t fd, const std::string &ip) {
    for (auto &c : clients) {
        if (c.used) continue;
        c = Client();
        c.used = true; c.fd = fd; c.ip = ip; c.matchId = -1;
        c.connectedAt = c.lastSeen = c.lastPingAt = now;
        c.id = ++nextClientId; if (c.id == 0) c.id = ++nextClientId;
        c.out.reserve(OUTBUF_LIMIT);
        totalConnections++;
        return &c;
    }
    return nullptr;
}

bool GameServer::sendRaw(Client &c, const std::string &bytes) {
    if (!c.used || c.closeAfterWrite) return false;
    if (c.outoff > 0 && c.out.size() - c.outoff + bytes.size() > OUTBUF_LIMIT) {
        c.out.erase(0, c.outoff); c.outoff = 0;
    }
    if (c.out.size() - c.outoff + bytes.size() > OUTBUF_LIMIT) { c.closeAfterWrite = true; return false; }
    c.out.append(bytes);
    return true;
}
bool GameServer::send(Client &c, const std::string &text) {
    if (!c.used || !c.upgraded || c.closeAfterWrite) return false;
    return sendRaw(c, ws::textFrame(text));
}

void GameServer::closeClient(Client &c) {
    if (!c.used) return;
    onDisconnect(c);
    if (c.file) { std::fclose(c.file); c.file = nullptr; }
    if (c.fd != BAD_SOCK) { closesocket(c.fd); c.fd = BAD_SOCK; }
    c = Client(); c.matchId = -1;
}

Client *GameServer::byId(uint32_t id) {
    if (!id) return nullptr;
    for (auto &c : clients) if (c.used && c.helloDone && c.id == id) return &c;
    return nullptr;
}
int GameServer::worldOnline() const {
    int n = 0; for (auto &c : clients) if (c.used && c.helloDone && c.inWorld) n++; return n;
}
void GameServer::broadcastWorld(const std::string &msg, Client *except) {
    for (auto &c : clients) if (c.used && c.helloDone && c.inWorld && &c != except) send(c, msg);
}
void GameServer::broadcastAll(const std::string &msg, Client *except) {
    for (auto &c : clients) if (c.used && c.helloDone && &c != except) send(c, msg);
}
void GameServer::queueCounts(int &q1, int &q3, int &q5) const {
    q1 = q3 = q5 = 0;
    for (auto &c : clients) {
        if (!c.used || !c.helloDone || c.matchId >= 0) continue;
        if (c.queueMode == 1) q1++; else if (c.queueMode == 3) q3++; else if (c.queueMode == 5) q5++;
    }
}
void GameServer::broadcastQueues() {
    int a, b, d; queueCounts(a, b, d);
    broadcastAll(fmt("{\"t\":\"queues\",\"q1\":%d,\"q3\":%d,\"q5\":%d}", a, b, d));
}

std::string GameServer::healthJson() {
    return fmt("{\"ok\":true,\"online\":%d,\"name\":\"shanggao-campus-server\",\"version\":\"2.0.0\"}", worldOnline());
}
std::string GameServer::statusJson() {
    int activeMatches = 0, activeRooms = 0, damagedCells = 0;
    for (auto &m : matches) if (m.active) activeMatches++;
    for (auto &r : rooms) if (r.active) activeRooms++;
    for (auto &ld : lotDamage) damagedCells += ld.damagedCount();
    return fmt("{\"ok\":true,\"version\":\"2.0.0\",\"online\":%d,\"matches\":%d,\"tempRooms\":%d,\"damagedCells\":%d,\"connections\":%llu,\"chats\":%llu,\"matchesPlayed\":%llu,\"repairSeconds\":%.1f}",
               worldOnline(), activeMatches, activeRooms, damagedCells, (unsigned long long)totalConnections, (unsigned long long)totalChats, (unsigned long long)totalMatches, cfg.repairMs / 1000.0);
}

void GameServer::sendWorldJoin(Client &c, const char *type) {
    int q1, q3, q5; queueCounts(q1, q3, q5);
    std::string s = std::string("{\"t\":\"") + type + "\",\"id\":" + std::to_string(c.id) + ",\"name\":" + jsonEscape(c.name) +
        ",\"ti\":" + jsonEscape(c.title) + ",\"online\":" + std::to_string(worldOnline()) + ",\"repairMs\":" + std::to_string(cfg.repairMs) + ",\"players\":[";
    bool first = true;
    for (auto &o : clients) {
        if (!o.used || !o.helloDone || !o.inWorld || o.id == c.id) continue;
        if (!first) s += ","; first = false;
        s += fmt("{\"id\":%u,\"name\":", o.id) + jsonEscape(o.name) + ",\"ti\":" + jsonEscape(o.title) + fmt(",\"x\":%.2f,\"y\":%.2f,\"z\":%.2f,\"yaw\":%.2f,\"fl\":%d,\"w\":%d,\"wp\":%d}", o.x, o.y, o.z, o.yaw, o.fl, o.wanted, o.weapon);
    }
    s += "],\"ents\":" + buildEntsJson(c) + ",\"damaged\":"; appendDamagedJson(s);
    s += ",\"tempRooms\":" + buildRoomsJson();
    s += fmt(",\"queues\":{\"1\":%d,\"3\":%d,\"5\":%d},\"zone\":{\"x0\":%.1f,\"z0\":%.1f,\"x1\":%.1f,\"z1\":%.1f},\"unix\":%llu}",
             q1, q3, q5, cfg.zoneX0, cfg.zoneZ0, cfg.zoneX1, cfg.zoneZ1, (unsigned long long)util::wallSeconds());
    send(c, s);
}
void GameServer::broadcastJoin(Client &c) {
    std::string s = fmt("{\"t\":\"join\",\"p\":{\"id\":%u,\"name\":", c.id) + jsonEscape(c.name) + ",\"ti\":" + jsonEscape(c.title) +
        fmt(",\"x\":%.2f,\"y\":%.2f,\"z\":%.2f,\"yaw\":%.2f,\"fl\":%d,\"w\":%d,\"wp\":%d}}", c.x, c.y, c.z, c.yaw, c.fl, c.wanted, c.weapon);
    broadcastWorld(s, &c);
}
void GameServer::broadcastLeave(Client &c) {
    broadcastWorld(fmt("{\"t\":\"leave\",\"id\":%u}", c.id), &c);
}

void GameServer::handleHello(Client &c, const Json &j) {
    c.name = util::cleanText(j.getStr("name", ""), 48);
    if (c.name.empty()) c.name = "同学" + std::to_string(c.id % 10000);
    c.title = util::cleanText(j.getStr("ti", ""), 36);
    double d;
    if (finiteNum(j, "x", d)) c.x = std::max(-2500.0, std::min(2500.0, d));
    if (finiteNum(j, "y", d)) c.y = std::max(-500.0, std::min(500.0, d));
    if (finiteNum(j, "z", d)) c.z = std::max(-2500.0, std::min(2500.0, d));
    if (finiteNum(j, "yaw", d)) c.yaw = d;
    c.fl = j.getInt("fl", 0) & 0xffff; c.weapon = std::max(0, std::min(3, j.getInt("wp", 0)));
    c.wanted = std::max(0, std::min(5, j.getInt("w", 0)));
    c.helloDone = true; c.inWorld = true; c.matchId = -1; c.queueMode = 0; c.dirty = true;
    sendWorldJoin(c, "welcome");
    broadcastJoin(c);
    broadcastQueues();
}

void GameServer::onPong(Client &c) { c.lastSeen = now; }

void GameServer::handleState(Client &c, const Json &j) {
    if (!c.inWorld || c.matchId >= 0) return;
    double d; bool changed = false;
    if (finiteNum(j, "x", d)) { c.x = std::max(-2500.0, std::min(2500.0, d)); changed = true; }
    if (finiteNum(j, "y", d)) { c.y = std::max(-500.0, std::min(500.0, d)); changed = true; }
    if (finiteNum(j, "z", d)) { c.z = std::max(-2500.0, std::min(2500.0, d)); changed = true; }
    if (finiteNum(j, "yaw", d)) { c.yaw = d; changed = true; }
    int fl = j.getInt("fl", c.fl) & 0xffff; if (fl != c.fl) { c.fl = fl; changed = true; }
    int w = std::max(0, std::min(5, j.getInt("w", c.wanted))); if (w != c.wanted) { c.wanted = w; changed = true; }
    int wp = std::max(0, std::min(3, j.getInt("wp", c.weapon))); if (wp != c.weapon) { c.weapon = wp; changed = true; }
    if (changed) c.dirty = true;
}

void GameServer::handleFx(Client &c, const Json &j) {
    uint64_t sec = now / 1000;
    if (c.rateSec != sec) { c.rateSec = sec; c.rateFx = 0; c.rateHits = 0; c.rateMsgs = 0; }
    if (c.rateFx >= 36) return;
    c.rateFx++;
    if (!c.inWorld && c.matchId < 0) return;
    std::string k = j.getStr("k", "");
    if (k != "shot" && k != "boom" && k != "muzzle") return;
    double x = j.getNum("x", 0), y = j.getNum("y", 0), z = j.getNum("z", 0);
    double dx = j.getNum("dx", 0), dy = j.getNum("dy", 0), dz = j.getNum("dz", 0);
    if (!std::isfinite(x) || !std::isfinite(y) || !std::isfinite(z)) return;
    int w = std::max(0, std::min(2, j.getInt("w", 0)));
    std::string msg = fmt("{\"t\":\"fx\",\"id\":%u,\"k\":\"%s\",\"x\":%.2f,\"y\":%.2f,\"z\":%.2f,\"dx\":%.3f,\"dy\":%.3f,\"dz\":%.3f,\"w\":%d}",
                          c.id, k.c_str(), x, y, z, dx, dy, dz, w);
    if (c.matchId >= 0) {
        BattleMatch *m = matchBySession(c.matchId);
        if (m) matchSendParticipants(*m, msg, c.id);
    } else broadcastWorld(msg, &c);
}

void GameServer::handleMessage(Client &c, const std::string &msg) {
    Json j;
    try { j = parseJson(msg); } catch (...) { return; }
    if (!j.isObj()) return;
    std::string t = j.getStr("t", "");
    if (t == "ping") {
        double ts = j.getNum("ts", 0);
        send(c, fmt("{\"t\":\"pong\",\"ts\":%.0f,\"now\":%llu}", ts, (unsigned long long)(util::wallSeconds() * 1000ULL)));
        return;
    }
    if (!c.helloDone) { if (t == "hello") handleHello(c, j); return; }
    if (t == "hello") { handleHello(c, j); return; }
    if (t == "state") { handleState(c, j); return; }
    if (t == "fx") { handleFx(c, j); return; }
    if (t == "entsync") { handleEntSync(c, j); return; }
    if (t == "ehit") { handleEntHit(c, j); return; }
    if (t == "blast") { handleBlast(c, j); return; }
    if (t == "chat") { handleChat(c, j); return; }
    if (t == "chat_new") { handleChatNew(c, j); return; }
    if (t == "chat_join") { handleChatJoin(c, j); return; }
    if (t == "chat_leave") { handleChatLeave(c, j); return; }
    if (t == "queue") { handleQueue(c, j); return; }
    if (t == "queue_cancel") { handleQueueCancel(c); return; }
    if (t == "mstate") { handleMState(c, j); return; }
    if (t == "mhit") { handleMHit(c, j); return; }
    if (t == "mblast") { handleMBlast(c, j); return; }
    if (t == "mleave") { handleMLeave(c); return; }
}

void GameServer::onDisconnect(Client &c) {
    if (!c.helloDone) return;
    c.queueMode = 0;
    roomMemberLeft(c.id);
    if (c.matchId >= 0) matchRemoveClient(c);
    if (c.inWorld) broadcastLeave(c);
    ents.erase(std::remove_if(ents.begin(), ents.end(), [&](const WorldEnt &e) { return e.owner == c.id; }), ents.end());
    c.helloDone = false; c.inWorld = false;
    broadcastQueues();
}

void GameServer::tick() {
    // 1) 漫游增量快照
    std::string snap = "{\"t\":\"snap\",\"p\":[";
    bool any = false;
    for (auto &c : clients) {
        if (!c.used || !c.helloDone || !c.inWorld || !c.dirty) continue;
        if (any) snap += ","; any = true;
        snap += fmt("[%u,%.2f,%.2f,%.2f,%.2f,%d,%d,%d]", c.id, c.x, c.y, c.z, c.yaw, c.fl, c.wanted, c.weapon);
        c.dirty = false;
    }
    if (any) { snap += "]}"; broadcastWorld(snap); }
    tickEnts();
    tickDestruction();
    tickRooms();
    tickMatches();
}
