#include "Config.hpp"
#include "../json/Json.hpp"
#include <fstream>
#include <sstream>
#include <cmath>

namespace {
bool readFile(const std::string &path, std::string &out) {
    std::ifstream f(path, std::ios::binary);
    if (!f) return false;
    std::ostringstream ss; ss << f.rdbuf(); out = ss.str(); return true;
}
}

bool Config::load(const std::string &sharedDir, std::string &err) {
    std::string dir = sharedDir;
    if (!dir.empty() && dir.back() != '/' && dir.back() != '\\') dir.push_back('/');
    std::string txt;
    if (!readFile(dir + "battle.json", txt)) { err = "无法读取 " + dir + "battle.json"; return false; }
    try {
        Json j = parseJson(txt);
        repairMs = (uint64_t)(j.getNum("repairSeconds", 10) * 1000.0);
        if (repairMs < 1000) repairMs = 1000;
        const Json *rd = j.get("roamDestruction");
        if (rd) {
            blastRadius = rd->getNum("blastRadius", blastRadius);
            blastMaxCells = rd->getInt("blastMaxCells", blastMaxCells);
            playerBlastCooldownMs = (uint64_t)rd->getNum("playerCooldownMs", (double)playerBlastCooldownMs);
            maxDamagedRatio = rd->getNum("maxDamagedRatio", maxDamagedRatio);
            minMaxDamagedCells = rd->getInt("minMaxDamagedCells", minMaxDamagedCells);
        }
        const Json *b = j.get("battle");
        if (!b) { err = "battle.json 缺少 battle 字段"; return false; }
        if (const Json *z = b->get("zone")) {
            zoneX0 = z->getNum("x0", zoneX0); zoneZ0 = z->getNum("z0", zoneZ0);
            zoneX1 = z->getNum("x1", zoneX1); zoneZ1 = z->getNum("z1", zoneZ1);
        }
        zoneName = b->getStr("zoneName", zoneName);
        countdownMs = (uint64_t)b->getNum("countdownMs", (double)countdownMs);
        if (const Json *sp = b->get("spawns")) {
            for (int team = 0; team < 2; team++) {
                spawns[team].clear();
                const Json *arr = sp->get(team == 0 ? "0" : "1");
                if (arr && arr->isArr()) for (auto &p : arr->arr) {
                    if (p.isArr() && p.arr.size() >= 2) spawns[team].push_back({p.arr[0].num, p.arr[1].num});
                }
                if (spawns[team].empty()) spawns[team].push_back({0, team == 0 ? 108.0 : -24.0});
            }
        }
        if (const Json *sy = b->get("spawnYaw")) { spawnYaw[0] = sy->getNum("0", 3.141593); spawnYaw[1] = sy->getNum("1", 0); }
        if (const Json *m = b->get("modes")) {
            for (int mode : {1, 3, 5}) {
                const Json *mc = m->get(std::to_string(mode));
                if (!mc) continue;
                modes[mode].target = mc->getInt("target", modes[mode].target);
                modes[mode].durationMs = (uint64_t)mc->getNum("durationMs", (double)modes[mode].durationMs);
                modes[mode].respawnMs = (uint64_t)mc->getNum("respawnMs", (double)modes[mode].respawnMs);
            }
        }
        if (const Json *w = b->get("weapons")) {
            if (const Json *r = w->get("rifle")) { rifleDamage = r->getNum("damage", 12); rifleMaxHit = r->getNum("maxHitDamage", 14); rifleRange = r->getNum("range", 90); rifleRateMs = (uint64_t)r->getNum("rateMs", 130); }
            if (const Json *r = w->get("rocket")) { rocketDamage = r->getNum("damage", 78); rocketRadius = r->getNum("radius", 9); rocketMaxHit = r->getNum("maxHitDamage", 86); rocketRange = r->getNum("range", 80); rocketRateMs = (uint64_t)r->getNum("rateMs", 900); }
        }
    } catch (const std::exception &e) { err = std::string("battle.json 解析失败: ") + e.what(); return false; }

    txt.clear();
    if (!readFile(dir + "buildings.json", txt)) { err = "无法读取 " + dir + "buildings.json"; return false; }
    try {
        Json arr = parseJson(txt);
        if (!arr.isArr()) { err = "buildings.json 应为数组"; return false; }
        buildings.clear();
        for (auto &it : arr.arr) {
            BuildingDef b;
            b.id = it.getInt("id", (int)buildings.size());
            b.name = it.getStr("name", "建筑");
            b.x = it.getNum("x"); b.y = it.getNum("y"); b.z = it.getNum("z");
            b.w = std::max(4.0, it.getNum("w", 10)); b.d = std::max(4.0, it.getNum("d", 10));
            b.n = std::max(1, it.getInt("n", 1)); b.rot = it.getNum("rot", 0);
            b.cols = std::max(1, it.getInt("cols", 2)); b.rows = std::max(1, it.getInt("rows", 1)); b.levels = std::max(1, it.getInt("levels", 1));
            b.H = std::max(4.0, it.getNum("H", 10));
            b.co = std::cos(b.rot); b.si = std::sin(b.rot);
            buildings.push_back(b);
        }
        if (buildings.empty()) { err = "buildings.json 为空"; return false; }
    } catch (const std::exception &e) { err = std::string("buildings.json 解析失败: ") + e.what(); return false; }
    return true;
}
