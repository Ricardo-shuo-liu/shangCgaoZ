# 商城高中 · 圆梦楼 联机后端（C++17）

一个**零第三方依赖**的 C++17 程序，同时承担：

- 静态文件 HTTP 服务（托管 `client/` 下的前端页面、脚本、样式与 B11 合照）
- WebSocket 实时联机（RFC 6455，`GET /ws`）
- 漫游大厅：位置/朝向/状态/武器/通缉星级同步、远程射击与爆炸特效转发、世界/附近/临时对话聊天
- 局部建筑破坏（服务端权威）：按网格单元计算、单次上限、单栋 25% 并发上限、10 秒定时修复、不刷新已损坏单元计时
- 校园对战：1v1 / 3v3 / 5v5 队列匹配、独立对局实例、服务端权威步枪/火箭伤害、击杀、重生、比分与结算
- `/healthz` 健康检查与 `/api/status` 运行状态（JSON）

单线程非阻塞 `select` 事件循环，无外部库，一个可执行文件即可运行；内存占用低，适合 1C1G 小服务器。

---

## 一、目录结构

```
server/
├─ Makefile                  # Windows(MinGW) / Linux / macOS 通用
├─ campus_server.exe         # Windows 已编译 v2 可执行文件
├─ README.md
└─ src/
   ├─ core/Util.hpp          # nowMs / wallSeconds / cleanText / Rng / 跨平台 socket 定义
   ├─ json/Json.{hpp,cpp}    # 递归下降 JSON 解析 + 转义
   ├─ ws/Crypto.hpp          # SHA1 / Base64 / WebSocket acceptKey / 文本帧与 ping/pong/close 帧
   ├─ http/Http.{hpp,cpp}    # 静态文件、MIME 白名单、路径安全校验、文件流式发送
   ├─ game/Config.{hpp,cpp}  # 读取 shared/battle.json 与 shared/buildings.json
   ├─ game/GameServer.hpp    # Client / BattlePlayer / BattleMatch / TempRoom / LotDamage / 类声明
   ├─ game/GameServer.cpp    # 会话、hello/state/fx、welcome/join/leave/snap、tick、状态 JSON
   ├─ game/Destruction.cpp   # handleBlast / applyBlastRoam / tickDestruction / 损坏列表
   ├─ game/Chat.cpp          # 世界/附近聊天、临时对话房间
   ├─ game/Battle.cpp        # 队列、开局、mstate/mhit/mblast/mleave、快照、统计、结算
   └─ main.cpp               # 参数解析、监听、select 主循环、WS 握手与帧处理、HTTP 分发
```

---

## 二、编译

需要支持 C++17 的 `g++`。

**Windows（MinGW-w64 / TDM-GCC）**

```bat
cd server
g++ -O2 -std=c++17 -Wall -Wextra -D_WIN32_WINNT=0x0601 -Isrc -o campus_server.exe ^
  src\main.cpp src\json\Json.cpp src\http\Http.cpp src\game\Config.cpp ^
  src\game\GameServer.cpp src\game\Destruction.cpp src\game\Chat.cpp src\game\Battle.cpp ^
  -lws2_32 -lm
```

（`-D_WIN32_WINNT=0x0601` 必须保留，用于启用 `GetTickCount64` / `inet_pton` / `inet_ntop`；`Makefile` 已包含。）

**Linux / macOS**

```bash
cd server
make          # 等价于 g++ -O2 -std=c++17 -Wall -Wextra -Isrc -o campus_server $(SRC) -lm -lpthread
```

Docker 构建（`gcc:13-bookworm`）已实测通过，说明 Linux 路径无编译问题。

---

## 三、运行参数

```
campus_server [选项]
  --port, -p <端口>     监听端口（默认 8080）
  --host <地址>         监听地址（默认 0.0.0.0；配反向代理可用 127.0.0.1）
  --web,  -w <目录>     前端静态目录（默认 ../client，即假设当前目录为 server/）
  --shared <目录>       共享配置目录（默认 ../shared，需包含 battle.json / buildings.json）
  --repair <秒>         覆盖 battle.json 的修复秒数（默认 10）
  --max <人数>          最大同时连接数（默认 256，上限 256）
  --help, -h            帮助
```

