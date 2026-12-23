// 漫游模式：建筑按“破坏单元”局部受损、限流与定时修复（服务端权威）
#include "GameServer.hpp"
#include <cmath>
#include <algorithm>

int GameServer::maxDamagedForLot(size_t lot) const {
    int cells = cfg.buildings[lot].cellCount();
    int cap = (int)std::ceil(cells * cfg.maxDamagedRatio);
    return std::max(cfg.minMaxDamagedCells, std::min(cells, cap));
}

void GameServer::handleBlast(Client &c, const Json &j) {
    if (!c.inWorld || c.matchId >= 0) return;
    if (now - c.lastBlastAt < cfg.playerBlastCooldownMs) return;
    c.lastBlastAt = now;
    double x = j.getNum("x", 0), y = j.getNum("y", 0), z = j.getNum("z", 0);
    if (!std::isfinite(x) || !std::isfinite(y) || !std::isfinite(z)) return;
    if (std::fabs(x) > 600 || std::fabs(z) > 700 || y < -50 || y > 200) return;
    applyBlastRoam(c, x, y, z);
}

void GameServer::applyBlastRoam(Client &c, double x, double y, double z) {
    for (size_t li = 0; li < cfg.buildings.size(); li++) {
        const BuildingDef &b = cfg.buildings[li];
        LotDamage &ld = lotDamage[li];
        // 爆点转换到建筑局部坐标（u 沿建筑宽度，v 沿建筑深度，h 为相对地面高度）
        double dx = x - b.x, dz = z - b.z;
        double u = b.co * dx - b.si * dz, v = b.si * dx + b.co * dz, h = y - b.y;
        double cw = b.cellW(), cd = b.cellD(), ch = b.cellH();
        std::vector<std::pair<double, int>> cand;
        for (int lev = 0; lev < b.levels; lev++) for (int row = 0; row < b.rows; row++) for (int col = 0; col < b.cols; col++) {
            double uc = -b.w / 2 + (col + .5) * cw, vc = -b.d / 2 + (row + .5) * cd, hc = (lev + .5) * ch;
            double du = std::max(0.0, std::fabs(u - uc) - cw / 2);
            double dv = std::max(0.0, std::fabs(v - vc) - cd / 2);
            double dh = std::max(0.0, std::fabs(h - hc) - ch / 2);
            double dist = std::sqrt(du * du + dv * dv + dh * dh);
            if (dist <= cfg.blastRadius) {
                int cell = (lev * b.rows + row) * b.cols + col;
                cand.push_back({dist, cell});
            }
        }
        if (cand.empty()) continue;
        std::sort(cand.begin(), cand.end());
        int cap = maxDamagedForLot(li);
        int current = ld.damagedCount();
        int allowedNew = std::max(0, cap - current);
        std::vector<int> added;
        std::vector<std::pair<int, int>> ups;   // [cell, stage] 已受损单元被再次命中 → 破坏升级（不刷新修复计时）
        for (auto &pr : cand) {
            int cell = pr.second;
            if (cell < 0 || cell >= (int)ld.until.size()) continue;
            if (ld.until[cell]) {
                if ((int)ups.size() < 2 && ld.stage[cell] < MAX_CELL_STAGE) {
                    ld.stage[cell]++;
                    ups.push_back({cell, (int)ld.stage[cell]});
                }
                continue;
            }
            if ((int)added.size() >= cfg.blastMaxCells || allowedNew <= 0) continue;
            ld.until[cell] = now + cfg.repairMs;
            ld.stage[cell] = 1;
            added.push_back(cell);
            allowedNew--;
        }
        if (added.empty() && ups.empty()) continue;
        std::string msg = "{\"t\":\"damage\",\"lot\":" + std::to_string(li) + ",\"cells\":[";
        for (size_t i = 0; i < added.size(); i++) { if (i) msg += ","; msg += std::to_string(added[i]); }
        msg += "],\"ups\":[";
        for (size_t i = 0; i < ups.size(); i++) { if (i) msg += ","; msg += "[" + std::to_string(ups[i].first) + "," + std::to_string(ups[i].second) + "]"; }
        msg += "],\"repairMs\":" + std::to_string(cfg.repairMs) + ",\"by\":" + std::to_string(c.id) + ",\"name\":" + jsonEscape(c.name) + "}";
        broadcastWorld(msg);
    }
}

void GameServer::tickDestruction() {
    for (size_t li = 0; li < lotDamage.size(); li++) {
        LotDamage &ld = lotDamage[li];
        std::vector<int> done;
        for (size_t k = 0; k < ld.until.size(); k++) {
            if (ld.until[k] && now >= ld.until[k]) { ld.until[k] = 0; if (k < ld.stage.size()) ld.stage[k] = 0; done.push_back((int)k); }
        }
        if (done.empty()) continue;
        std::string msg = "{\"t\":\"repair\",\"lot\":" + std::to_string(li) + ",\"cells\":[";
        for (size_t i = 0; i < done.size(); i++) { if (i) msg += ","; msg += std::to_string(done[i]); }
        msg += "]}";
        broadcastWorld(msg);
    }
}

void GameServer::appendDamagedJson(std::string &out) const {
    out += "[";
    bool first = true;
    for (size_t li = 0; li < lotDamage.size(); li++) {
        const LotDamage &ld = lotDamage[li];
        for (size_t k = 0; k < ld.until.size(); k++) {
            if (!ld.until[k]) continue;
            uint64_t left = ld.until[k] > now ? ld.until[k] - now : 0;
            if (!first) out += ","; first = false;
            int st = k < (int)ld.stage.size() ? (int)ld.stage[k] : 1;
            out += "{\"lot\":" + std::to_string(li) + ",\"cell\":" + std::to_string(k) + ",\"left\":" + std::to_string(left) + ",\"stage\":" + std::to_string(st) + "}";
        }
    }
    out += "]";
}
