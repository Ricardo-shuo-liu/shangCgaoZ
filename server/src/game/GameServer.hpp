// 游戏服务器核心：客户端会话、漫游世界、局部建筑破坏、临时对话、校园对战
#pragma once
#include "Config.hpp"
#include "../core/Util.hpp"
#include "../ws/Crypto.hpp"
#include "../json/Json.hpp"
#include <string>
#include <vector>
#include <array>
#include <map>
#include <functional>
#include <cstdio>

static const size_t OUTBUF_LIMIT = 256 * 1024;
static const uint64_t TEMP_ROOM_IDLE_MS = 600000ULL;   // 临时对话 10 分钟无活动自动解散
static const uint64_t TEMP_ROOM_EMPTY_MS = 20000ULL;
static const int MAX_MATCHES = 64;
static const int MAX_PARTICIPANTS = 10;

struct Client {
    bool used = false;
    sock_t fd = BAD_SOCK;
    std::string ip;
    // 网络层状态（main.cpp 使用）
    bool upgraded = false;
    std::string req;                  // 握手/HTTP 请求缓冲
    std::string inbuf;                // WS 帧缓冲
    std::string out;                  // 发送缓冲
    size_t outoff = 0;
    FILE *file = nullptr;
    uint64_t fileRemaining = 0;
    bool closeAfterWrite = false;
    // 时间与限速
    uint64_t connectedAt = 0, lastSeen = 0, lastPingAt = 0, rateSec = 0;
    int rateFx = 0, rateHits = 0, rateMsgs = 0;
    // 业务
    bool helloDone = false;
    uint32_t id = 0;
    std::string name;
    std::string title;               // 玩家称号（角色信息，可自定义）
    bool inWorld = false;
    int queueMode = 0;
    int matchId = -1;                 // 对局会话 id，-1 不在对局
    // 漫游状态
    double x = 0, y = 0, z = 0, yaw = 0;
    int fl = 0, wanted = 0, weapon = 0;
    bool dirty = false;
    uint64_t lastBlastAt = 0, lastQueueAt = 0, lastEntSyncAt = 0, lastEntSendAt = 0;
    std::string lastEnts;
    // 对局同步缓存
    double mx = 0, my = 0, mz = 0, myaw = 0;
    int mfl = 0, mwp = 0;
};

struct ChatMsg { uint32_t fromId = 0; std::string name, text; uint64_t ts = 0; };
struct TempRoom {
    bool active = false;
    std::string code, title;
    uint32_t ownerId = 0;
    uint64_t createdAt = 0, lastActive = 0;
    std::array<uint32_t, 32> members{};
    std::array<ChatMsg, 16> history;
    int hStart = 0, hCount = 0;
};
struct LotDamage { std::vector<uint64_t> until; std::vector<uint8_t> stage; int damagedCount() const { int n = 0; for (auto t : until) if (t) n++; return n; } };
// 联机范围内可见的怪物 / 掉落武器 / 跳舞状态（客户端上报，服务端按距离分发）
struct WorldEnt {
    uint64_t uid = 0;         // (owner << 32) | eid
    uint32_t owner = 0;
    uint32_t eid = 0;
    std::string role;         // zhamsi / haihua / bingbing / shuangshuang / drop / dance
    double x = 0, y = 0, z = 0, yaw = 0;
    int hp = 0, maxHp = 0, flags = 0; // flags: 1 二阶段 2 boss 4 跳舞
    uint64_t updatedAt = 0;
};
static const int MAX_CELL_STAGE = 3;          // 破坏单元最多可被连续重创到 3 级（局部坍塌）
struct BattlePlayer {
    bool used = false;
    uint32_t cid = 0;
    std::string name;
    int team = 0, teamSlot = 0;
    int kills = 0, deaths = 0, dmg = 0;
    int hp = 100, alive = 1, connected = 1;
    double x = 0, y = 0, z = 0, yaw = 0;
    int fl = 0, wp = 0;
    uint64_t respawnAt = 0, lastHitAt = 0, lastRocketAt = 0;
};
struct BattleMatch {
    bool active = false;
    uint32_t id = 0;
    int mode = 1, state = 0;          // 0 倒计时 1 交战中 2 已结束
    int target = 8;
    uint64_t durationMs = 240000, countdownMs = 3500;
    uint64_t createdAt = 0, liveAt = 0, startedAt = 0, endedAt = 0, lastSnap = 0, lastStat = 0;
    int score[2] = {0, 0};
    std::array<BattlePlayer, MAX_PARTICIPANTS> p;
};