示例（项目根目录下）：

```bash
server/campus_server --port 8080 --web client --shared shared
```

`--web` 与 `--shared` 默认值按“在 `server/` 目录内启动”设计（`../client`、`../shared`）。

---

## 四、HTTP 接口

| 方法与路径 | 说明 |
| --- | --- |
| `GET /` | 返回 `<web>/index.html` |
| `GET /css/*` `/js/*` `/vendor/*` `/assets/*` 等 | 静态文件，按扩展名设置 `Content-Type`（html/css/js/json/png/jpg/webp/svg/ico/woff2/txt/webmanifest）；`vendor/three.bundle.js` 等大文件使用 `sendfile` / 分块发送 |
| `GET /healthz` | `{"ok":true,"online":N,"name":"shanggao-campus-server","version":"2.0.0"}` |
| `GET /api/status` | 运行状态：`online`、`matches`、`tempRooms`、`damagedCells`、`connections`（累计）、`chats`、`matchesPlayed`、`repairSeconds`、`repairMs`、`players[]` 等 |
| `GET /ws`（Upgrade: websocket） | WebSocket 入口 |

静态服务安全：拒绝包含 `..`、反斜杠、空字节的路径；屏蔽 `/server`、`/src`、`/shared`、`/deploy`、`/tools`、`/tests`、`/.git`、`/docs`、`/hidden` 前缀；仅允许白名单扩展名；非 GET/HEAD 返回 405。

---

## 五、WebSocket 协议 v2

- 文本帧，UTF-8 JSON，每条消息含 `t` 字段；二进制帧忽略；客户端帧必须掩码（RFC 6455）；单帧负载上限 2KB；服务端每 20s 发 ping，90s 无活动断开；单连接待发送缓冲上限 256KB。
- 所有坐标与校园世界坐标一致（`x` 东、`z` 南、`y` 高度，单位米；`yaw` 弧度，`yaw=0` 面朝 `-z`）。
- `fl` 位标记：`1` 驾驶、`2` 奔跑、`4` 持武器、`8` 倒地。漫游 `wp`：武器 0/1 步枪/2 火箭筒。
- 服务端不信任客户端：漫游爆炸由服务端选单元；对局坐标夹取在战区内并限速。

### 5.1 连接与漫游

| 方向 | `t` | 字段 | 说明 |
| --- | --- | --- | --- |
| C→S | `hello` | `name,ti,x,y,z,yaw,fl,w,wp` | 首条消息；`name` 昵称（清洗截断，空则“同学”），`ti` 玩家称号（清洗截断 ≤36 字节，可为空）；随后服务端回 `welcome` |
| C→S | `state` | `x,y,z,yaw,fl,w,wp` | 漫游状态，变化时由服务端写入 55ms 周期的快照；对局中忽略 |
| C→S | `blast` | `x,y,z` | 上报火箭爆炸点（仅漫游世界、750ms 冷却、坐标范围校验） |
| C→S | `fx` | `k:"shot"\|"muzzle"\|"boom"`, `x,y,z,dx,dy,dz,w` | 转发远程射击/枪口焰/爆炸表现；漫游广播给世界，对局广播给同局其他玩家（不含发送者）；每秒最多 36 条 |
| C→S | `ping` | `ts` | 心跳/延迟测量 |
| S→C | `pong` | `ts,now` | 原样返回 `ts` |
| S→C | `welcome` | `id,name,ti,online,repairMs,players[],damaged[],tempRooms[],queues{1,3,5},zone{x0,z0,x1,z1},unix` | 进入漫游世界（回复 `hello`）；`players[] = {id,name,ti,x,y,z,yaw,fl,w,wp}`；`damaged[] = {lot,cell,left,stage}`（剩余毫秒与破坏等级 1~3） |
| S→C | `world_join` | 同 `welcome` | 退出对局/掉线重连后回到漫游世界（`t:"world_join"`） |
| S→C | `join` | `p:{id,name,ti,x,y,z,yaw,fl,w,wp}` | 有玩家进入漫游世界（`ti` 为称号；修改昵称/称号由客户端重新发送 `hello` 触发） |
| S→C | `leave` | `id` | 玩家离开漫游世界（或被匹配进对局） |
| S→C | `snap` | `p:[[id,x,y,z,yaw,fl,w,wp],…]` | 漫游玩家状态快照（约 18Hz，仅包含有变化者） |
| S→C | `damage` | `lot,cells[],ups[],repairMs,by,name` | 建筑局部受损（世界广播）。`cells[]` 为本次新受损单元；`ups:[[cell,stage],…]` 为已受损单元被再次命中后的破坏升级（`stage` 2~3，最高 3=坍塌），升级不刷新 `until` 修复计时 |
| S→C | `repair` | `lot,cells[]` | 受损单元到期修复 |
| S→C | `fx` | `id,k,x,y,z,dx,dy,dz,w` | 转发其他玩家的特效 |
| S→C | `err` | `code,msg` | 操作错误提示 |

