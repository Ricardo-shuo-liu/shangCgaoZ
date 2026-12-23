// 校园对战：1v1 / 3v3 / 5v5 匹配、独立对局实例、服务端血量/击杀/复活/结算
#include <cstdarg>
#include "GameServer.hpp"
#include <cmath>
#include <algorithm>
#include <vector>

static const uint64_t MATCH_END_LINGER_MS = 45000ULL;
static const uint64_t MATCH_RESPAWN_MS_DEFAULT = 3000ULL;

static std::string fmtB(const char *f, ...) {
    char buf[1024]; va_list ap; va_start(ap, f);
    int n = std::vsnprintf(buf, sizeof(buf), f, ap); va_end(ap);
    if (n < 0) return "";
    return std::string(buf, std::min((size_t)n, sizeof(buf) - 1));
}

BattleMatch *GameServer::matchBySession(int sessionId) {
    if (sessionId < 0) return nullptr;
    for (auto &m : matches) if (m.active && m.id == (uint32_t)sessionId) return &m;
    return nullptr;
}
int GameServer::matchFindPart(BattleMatch &m, uint32_t cid) {
    for (int i = 0; i < MAX_PARTICIPANTS; i++) if (m.p[i].used && m.p[i].cid == cid) return i;
    return -1;
}
int GameServer::matchConnected(const BattleMatch &m, int team) const {
    int n = 0;
    for (auto &p : m.p) if (p.used && p.connected && (team < 0 || p.team == team)) n++;
    return n;
}
void GameServer::spawnPoint(const BattleMatch &m, const BattlePlayer &p, double &x, double &z, double &yaw) const {
    const auto &list = cfg.spawns[p.team == 0 ? 0 : 1];
    int idx = std::max(0, std::min((int)list.size() - 1, p.teamSlot));
    if (m.mode == 1) idx = 0;
    x = list[idx].x; z = list[idx].z; yaw = cfg.spawnYaw[p.team == 0 ? 0 : 1];
}
void GameServer::matchSendParticipants(const BattleMatch &m, const std::string &msg, uint32_t exceptCid) {
    for (auto &p : m.p) {
        if (!p.used || !p.connected || p.cid == exceptCid) continue;
        Client *c = byId(p.cid); if (c) send(*c, msg);
    }
}
void GameServer::matchSendStat(BattleMatch &m) {
    std::string msg;
    if (m.state == 1) {
        uint64_t el = now - m.startedAt, left = el < m.durationMs ? m.durationMs - el : 0;
        msg = fmtB("{\"t\":\"mstat\",\"mid\":%u,\"state\":1,\"s0\":%d,\"s1\":%d,\"leftMs\":%llu,\"target\":%d,\"mode\":%d}", m.id, m.score[0], m.score[1], (unsigned long long)left, m.target, m.mode);
    } else if (m.state == 0) {
        uint64_t cd = m.liveAt > now ? m.liveAt - now : 0;
        msg = fmtB("{\"t\":\"mstat\",\"mid\":%u,\"state\":0,\"s0\":0,\"s1\":0,\"leftMs\":%llu,\"target\":%d,\"mode\":%d}", m.id, (unsigned long long)cd, m.target, m.mode);
    } else {
        msg = fmtB("{\"t\":\"mstat\",\"mid\":%u,\"state\":2,\"s0\":%d,\"s1\":%d,\"leftMs\":0,\"target\":%d,\"mode\":%d}", m.id, m.score[0], m.score[1], m.target, m.mode);
    }
    matchSendParticipants(m, msg, 0);
    m.lastStat = now;
}
void GameServer::matchSendSnapshot(BattleMatch &m) {
    std::string msg = "{\"t\":\"msnap\",\"p\":[";
    bool first = true;
    for (auto &p : m.p) {
        if (!p.used || !p.connected) continue;
        if (!first) msg += ","; first = false;
        msg += fmtB("[%u,%.2f,%.2f,%.2f,%.2f,%d,%d,%d,%d]", p.cid, p.x, p.y, p.z, p.yaw, p.fl | (p.alive ? 0 : 8), p.hp, p.alive, p.wp);
    }
    msg += "]}";
    matchSendParticipants(m, msg, 0);
    m.lastSnap = now;
}
void GameServer::returnClientToWorld(Client &c, const char *type) {
    c.matchId = -1;
    c.inWorld = true; c.dirty = true; c.queueMode = 0;
    c.x = c.mx; c.y = c.my; c.z = c.mz; c.yaw = c.myaw; c.fl = 0; c.weapon = 0;
    if (c.x == 0 && c.z == 0) { c.x = 0.15; c.z = 255.6; } // 尚未同步过坐标时的兜底
    sendWorldJoin(c, type);
    broadcastJoin(c);
}
void GameServer::endMatch(BattleMatch &m, int winner, const char *reason) {
    if (m.state == 2) return;
    m.state = 2; m.endedAt = now;
    std::string msg = fmtB("{\"t\":\"mend\",\"mid\":%u,\"winner\":%d,\"s0\":%d,\"s1\":%d,\"reason\":\"%s\",\"mode\":%d,\"stats\":[", m.id, winner, m.score[0], m.score[1], reason, m.mode);
    bool first = true;
    for (auto &p : m.p) {
        if (!p.used) continue;
        if (!first) msg += ","; first = false;
        msg += fmtB("{\"id\":%u,\"name\":", p.cid) + jsonEscape(p.name) + fmtB(",\"team\":%d,\"k\":%d,\"d\":%d,\"dmg\":%d,\"online\":%d}", p.team, p.kills, p.deaths, p.dmg, p.connected);
    }
    msg += "]}";
    matchSendParticipants(m, msg, 0);
    m.lastStat = now;
    if (matchConnected(m, -1) == 0) m.active = false;
}
void GameServer::matchRemoveClient(Client &c) {
    BattleMatch *m = matchBySession(c.matchId);
    c.matchId = -1;
    if (!m) return;
    int pi = matchFindPart(*m, c.id);
    if (pi < 0) return;
    BattlePlayer &p = m->p[pi];
    p.connected = 0; p.alive = 0;
    matchSendParticipants(*m, fmtB("{\"t\":\"mleave\",\"mid\":%u,\"id\":%u,\"name\":", m->id, c.id) + jsonEscape(p.name) + "}", c.id);
    if (matchConnected(*m, -1) == 0) { m->active = false; return; }
    if (m->state == 0 || m->state == 1) {
        int c0 = matchConnected(*m, 0), c1 = matchConnected(*m, 1);
        if (c0 == 0) endMatch(*m, 1, "forfeit");
        else if (c1 == 0) endMatch(*m, 0, "forfeit");
    }
}
void GameServer::tryStartMatches(int mode) {
    int need = mode * 2;
    if (mode != 1 && mode != 3 && mode != 5) return;
    for (;;) {
        std::vector<Client *> pick;
        for (auto &c : clients) {
            if ((int)pick.size() >= need) break;
            if (c.used && c.helloDone && c.matchId < 0 && c.queueMode == mode) pick.push_back(&c);
        }
        if ((int)pick.size() < need) break;
        int slot = -1; for (int i = 0; i < MAX_MATCHES; i++) if (!matches[i].active) { slot = i; break; }
        if (slot < 0) break;
        BattleMatch &m = matches[slot];
        m = BattleMatch();
        m.active = true; m.id = ++matchSessionSeq; totalMatches++;
        m.mode = mode; m.state = 0;
        m.target = cfg.modes[mode].target;
        m.durationMs = cfg.modes[mode].durationMs;
        m.countdownMs = cfg.countdownMs;
        m.createdAt = now; m.liveAt = now + m.countdownMs;
        int cnt[2] = {0, 0};
        for (int i = 0; i < need; i++) {
            Client *c = pick[i];
            BattlePlayer &p = m.p[i];
            p.used = true; p.cid = c->id; p.team = i & 1; p.teamSlot = cnt[p.team]++;
            p.name = c->name; p.hp = 100; p.alive = 1; p.connected = 1; p.respawnAt = 0;
            spawnPoint(m, p, p.x, p.z, p.yaw); p.y = 0; p.fl = 0; p.wp = 0;
            c->queueMode = 0; c->inWorld = false; c->matchId = (int)m.id;
            c->mx = p.x; c->my = p.y; c->mz = p.z; c->myaw = p.yaw; c->mfl = 0; c->mwp = 0;
            c->dirty = false;
        }
        for (int i = 0; i < need; i++) broadcastWorld(fmtB("{\"t\":\"leave\",\"id\":%u}", pick[i]->id));
        for (int i = 0; i < need; i++) {
            BattlePlayer &me = m.p[i];
            std::string msg = fmtB("{\"t\":\"match_start\",\"mid\":%u,\"mode\":%d,\"team\":%d,\"slot\":%d,\"target\":%d,\"durationMs\":%llu,\"countdownMs\":%llu,\"zoneName\":", m.id, m.mode, me.team, me.teamSlot, m.target, (unsigned long long)m.durationMs, (unsigned long long)m.countdownMs) + jsonEscape(cfg.zoneName) +
                fmtB(",\"zone\":{\"x0\":%.1f,\"z0\":%.1f,\"x1\":%.1f,\"z1\":%.1f},\"spawn\":{\"x\":%.2f,\"z\":%.2f,\"yaw\":%.4f},\"players\":[", cfg.zoneX0, cfg.zoneZ0, cfg.zoneX1, cfg.zoneZ1, me.x, me.z, me.yaw);
            bool first = true;
            for (int k = 0; k < need; k++) {
                BattlePlayer &p = m.p[k];
                if (!first) msg += ","; first = false;
                msg += fmtB("{\"id\":%u,\"name\":", p.cid) + jsonEscape(p.name) + fmtB(",\"team\":%d,\"slot\":%d}", p.team, p.teamSlot);
            }
            msg += "]}";
            send(*pick[i], msg);
        }
        broadcastQueues();
    }
}
void GameServer::handleQueue(Client &c, const Json &j) {
    if (!c.helloDone || c.matchId >= 0) return;
    int mode = j.getInt("mode", 0);
    if (mode != 1 && mode != 3 && mode != 5) return;
    c.queueMode = mode;
    int cnt = 0; for (auto &t : clients) if (t.used && t.helloDone && t.matchId < 0 && t.queueMode == mode) cnt++;
    send(c, fmtB("{\"t\":\"queued\",\"mode\":%d,\"count\":%d,\"need\":%d}", mode, cnt, mode * 2));
    broadcastQueues();
    tryStartMatches(mode);
    broadcastQueues();
}
void GameServer::handleQueueCancel(Client &c) {
    if (c.matchId >= 0) return;
    if (c.queueMode) {
        int old = c.queueMode; c.queueMode = 0;
        send(c, fmtB("{\"t\":\"unqueued\",\"mode\":%d}", old));
        broadcastQueues();
    }
}
void GameServer::handleMState(Client &c, const Json &j) {
    BattleMatch *m = matchBySession(c.matchId);
    if (!m) return;
    int pi = matchFindPart(*m, c.id);
    if (pi < 0) return;
    BattlePlayer &p = m->p[pi];
    double v;
    if (const Json *x = j.get("x")) if (x->type == Json::Num && std::isfinite(x->num)) { c.mx = std::max(cfg.zoneX0 + .5, std::min(cfg.zoneX1 - .5, x->num)); p.x = c.mx; }
    if (const Json *y = j.get("y")) if (y->type == Json::Num && std::isfinite(y->num)) { c.my = std::max(-5.0, std::min(60.0, y->num)); p.y = c.my; }
    if (const Json *z = j.get("z")) if (z->type == Json::Num && std::isfinite(z->num)) { c.mz = std::max(cfg.zoneZ0 + .5, std::min(cfg.zoneZ1 - .5, z->num)); p.z = c.mz; }
    if (const Json *yaw = j.get("yaw")) if (yaw->type == Json::Num && std::isfinite(yaw->num)) { c.myaw = yaw->num; p.yaw = c.myaw; }
    int fl = j.getInt("fl", p.fl) & 0xffff; p.fl = fl;
    int wp = std::max(0, std::min(2, j.getInt("wp", p.wp))); p.wp = wp;
    (void)v;
}
void GameServer::handleMHit(Client &c, const Json &j) {
    BattleMatch *m = matchBySession(c.matchId);
    if (!m || m->state != 1) return;
    int ai = matchFindPart(*m, c.id);
    if (ai < 0) return;
    BattlePlayer &a = m->p[ai];
    if (!a.alive || !a.connected) return;
    std::string w = j.getStr("w", "rifle");
    if (w != "rifle") return; // 火箭伤害走服务端权威 mblast
    int targetCid = j.getInt("tg", -1);
    int ti = -1;
    for (int i = 0; i < MAX_PARTICIPANTS; i++) if (m->p[i].used && (int)m->p[i].cid == targetCid) { ti = i; break; }
    if (ti < 0 || ti == ai) return;
    BattlePlayer &t = m->p[ti];
    if (!t.connected || !t.alive || t.team == a.team) return;
    double dx = t.x - a.x, dz = t.z - a.z, dy = t.y - a.y;
    if (dx * dx + dz * dz + dy * dy > (cfg.rifleRange + 2) * (cfg.rifleRange + 2)) return;
    uint64_t sec = now / 1000;
    if (c.rateSec != sec) { c.rateSec = sec; c.rateFx = 0; c.rateHits = 0; c.rateMsgs = 0; }
    if (c.rateHits >= 30) return;
    if (now - t.lastHitAt < 20) { /* 单目标最小受击间隔 20ms，防止一次上报刷多段 */ }
    c.rateHits++;
    double dmgD = j.getNum("dmg", 1); if (!std::isfinite(dmgD)) dmgD = 1;
    int dmg = std::max(1, std::min((int)cfg.rifleMaxHit, (int)(dmgD + 0.5)));
    t.hp -= dmg; if (t.hp < 0) t.hp = 0; t.lastHitAt = now; a.dmg += dmg;
    std::string msg = fmtB("{\"t\":\"mhurt\",\"by\":%u,\"tg\":%u,\"dmg\":%d,\"hp\":%d,\"w\":\"rifle\"}", a.cid, t.cid, dmg, t.hp);
    matchSendParticipants(*m, msg);
    if (t.hp <= 0) {
        t.alive = 0; t.deaths++; a.kills++; m->score[a.team]++;
        uint64_t respawnMs = cfg.modes[m->mode].respawnMs ? cfg.modes[m->mode].respawnMs : MATCH_RESPAWN_MS_DEFAULT;
        t.respawnAt = now + respawnMs;
        matchSendParticipants(*m, fmtB("{\"t\":\"mkill\",\"k\":%u,\"v\":%u,\"w\":\"rifle\",\"s0\":%d,\"s1\":%d,\"respawnMs\":%llu,\"kills\":%d}", a.cid, t.cid, m->score[0], m->score[1], (unsigned long long)respawnMs, a.kills));
        if (m->score[a.team] >= m->target) endMatch(*m, a.team, "score");
    }
}
void GameServer::handleMBlast(Client &c, const Json &j) {
    BattleMatch *m = matchBySession(c.matchId);
    if (!m || m->state != 1) return;
    int ai = matchFindPart(*m, c.id);
    if (ai < 0) return;
    BattlePlayer &a = m->p[ai];
    if (!a.alive || !a.connected) return;
    if (a.lastRocketAt && now - a.lastRocketAt < cfg.rocketRateMs) return;
    double x = j.getNum("x", 0), y = j.getNum("y", 0), z = j.getNum("z", 0);
    if (!std::isfinite(x) || !std::isfinite(y) || !std::isfinite(z)) return;
    x = std::max(cfg.zoneX0 - 2, std::min(cfg.zoneX1 + 2, x));
    z = std::max(cfg.zoneZ0 - 2, std::min(cfg.zoneZ1 + 2, z));
    y = std::max(-5.0, std::min(60.0, y));
    double adx = x - a.x, adz = z - a.z, ady = y - a.y;
    if (adx * adx + adz * adz + ady * ady > (cfg.rocketRange + 6) * (cfg.rocketRange + 6)) return;
    a.lastRocketAt = now;
    // 先广播爆炸位置，客户端据此播放爆炸特效（射击者本地已立即播放，会按 by 过滤）
    matchSendParticipants(*m, fmtB("{\"t\":\"mblast\",\"mid\":%u,\"by\":%u,\"x\":%.2f,\"y\":%.2f,\"z\":%.2f}", m->id, a.cid, x, y, z));
    struct KillInfo { uint32_t k, v; int s0, s1, kills; uint64_t respawnMs; };
    std::vector<KillInfo> kills;
    uint64_t respawnMs = cfg.modes[m->mode].respawnMs ? cfg.modes[m->mode].respawnMs : MATCH_RESPAWN_MS_DEFAULT;
    for (int i = 0; i < MAX_PARTICIPANTS; i++) {
        BattlePlayer &t = m->p[i];
        if (!t.used || !t.connected || !t.alive || t.team == a.team) continue;
        double dx = t.x - x, dy = (t.y + 1.0) - y, dz = t.z - z;
        double dist = std::sqrt(dx * dx + dy * dy * 0.5 + dz * dz);
        if (dist > cfg.rocketRadius + 0.9) continue;
        double factor = 1.0 - (dist - 1.2) / 8.6; factor = std::max(0.2, std::min(1.0, factor));
        int dmg = std::max(14, (int)(cfg.rocketDamage * factor + 0.5));
        dmg = std::min((int)cfg.rocketMaxHit, dmg);
        t.hp -= dmg; if (t.hp < 0) t.hp = 0; t.lastHitAt = now; a.dmg += dmg;
        matchSendParticipants(*m, fmtB("{\"t\":\"mhurt\",\"by\":%u,\"tg\":%u,\"dmg\":%d,\"hp\":%d,\"w\":\"rocket\"}", a.cid, t.cid, dmg, t.hp));
        if (t.hp <= 0) {
            t.alive = 0; t.deaths++; a.kills++; m->score[a.team]++;
            t.respawnAt = now + respawnMs;
            kills.push_back({a.cid, t.cid, m->score[0], m->score[1], a.kills, respawnMs});
        }
    }
    for (auto &k : kills) {
        matchSendParticipants(*m, fmtB("{\"t\":\"mkill\",\"k\":%u,\"v\":%u,\"w\":\"rocket\",\"s0\":%d,\"s1\":%d,\"respawnMs\":%llu,\"kills\":%d}", k.k, k.v, k.s0, k.s1, (unsigned long long)k.respawnMs, k.kills));
    }
    if (m->score[a.team] >= m->target) endMatch(*m, a.team, "score");
}
void GameServer::handleMLeave(Client &c) {
    if (c.matchId < 0) return;
    matchRemoveClient(c);
    c.inWorld = false;
    returnClientToWorld(c, "world_join");
}
void GameServer::tickMatches() {
    for (auto &m : matches) {
        if (!m.active) continue;
        if (m.state == 0) {
            if (now >= m.liveAt) {
                m.state = 1; m.startedAt = now; m.lastStat = 0; m.lastSnap = 0;
                matchSendParticipants(m, fmtB("{\"t\":\"match_go\",\"mid\":%u}", m.id));
                matchSendStat(m); matchSendSnapshot(m);
            } else if (now - m.lastStat >= 250) matchSendStat(m);
            continue;
        }
        if (m.state == 1) {
            for (auto &p : m.p) {
                if (!p.used || !p.connected) continue;
                if (!p.alive && p.respawnAt && now >= p.respawnAt) {
                    p.alive = 1; p.hp = 100; p.respawnAt = 0; p.fl = 0; p.wp = 0;
                    spawnPoint(m, p, p.x, p.z, p.yaw); p.y = 0;
                    Client *vc = byId(p.cid);
                    if (vc) { vc->mx = p.x; vc->my = p.y; vc->mz = p.z; vc->myaw = p.yaw; vc->mfl = 0; vc->mwp = 0; }
                    matchSendParticipants(m, fmtB("{\"t\":\"mspawn\",\"id\":%u,\"x\":%.2f,\"y\":%.2f,\"z\":%.2f,\"yaw\":%.4f,\"hp\":%d}", p.cid, p.x, p.y, p.z, p.yaw, p.hp));
                }
            }
            if (matchConnected(m, -1) == 0) { m.active = false; continue; }
            if (now - m.lastStat >= 250) matchSendStat(m);
            if (now - m.lastSnap >= 55) matchSendSnapshot(m);
            if (now - m.startedAt >= m.durationMs) {
                int winner = m.score[0] > m.score[1] ? 0 : (m.score[1] > m.score[0] ? 1 : -1);
                endMatch(m, winner, "time");
            }
            continue;
        }
        if (m.state == 2) {
            if (matchConnected(m, -1) == 0) { m.active = false; continue; }
            if (now - m.endedAt >= MATCH_END_LINGER_MS) {
                std::vector<Client *> left;
                for (auto &p : m.p) if (p.used && p.connected) { Client *pc = byId(p.cid); if (pc) left.push_back(pc); }
                for (Client *pc : left) { matchRemoveClient(*pc); pc->inWorld = false; returnClientToWorld(*pc, "world_join"); }
                m.active = false;
            }
        }
    }
}