class GameServer {
public:
    Config cfg;
    std::vector<Client> clients;
    int maxClients = 256;
    uint64_t now = 0;
    uint64_t lastEntTick = 0;
    uint32_t nextClientId = 1000;
    uint32_t matchSessionSeq = 100;
    util::Rng rng;
    uint64_t totalConnections = 0, totalChats = 0, totalMatches = 0;

    std::vector<LotDamage> lotDamage;            // 与 cfg.buildings 对应
    std::vector<WorldEnt> ents;                  // 范围内共享实体
    std::vector<TempRoom> rooms;
    std::array<BattleMatch, MAX_MATCHES> matches;

    explicit GameServer(int maxClients, const Config &config);
    void setNow(uint64_t t) { now = t; }

    // 连接生命周期
    Client *acceptClient(sock_t fd, const std::string &ip);
    void onDisconnect(Client &c);
    void onPong(Client &c);
    bool send(Client &c, const std::string &text);  // WS 文本帧入队
    bool sendRaw(Client &c, const std::string &bytes); // 原始字节入队（握手/控制帧）
    void closeClient(Client &c);
    void handleMessage(Client &c, const std::string &msg);
    void tick();
    std::string healthJson();
    std::string statusJson();

private:
    // World.cpp
    Client *byId(uint32_t id);
    int worldOnline() const;
    void broadcastWorld(const std::string &msg, Client *except = nullptr);
    void broadcastAll(const std::string &msg, Client *except = nullptr);
    void queueCounts(int &q1, int &q3, int &q5) const;
    void broadcastQueues();
    void sendWorldJoin(Client &c, const char *type);
    void broadcastJoin(Client &c);
    void broadcastLeave(Client &c);
    void recountOnline();
    void handleHello(Client &c, const Json &j);
    void handleState(Client &c, const Json &j);
    void handleFx(Client &c, const Json &j);
    // WorldEntities.cpp
    void handleEntSync(Client &c, const Json &j);
    void handleEntHit(Client &c, const Json &j);
    std::string buildEntsJson(const Client &c) const;
    void tickEnts();

    // Destruction.cpp
    void handleBlast(Client &c, const Json &j);
    void applyBlastRoam(Client &c, double x, double y, double z);
    void tickDestruction();
    void appendDamagedJson(std::string &out) const;
    int maxDamagedForLot(size_t lot) const;

    // Chat.cpp
    TempRoom *roomByCode(const std::string &code);
    int roomMemberCount(const TempRoom &r);
    void roomAddMember(TempRoom &r, uint32_t cid);
    void roomRemoveMember(TempRoom &r, uint32_t cid);
    bool roomHasMember(const TempRoom &r, uint32_t cid) const;
    std::string buildRoomsJson() const;
    void broadcastRooms();
    void roomSendMembers(const TempRoom &r, const std::string &msg, uint32_t exceptId = 0);
    void roomClose(TempRoom &r, const char *reason);
    void sendChatJoined(Client &c, const TempRoom &r);
    void roomBroadcastPresence(const TempRoom &r);
    void roomMemberLeft(uint32_t cid);
    void handleChat(Client &c, const Json &j);
    void handleChatNew(Client &c, const Json &j);
    void handleChatJoin(Client &c, const Json &j);
    void handleChatLeave(Client &c, const Json &j);
    void tickRooms();

    // Battle.cpp
    BattleMatch *matchBySession(int sessionId);
    int matchFindPart(BattleMatch &m, uint32_t cid);
    int matchConnected(const BattleMatch &m, int team) const;
    void spawnPoint(const BattleMatch &m, const BattlePlayer &p, double &x, double &z, double &yaw) const;
    void matchSendParticipants(const BattleMatch &m, const std::string &msg, uint32_t exceptCid = 0);
    void matchSendStat(BattleMatch &m);
    void matchSendSnapshot(BattleMatch &m);
    void returnClientToWorld(Client &c, const char *type);
    void endMatch(BattleMatch &m, int winner, const char *reason);
    void matchRemoveClient(Client &c);
    void tryStartMatches(int mode);
    void handleQueue(Client &c, const Json &j);
    void handleQueueCancel(Client &c);
    void handleMState(Client &c, const Json &j);
    void handleMHit(Client &c, const Json &j);
    void handleMBlast(Client &c, const Json &j);
    void handleMLeave(Client &c);
    void tickMatches();
    void appendStats(std::string &out, const BattleMatch &m);
};