### 5.2 聊天与临时对话

| 方向 | `t` | 字段 | 说明 |
| --- | --- | --- | --- |
| C→S | `chat` | `ch:"world"\|"near"\|"temp"`, `room?,m` | `near` 仅发给 45m 内的在线漫游玩家；`temp` 只发给房间成员；每秒最多 6 条；文本清洗截断至约 100 字节 |
| C→S | `chat_new` | `title` | 创建临时对话（4 位房间号；每人最多同时拥有 3 个；总数有上限） |
| C→S | `chat_join` | `room` | 加入临时对话（不存在/已结束/满 32 人返回 `err`） |
| C→S | `chat_leave` | `room` | 离开临时对话（房主离开会立即解散房间） |
| S→C | `chat` | `ch,from,name,m,ts`（临时对话附带 `room`） | 收到聊天消息 |
| S→C | `chat_rooms` | `rooms:[{code,title,owner,count,left}]` | 当前所有进行中的临时对话（创建/加入/离开/超时/过期变化时广播全服） |
| S→C | `chat_joined` | `room:{code,title,owner,ttl}`, `members[]`, `history[]` | 成功创建或加入房间（含最近 16 条历史） |
| S→C | `chat_presence` | `code,members[]` | 房间成员变化 |
| S→C | `chat_left` | `code` | 自己离开房间 |
| S→C | `chat_closed` | `code,reason` | 房间关闭：`closed`（房主离开）/ `expired`（闲置）/ … |

临时对话生命周期：`TEMP_ROOM_IDLE_MS = 600000`（10 分钟无任何消息/加入活动自动解散）；`TEMP_ROOM_EMPTY_MS = 20000`（空房回收）；历史只保留最近 16 条。

### 5.3 匹配队列

| 方向 | `t` | 字段 | 说明 |
| --- | --- | --- | --- |
| C→S | `queue` | `mode:1\|3\|5` | 加入/切换某模式匹配队列（需已 `hello`，未在对局中）。人数凑齐（2/6/10）立即建房开局；重复发送可切换模式 |
| C→S | `queue_cancel` | — | 取消排队 |
| S→C | `queued` | `mode,count,need` | 自己已在队列中（`count` 含自己，`need = mode*2`） |
| S→C | `unqueued` | `mode` | 自己已取消/离开队列 |
| S→C | `queues` | `q1,q3,q5` | 三个模式当前排队人数（全服广播，客户端据此显示“排队 x / y”） |

### 5.4 校园对战

匹配成功时服务端为对局分配独立实例（`mid`，最多 64 个并发对局；对局期间客户端 `inWorld=false`，不再接收/广播漫游快照、漫游 `fx`、漫游 `damage`；对局内 `fx` 只发给同局其他玩家）。每局 2/6/10 人，最多 10 人（`MAX_PARTICIPANTS=10`）。

**C→S**

