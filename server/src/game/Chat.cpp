// 聊天：大厅 / 附近 45 米 / 临时对话（限时聊天室）
#include "GameServer.hpp"
#include <cmath>
#include <algorithm>

TempRoom *GameServer::roomByCode(const std::string &code) {
    std::string up = util::upperAscii(code);
    for (auto &r : rooms) if (r.active && r.code == up) return &r;
    return nullptr;
}
bool GameServer::roomHasMember(const TempRoom &r, uint32_t cid) const {
    for (auto m : r.members) if (m == cid) return true;
    return false;
}
int GameServer::roomMemberCount(const TempRoom &r) {
    int n = 0; for (auto m : r.members) if (m && byId(m)) n++; return n;
}
void GameServer::roomAddMember(TempRoom &r, uint32_t cid) {
    if (roomHasMember(r, cid)) return;
    for (auto &m : r.members) if (!m) { m = cid; return; }
}
void GameServer::roomRemoveMember(TempRoom &r, uint32_t cid) {
    for (auto &m : r.members) if (m == cid) m = 0;
}
std::string GameServer::buildRoomsJson() const {
    std::string out = "[";
    bool first = true;
    for (const auto &r : rooms) {
        if (!r.active) continue;
        uint64_t idle = now - r.lastActive, left = idle < TEMP_ROOM_IDLE_MS ? TEMP_ROOM_IDLE_MS - idle : 0;
        int count = 0; for (auto m : r.members) if (m) count++;
        if (!first) out += ","; first = false;
        out += "{\"code\":" + jsonEscape(r.code) + ",\"title\":" + jsonEscape(r.title) + ",\"owner\":" + std::to_string(r.ownerId) +
               ",\"count\":" + std::to_string(count) + ",\"left\":" + std::to_string(left) + "}";
    }
    out += "]";
    return out;
}
void GameServer::broadcastRooms() { broadcastAll("{\"t\":\"chat_rooms\",\"rooms\":" + buildRoomsJson() + "}"); }
void GameServer::roomSendMembers(const TempRoom &r, const std::string &msg, uint32_t exceptId) {
    for (auto m : r.members) if (m && m != exceptId) { Client *cl = byId(m); if (cl) send(*cl, msg); }
}
void GameServer::roomClose(TempRoom &r, const char *reason) {
    if (!r.active) return;
    roomSendMembers(r, std::string("{\"t\":\"chat_closed\",\"code\":") + jsonEscape(r.code) + ",\"reason\":\"" + reason + "\"}");
    r.active = false; r.ownerId = 0;
    broadcastRooms();
}
void GameServer::sendChatJoined(Client &c, const TempRoom &r) {
    uint64_t idle = now - r.lastActive, left = idle < TEMP_ROOM_IDLE_MS ? TEMP_ROOM_IDLE_MS - idle : 0;
    std::string out = "{\"t\":\"chat_joined\",\"room\":{\"code\":" + jsonEscape(r.code) + ",\"title\":" + jsonEscape(r.title) +
        ",\"owner\":" + std::to_string(r.ownerId) + ",\"ttl\":" + std::to_string(left) + "},\"members\":[";
    bool first = true;
    for (auto m : r.members) {
        if (!m) continue; Client *cl = byId(m); if (!cl) continue;
        if (!first) out += ","; first = false; out += jsonEscape(cl->name);
    }
    out += "],\"history\":[";
    for (int i = 0; i < r.hCount; i++) {
        const ChatMsg &cm = r.history[(r.hStart + i) % 16];
        if (i) out += ",";
        out += "{\"from\":" + std::to_string(cm.fromId) + ",\"name\":" + jsonEscape(cm.name) + ",\"m\":" + jsonEscape(cm.text) + ",\"ts\":" + std::to_string(cm.ts) + "}";
    }
    out += "]}";
    send(c, out);
}
void GameServer::roomBroadcastPresence(const TempRoom &r) {
    std::string out = "{\"t\":\"chat_presence\",\"code\":" + jsonEscape(r.code) + ",\"members\":[";
    bool first = true;
    for (auto m : r.members) {
        if (!m) continue; Client *cl = byId(m); if (!cl) continue;
        if (!first) out += ","; first = false; out += jsonEscape(cl->name);
    }
    out += "]}";
    roomSendMembers(r, out);
}
void GameServer::roomMemberLeft(uint32_t cid) {
    for (auto &r : rooms) {
        if (!r.active || !roomHasMember(r, cid)) continue;
        if (r.ownerId == cid) { roomClose(r, "closed"); continue; }
        roomRemoveMember(r, cid); r.lastActive = now;
        roomBroadcastPresence(r); broadcastRooms();
    }
}

