// 服务端配置：读取 shared/battle.json 与 shared/buildings.json
#pragma once
#include <string>
#include <vector>
#include <map>
#include <cstdint>

struct BuildingDef {
    int id = 0;
    std::string name;
    double x = 0, y = 0, z = 0, w = 10, d = 10, rot = 0, H = 10;
    int n = 1, cols = 2, rows = 1, levels = 1;
    double co = 1, si = 0;
    int cellCount() const { return cols * rows * levels; }
    double cellW() const { return w / cols; }
    double cellD() const { return d / rows; }
    double cellH() const { return H / levels; }
};
struct ModeCfg { int target = 8; uint64_t durationMs = 240000, respawnMs = 3000; };
struct SpawnPoint { double x = 0, z = 0; };

struct Config {
    // 漫游建筑破坏
    uint64_t repairMs = 10000;
    double blastRadius = 8.5;
    int blastMaxCells = 4;
    uint64_t playerBlastCooldownMs = 750;
    double maxDamagedRatio = 0.4;
    int minMaxDamagedCells = 2;
    // 校园对战
    double zoneX0 = -126, zoneZ0 = -32, zoneX1 = 106, zoneZ1 = 122;
    std::string zoneName = "中央教学区";
    uint64_t countdownMs = 3500;
    std::vector<SpawnPoint> spawns[2];
    double spawnYaw[2] = {3.141593, 0};
    ModeCfg modes[6]; // 下标 1/3/5
    double rifleDamage = 12, rifleMaxHit = 14, rifleRange = 90;
    uint64_t rifleRateMs = 130;
    double rocketDamage = 78, rocketRadius = 9.0, rocketMaxHit = 86, rocketRange = 80;
    uint64_t rocketRateMs = 900;
    std::vector<BuildingDef> buildings;
    bool load(const std::string &sharedDir, std::string &err);
};