| `t` | 字段 | 说明 |
| --- | --- | --- |
| `mstate` | `x,y,z,yaw,fl,wp` | 上报位置/朝向/开火标记/武器（仅 `live` 快照中继，`x/z` 被夹取到战区边界内 ±0.5m，`y∈[-5,60]`） |
| `mhit` | `tg,dmg,w:"rifle"` | 步枪命中上报：只接受 `w=="rifle"`；校验对局 `live`、双方存活/在线、不同队、距离 ≤ 步枪射程+2（92m）、每秒最多 30 次；伤害取 `clamp(round(dmg),1,rifle.maxHitDamage=14)` |
| `mblast` | `x,y,z` | 火箭爆炸点：校验 `live`、存活、冷却 `rocket.rateMs=900ms`、坐标夹取到战区 ±2m、距射击者 ≤ 火箭射程+6；随后服务端广播 `mblast` 并统一计算范围伤害 |
| `mleave` | — | 退出对局（回漫游世界，收到 `world_join`） |

**S→C**

| `t` | 字段 | 说明 |
| --- | --- | --- |
| `match_start` | `mid,mode,team,slot,target,durationMs,countdownMs,zoneName,zone{x0,z0,x1,z1},spawn{x,z,yaw},players[{id,name,team,slot}]` | 匹配成功；`team` 0=红队、1=蓝队；`slot` 为队内序号；`spawn` 为该玩家出生点（来自 `battle.json` 的 `spawns/spawnYaw`）；状态进入 `countdown`（默认 3.5s） |
| `match_go` | `mid` | 倒计时结束，进入 `live` |
| `msnap` | `p:[[id,x,y,z,yaw,fl,hp,alive,wp],…]` | 约 18Hz 的对局快照（`fl` 的 bit3 在死亡时也会置位；`alive` 0/1；`wp` 当前武器） |
| `mstat` | `mid,state,s0,s1,leftMs,target,mode` | 约 4Hz：`state` 0=倒计时（`leftMs` 为剩余倒计时）、1=进行中（`leftMs` 为剩余时间）、2=已结束 |
| `mhurt` | `by,tg,dmg,hp,w:"rifle"\|"rocket"` | 某玩家受到伤害（发给全对局，含伤害者与被击者；`hp` 为受击后剩余血量） |
| `mkill` | `k,v,w,s0,s1,respawnMs,kills` | 击杀事件：`k` 击杀者、`v` 被击者、`w` 武器、`s0/s1` 最新比分、`respawnMs` 重生延迟、`kills` 击杀者累计击倒数；被击者进入死亡状态，到 `respawnMs` 后由服务端 `mspawn` 在己方出生点复活 |
| `mspawn` | `id,x,y,z,yaw,hp` | 玩家重生（满血 100，回到己方出生点，`wp/fl` 清零） |
| `mblast` | `mid,by,x,y,z` | 火箭爆炸位置（全对局广播，含射击者；射击者本地已立即播放，按 `by===自己` 过滤）；随后对范围内（半径 9m，高度差按 0.5 权重）的**敌方存活玩家**造成伤害：`factor = clamp(1 - (dist-1.2)/8.6, 0.2, 1)`，`dmg = clamp(round(78*factor), 14, 86)`，逐个发 `mhurt`，击杀发 `mkill` |
| `mleave` | `mid,id,name` | 某玩家离开对局（主动退出/掉线/弃权） |
| `mend` | `mid,winner(-1 平局/0/1),s0,s1,reason:"score"\|"time"\|"forfeit",mode,stats[{id,name,team,k,d,dmg,online}]` | 对局结束：达到目标击杀数（`score`）、时间到按比分（`time`）或一方全部退出（`forfeit`）。结束后对局保留 45 秒等待客户端查看结算并发送 `mleave` 返回漫游；超时未离开的玩家也会被自动送回漫游世界（`world_join`） |

**对局状态机**：`state 0 倒计时`（`createdAt → liveAt`，`mstat` 250ms 一次）→ `state 1 进行中`（每 250ms `mstat`、每 55ms `msnap`，到 `durationMs` 或达到 `target` 结束）→ `state 2 已结束`（`endedAt` 起保留 `MATCH_END_LINGER_MS=45000ms`，期间所有人离开或超时后回收）。若一方在线人数归零且在倒计时/进行中，判对方 `forfeit` 获胜。