void GameServer::handleChat(Client &c, const Json &j) {
    std::string text = util::cleanText(j.getStr("m", ""), 240);
    if (text.empty()) return;
    uint64_t sec = now / 1000;
    if (c.rateSec != sec) { c.rateSec = sec; c.rateFx = 0; c.rateHits = 0; c.rateMsgs = 0; }
    if (c.rateMsgs >= 6) return;
    c.rateMsgs++; totalChats++;
    uint64_t ts = util::wallSeconds();
    std::string ch = j.getStr("ch", "world");
    if (ch == "temp") {
        TempRoom *r = roomByCode(j.getStr("room", ""));
        if (!r || !roomHasMember(*r, c.id)) { send(c, "{\"t\":\"err\",\"code\":\"chat\",\"msg\":\"临时对话已结束\"}"); return; }
        ChatMsg cm; cm.fromId = c.id; cm.name = c.name; cm.text = text; cm.ts = ts;
        int idx = (r->hStart + r->hCount) % 16;
        if (r->hCount < 16) r->hCount++; else r->hStart = (r->hStart + 1) % 16;
        r->history[idx] = cm;
        r->lastActive = now;
        std::string msg = "{\"t\":\"chat\",\"ch\":\"temp\",\"room\":" + jsonEscape(r->code) + ",\"from\":" + std::to_string(c.id) +
            ",\"name\":" + jsonEscape(c.name) + ",\"m\":" + jsonEscape(text) + ",\"ts\":" + std::to_string(ts) + "}";
        roomSendMembers(*r, msg);
        return;
    }
    if (ch != "near") ch = "world";
    std::string msg = "{\"t\":\"chat\",\"ch\":\"" + ch + "\",\"from\":" + std::to_string(c.id) + ",\"name\":" + jsonEscape(c.name) +
        ",\"m\":" + jsonEscape(text) + ",\"ts\":" + std::to_string(ts) + "}";
    if (ch == "near") {
        for (auto &t : clients) {
            if (!t.used || !t.helloDone || !t.inWorld) continue;
            double dx = t.x - c.x, dz = t.z - c.z;
            if (&t == &c || dx * dx + dz * dz <= 45.0 * 45.0) send(t, msg);
        }
    } else broadcastWorld(msg);
}

void GameServer::handleChatNew(Client &c, const Json &j) {
    std::string title = util::cleanText(j.getStr("title", ""), 60);
    if (title.empty()) title = "临时对话";
    int owned = 0; for (auto &r : rooms) if (r.active && r.ownerId == c.id) owned++;
    if (owned >= 3) { send(c, "{\"t\":\"err\",\"code\":\"chat_new\",\"msg\":\"同时最多开启 3 个临时对话\"}"); return; }
    TempRoom *slot = nullptr; for (auto &r : rooms) if (!r.active) { slot = &r; break; }
    if (!slot) { send(c, "{\"t\":\"err\",\"code\":\"chat_new\",\"msg\":\"临时对话数量已达上限\"}"); return; }
    static const char *alpha = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    std::string code;
    for (int attempt = 0; attempt < 50; attempt++) {
        code.clear(); for (int i = 0; i < 4; i++) code.push_back(alpha[rng.below(32)]);
        if (!roomByCode(code)) break;
    }
    *slot = TempRoom();
    slot->active = true; slot->code = code; slot->title = title; slot->ownerId = c.id;
    slot->createdAt = slot->lastActive = now;
    roomAddMember(*slot, c.id);
    sendChatJoined(c, *slot);
    broadcastRooms();
}

void GameServer::handleChatJoin(Client &c, const Json &j) {
    TempRoom *r = roomByCode(j.getStr("room", ""));
    if (!r) { send(c, "{\"t\":\"err\",\"code\":\"chat_join\",\"msg\":\"临时对话不存在或已结束\"}"); return; }
    int members = 0; for (auto m : r->members) if (m) members++;
    if (!roomHasMember(*r, c.id) && members >= 32) { send(c, "{\"t\":\"err\",\"code\":\"chat_join\",\"msg\":\"这个临时对话已满\"}"); return; }
    roomAddMember(*r, c.id); r->lastActive = now;
    sendChatJoined(c, *r); roomBroadcastPresence(*r); broadcastRooms();
}

void GameServer::handleChatLeave(Client &c, const Json &j) {
    TempRoom *r = roomByCode(j.getStr("room", ""));
    if (!r || !roomHasMember(*r, c.id)) return;
    if (r->ownerId == c.id) { roomClose(*r, "closed"); return; }
    roomRemoveMember(*r, c.id); r->lastActive = now;
    send(c, "{\"t\":\"chat_left\",\"code\":" + jsonEscape(r->code) + "}");
    roomBroadcastPresence(*r); broadcastRooms();
}

void GameServer::tickRooms() {
    bool changed = false;
    for (auto &r : rooms) {
        if (!r.active) continue;
        int members = 0;
        for (auto &m : r.members) if (m) { if (byId(m)) members++; else m = 0; }
        uint64_t idle = now - r.lastActive;
        if (members == 0 && idle >= TEMP_ROOM_EMPTY_MS) { r.active = false; r.ownerId = 0; changed = true; }
        else if (idle >= TEMP_ROOM_IDLE_MS) { roomClose(r, "expired"); changed = false; }
    }
    if (changed) broadcastRooms();
}