玩家断线（`onDisconnect`）：若在对局中，先按 `mleave` 处理并广播；随后若该方无人则判负。

---

## 六、配置（shared/）

服务启动时读取 `--shared` 目录（默认 `../shared`）下的两个 JSON，修改后需重启进程：

- `battle.json`
  - `repairSeconds`：受损单元自动修复秒数（最小 1 秒；`--repair` 可覆盖）
  - `roamDestruction`：`blastRadius`（8.5m）、`blastMaxCells`（单次最多 3 个单元）、`playerCooldownMs`（750ms）、`maxDamagedRatio`（同栋同时受损比例上限 0.25）、`minMaxDamagedCells`（2）
  - `battle`：`zone`、`zoneName`、`spawns`（每队 5 个出生点，按 slot 取，1v1 固定用第 0 个）、`spawnYaw`、`countdownMs`、`modes.{1,3,5}.{target,durationMs,respawnMs}`、`weapons.rifle`（`damage/maxHitDamage/range/rateMs/magazine/reloadMs`）、`weapons.rocket`（`damage/radius/maxHitDamage/range/rateMs/magazine/resupplyMs`）
- `buildings.json`：33 栋建筑的 `id,name,type,x,y,z,w,d,n,rot,cols,rows,levels,H`。
  服务端用 `cols × rows × levels` 个单元、`cellW=w/cols`、`cellD=d/rows`、`cellH=H/levels` 划分建筑，并用 `rot` 把爆点变换到建筑局部坐标计算候选单元。
  修改网格公式请运行 `python tools/update_buildings_grid.py` 与 `python tools/sync_config.py`（后者生成前端 `client/js/config.js`，保证前后端网格一致）。
- `characters.json`（人物与 NPC 配置）：仅前端使用（玩家称号列表、学生名字池、保安/追捕单位名字与属性、信息牌显示距离），由 `tools/sync_config.py` 一同内嵌到 `client/js/config.js`，服务端不读取；玩家称号通过 `hello.ti` 中继。

爆炸选单元算法（`applyBlastRoam`，客户端离线 `Destruction.localBlast` 使用同一套公式）：
对每栋楼计算爆点到每个单元盒子的最小距离，距离 ≤ `blastRadius` 的单元按距离升序；单栋上限 `max(minMaxDamagedCells, ceil(cellCount × maxDamagedRatio))` 用于新受损单元（每次最多新增 `blastMaxCells` 个，`until[cell] = now + repairMs`，`stage[cell]=1`）。已受损单元再次落入爆炸范围时不会刷新计时，而是把破坏等级 `stage` 提升 1 级（单次最多升级 2 个单元，最高 `MAX_CELL_STAGE=3` 即坍塌）；随后向漫游世界广播 `damage`（含 `cells` 与 `ups`）。`tickDestruction()` 每 tick 检查到期单元并广播 `repair`，同时把 `stage` 归零。

---

## 七、测试

`tests/test_server_v2.py` 会自动在 8190 端口启动 `server/campus_server(.exe)`（参数含 `--repair 4`），执行 34 项协议断言后关闭进程（含称号 `ti` 中继与重复命中升级阶段/不刷新计时断言）：

```bash
PYTHONIOENCODING=utf-8 python tests/test_server_v2.py
```

覆盖：healthz、api/status、welcome/join/snap（`fl/w/wp`）与玩家称号 `ti` 中继、世界聊天、临时对话创建/加入/聊天/房主离开关闭、局部炸楼 1~3 单元、玩家冷却、不同位置再次命中不同单元、新玩家欢迎中的受损列表与剩余时间、4 秒后修复广播、单栋并发上限（峰值 15/16）、1v1 排队与 `match_start`（战区、出生点、名单）、`msnap` 校园坐标、超远距离 `mhit` 拒绝、9 发步枪击杀计分、蓝队出生点重生、服务端权威火箭伤害（78）与冷却、`mleave` 回漫游、弃权结算、3v3（6 人）与 5v5（10 人）建局。

浏览器端（无头 Chrome）与 Docker 容器验证记录见项目根目录 `README.md` 第七节。
