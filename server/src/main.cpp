// 商城高中 · 圆梦楼 联机后端（C++17）
// 单线程非阻塞 select 事件循环：HTTP 静态文件 + WebSocket + 游戏逻辑
#include "game/GameServer.hpp"
#include "http/Http.hpp"
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <csignal>
#include <string>
#include <vector>
#include <algorithm>
#ifdef _WIN32
#include <windows.h>
#else
#include <strings.h>
#include <sys/select.h>
#endif

static volatile sig_atomic_t g_running = 1;
static void onSignal(int) { g_running = 0; }

static bool setNonBlocking(sock_t fd) {
#ifdef _WIN32
    u_long one = 1; return ioctlsocket(fd, FIONBIO, &one) == 0;
#else
    int fl = fcntl(fd, F_GETFL, 0); return fcntl(fd, F_SETFL, fl | O_NONBLOCK) == 0;
#endif
}
static bool wouldBlock() {
#ifdef _WIN32
    int e = WSAGetLastError(); return e == WSAEWOULDBLOCK || e == WSAEINTR;
#else
    return errno == EAGAIN || errno == EWOULDBLOCK || errno == EINTR;
#endif
}
static int lowercmp(char a, char b) { return std::tolower((unsigned char)a) - std::tolower((unsigned char)b); }
static bool ieq(const std::string &a, const std::string &b) {
    if (a.size() != b.size()) return false;
    for (size_t i = 0; i < a.size(); i++) if (lowercmp(a[i], b[i])) return false;
    return true;
}
static bool containsCI(const std::string &h, const std::string &needle) {
    if (needle.size() > h.size()) return false;
    for (size_t i = 0; i + needle.size() <= h.size(); i++) {
        bool ok = true;
        for (size_t j = 0; j < needle.size(); j++) if (lowercmp(h[i + j], needle[j])) { ok = false; break; }
        if (ok) return true;
    }
    return false;
}
static std::string headerValue(const std::string &req, const char *name) {
    size_t nl = std::strlen(name);
    size_t pos = req.find("\r\n");
    while (pos != std::string::npos) {
        size_t start = pos + 2;
        size_t end = req.find("\r\n", start);
        if (end == std::string::npos) break;
        if (end - start > nl && req.compare(start, nl, name) == 0 && req[start + nl] == ':') {
            size_t v = start + nl + 1;
            while (v < end && (req[v] == ' ' || req[v] == '\t')) v++;
            return req.substr(v, end - v);
        }
        pos = end;
    }
    return "";
}

static int pumpWrite(GameServer &game, Client &c) {
    for (;;) {
        if (c.outoff < c.out.size()) {
            size_t remain = c.out.size() - c.outoff;
            int n = (int)send(c.fd, c.out.data() + c.outoff, (int)std::min(remain, (size_t)1 << 20), 0);
            if (n > 0) { c.outoff += (size_t)n; continue; }
            if (n < 0 && wouldBlock()) return 0;
            game.closeClient(c); return -1;
        }
        c.out.clear(); c.outoff = 0;
        if (c.file) {
            char chunk[32768];
            size_t want = (size_t)std::min<uint64_t>(c.fileRemaining, sizeof(chunk));
            size_t got = want ? std::fread(chunk, 1, want, c.file) : 0;
            if (got == 0) { std::fclose(c.file); c.file = nullptr; c.fileRemaining = 0; c.closeAfterWrite = true; continue; }
            c.fileRemaining -= got;
            c.out.assign(chunk, got);
            if (c.fileRemaining == 0) { std::fclose(c.file); c.file = nullptr; }
            continue;
        }
        break;
    }
    if (c.closeAfterWrite) { game.closeClient(c); return 1; }
    return 0;
}

static void processWsFrames(GameServer &game, Client &c) {
    while (c.used && c.upgraded && c.inbuf.size() >= 2) {
        const unsigned char *b = (const unsigned char *)c.inbuf.data();
        int fin = (b[0] & 0x80) != 0, op = b[0] & 0x0f, masked = (b[1] & 0x80) != 0;
        uint64_t plen = b[1] & 0x7f; size_t hdr = 2;
        if (plen == 126) { if (c.inbuf.size() < 4) return; plen = ((uint64_t)b[2] << 8) | b[3]; hdr = 4; }
        else if (plen == 127) { if (c.inbuf.size() < 10) return; plen = 0; for (int i = 0; i < 8; i++) plen = (plen << 8) | b[2 + i]; hdr = 10; }
        if (!masked || plen > 8192) { game.closeClient(c); return; }
        if (c.inbuf.size() < hdr + 4 + plen) return;
        const unsigned char *mask = b + hdr;
        std::string payload; payload.resize((size_t)plen);
        for (uint64_t i = 0; i < plen; i++) payload[(size_t)i] = (char)(c.inbuf[hdr + 4 + i] ^ mask[i & 3]);
        size_t total = hdr + 4 + (size_t)plen;
        c.inbuf.erase(0, total);
        c.lastSeen = game.now;
        if (op == 8) { game.sendRaw(c, ws::closeFrame()); c.closeAfterWrite = true; return; }
        if (op == 9) { game.sendRaw(c, ws::pongFrame(payload.data(), payload.size())); continue; }
        if (op == 10) { game.onPong(c); continue; }
        if (op == 1) {
            if (!fin) { game.closeClient(c); return; }
            game.handleMessage(c, payload);
            if (!c.used) return;
        } else if (op != 0) { game.closeClient(c); return; }
    }
}

static void handleRead(GameServer &game, Client &c, const HttpHooks &hooks) {
    if (!c.used) return;
    char buf[65536];
    if (!c.upgraded) {
        if (c.req.size() > 16000) { c.closeAfterWrite = true; return; }
        int n = (int)recv(c.fd, buf, sizeof(buf) - 1, 0);
        if (n == 0) { game.closeClient(c); return; }
        if (n < 0) { if (wouldBlock()) return; game.closeClient(c); return; }
        c.req.append(buf, n); c.lastSeen = game.now;
        size_t he = c.req.find("\r\n\r\n");
        if (he == std::string::npos) return;
        size_t hdrEnd = he + 4;
        std::string leftover = c.req.substr(hdrEnd);
        // 解析请求行
        std::string method, rawPath;
        size_t sp1 = c.req.find(' ');
        if (sp1 != std::string::npos) {
            method = c.req.substr(0, sp1);
            size_t sp2 = c.req.find(' ', sp1 + 1);
            if (sp2 != std::string::npos) rawPath = c.req.substr(sp1 + 1, sp2 - sp1 - 1);
        }
        std::string upgrade = headerValue(c.req, "Upgrade");
        if (!upgrade.empty() && containsCI(upgrade, "websocket") && method == "GET") {
            std::string key = headerValue(c.req, "Sec-WebSocket-Key");
            if (key.empty()) { game.closeClient(c); return; }
            std::string accept = ws::acceptKey(key);
            game.sendRaw(c, "HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " + accept + "\r\n\r\n");
            c.upgraded = true; c.req.clear(); c.req.shrink_to_fit();
            c.inbuf = leftover;
            processWsFrames(game, c);
            return;
        }
        HttpResponse r = handleHttp({method, rawPath}, hooks);
        if (r.file) {
            game.sendRaw(c, r.head);
            c.file = r.file; c.fileRemaining = r.fileRemaining; c.closeAfterWrite = true;
        } else {
            game.sendRaw(c, r.data); c.closeAfterWrite = true;
        }
        return;
    }
    int n = (int)recv(c.fd, buf, sizeof(buf), 0);
    if (n == 0) { game.closeClient(c); return; }
    if (n < 0) { if (wouldBlock()) return; game.closeClient(c); return; }
    c.lastSeen = game.now;
    if (c.inbuf.size() + (size_t)n > 200000) { game.closeClient(c); return; }
    c.inbuf.append(buf, n);
    processWsFrames(game, c);
}

static void acceptAll(GameServer &game, sock_t listenFd) {
    for (;;) {
        struct sockaddr_in addr;
#ifdef _WIN32
        int alen = sizeof(addr);
#else
        socklen_t alen = sizeof(addr);
#endif
        sock_t fd = accept(listenFd, (struct sockaddr *)&addr, &alen);
        if (fd == BAD_SOCK) break;
        char ip[64] = "0.0.0.0";
        inet_ntop(AF_INET, &addr.sin_addr, ip, sizeof(ip));
        Client *c = game.acceptClient(fd, ip);
        if (!c) {
            const char *busy = "HTTP/1.1 503 Service Unavailable\r\nContent-Length: 0\r\nConnection: close\r\n\r\n";
            send(fd, busy, (int)std::strlen(busy), 0);
            closesocket(fd);
            continue;
        }
        setNonBlocking(fd);
        int one = 1;
        setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, (const char *)&one, sizeof(one));
    }
}

static void usage(const char *prog) {
    std::printf("商城高中 · 圆梦楼 联机后端 (C++17)\n用法: %s [选项]\n"
                "  --port, -p <端口>     监听端口（默认 8080）\n"
                "  --host <地址>         监听地址（默认 0.0.0.0；配反向代理可用 127.0.0.1）\n"
                "  --web,  -w <目录>     前端静态目录（默认 ../client）\n"
                "  --shared <目录>       共享配置目录（默认 ../shared，含 battle.json / buildings.json）\n"
                "  --repair <秒>         建筑受损单元自动修复秒数（覆盖 battle.json，默认 10）\n"
                "  --max <人数>          最大同时连接数（默认 256，上限 256）\n"
                "  --help, -h            显示帮助\n", prog);
}

int main(int argc, char **argv) {
#ifdef _WIN32
    SetConsoleOutputCP(65001);
#endif
    int port = 8080, maxClients = 256, repairOverride = -1;
    std::string web = "../client", shared = "../shared", bindHost = "0.0.0.0";
    for (int i = 1; i < argc; i++) {
        std::string a = argv[i];
        if ((a == "--port" || a == "-p") && i + 1 < argc) port = std::atoi(argv[++i]);
        else if ((a == "--web" || a == "-w") && i + 1 < argc) web = argv[++i];
        else if (a == "--shared" && i + 1 < argc) shared = argv[++i];
        else if (a == "--host" && i + 1 < argc) bindHost = argv[++i];
        else if (a == "--repair" && i + 1 < argc) repairOverride = std::atoi(argv[++i]);
        else if (a == "--max" && i + 1 < argc) maxClients = std::atoi(argv[++i]);
        else if (a == "--help" || a == "-h") { usage(argv[0]); return 0; }
        else { std::fprintf(stderr, "未知参数: %s\n", argv[i]); usage(argv[0]); return 2; }
    }
    if (port <= 0 || port > 65535) { std::fprintf(stderr, "端口无效\n"); return 2; }
    maxClients = std::max(8, std::min(256, maxClients));
#ifdef _WIN32
    WSADATA wsa;
    if (WSAStartup(MAKEWORD(2, 2), &wsa) != 0) { std::fprintf(stderr, "WSAStartup 失败\n"); return 1; }
#else
    signal(SIGPIPE, SIG_IGN);
#endif
    signal(SIGINT, onSignal); signal(SIGTERM, onSignal);

    Config cfg; std::string err;
    if (!cfg.load(shared, err)) { std::fprintf(stderr, "配置加载失败: %s\n", err.c_str()); return 1; }
    if (repairOverride > 0) cfg.repairMs = (uint64_t)repairOverride * 1000ULL;

    GameServer game(maxClients, cfg);
    HttpHooks hooks;
    hooks.webRoot = web;
    hooks.healthJson = [&game]() { game.setNow(util::nowMs()); return game.healthJson(); };
    hooks.statusJson = [&game]() { game.setNow(util::nowMs()); return game.statusJson(); };

    sock_t listenFd = socket(AF_INET, SOCK_STREAM, 0);
    if (listenFd == BAD_SOCK) { std::fprintf(stderr, "创建监听 socket 失败\n"); return 1; }
    int one = 1;
    setsockopt(listenFd, SOL_SOCKET, SO_REUSEADDR, (const char *)&one, sizeof(one));
    struct sockaddr_in sa; std::memset(&sa, 0, sizeof(sa));
    sa.sin_family = AF_INET; sa.sin_addr.s_addr = htonl(INADDR_ANY); sa.sin_port = htons((unsigned short)port);
    if (bindHost != "0.0.0.0") {
        if (inet_pton(AF_INET, bindHost.c_str(), &sa.sin_addr) != 1) { std::fprintf(stderr, "无效监听地址: %s\n", bindHost.c_str()); closesocket(listenFd); return 2; }
    }
    if (bind(listenFd, (struct sockaddr *)&sa, sizeof(sa)) != 0) { std::fprintf(stderr, "绑定端口 %d 失败（可能被占用）\n", port); closesocket(listenFd); return 1; }
    if (listen(listenFd, 128) != 0) { std::fprintf(stderr, "listen 失败\n"); closesocket(listenFd); return 1; }
    setNonBlocking(listenFd);

    std::printf("================================================\n");
    std::printf(" 商城高中 · 圆梦楼 联机后端 (C++17)\n");
    std::printf(" 版本     : 2.0.0\n");
    std::printf(" 静态目录 : %s\n", web.c_str());
    std::printf(" 共享配置 : %s\n", shared.c_str());
    std::printf(" 监听地址 : %s:%d\n", bindHost.c_str(), port);
    std::printf(" 建筑修复 : %.1f 秒（局部受损）\n", cfg.repairMs / 1000.0);
    std::printf(" 对战战区 : %s (x %.0f..%.0f, z %.0f..%.0f)\n", cfg.zoneName.c_str(), cfg.zoneX0, cfg.zoneX1, cfg.zoneZ0, cfg.zoneZ1);
    std::printf(" 最大连接 : %d\n", maxClients);
    std::printf(" 访问地址 : http://localhost:%d/\n", port);
    std::printf("================================================\n");
    std::fflush(stdout);

    uint64_t lastTick = util::nowMs();
    while (g_running) {
        game.setNow(util::nowMs());
        fd_set rfds, wfds; FD_ZERO(&rfds); FD_ZERO(&wfds);
        FD_SET(listenFd, &rfds);
        sock_t maxFd = listenFd;
        for (auto &c : game.clients) {
            if (!c.used) continue;
            FD_SET(c.fd, &rfds);
            if (c.outoff < c.out.size() || c.file) FD_SET(c.fd, &wfds);
            if (c.fd > maxFd) maxFd = c.fd;
        }
        struct timeval tv; tv.tv_sec = 0; tv.tv_usec = 10000;
#ifdef _WIN32
        int ready = select(0, &rfds, &wfds, nullptr, &tv);
#else
        int ready = select((int)maxFd + 1, &rfds, &wfds, nullptr, &tv);
#endif
        game.setNow(util::nowMs());
        if (ready > 0) {
            if (FD_ISSET(listenFd, &rfds)) acceptAll(game, listenFd);
            for (auto &c : game.clients) {
                if (!c.used) continue;
                if (FD_ISSET(c.fd, &wfds)) { int r = pumpWrite(game, c); if (r != 0) continue; }
            }
            for (auto &c : game.clients) {
                if (!c.used) continue;
                if (FD_ISSET(c.fd, &rfds)) handleRead(game, c, hooks);
            }
        }
        game.setNow(util::nowMs());
        for (auto &c : game.clients) {
            if (!c.used) continue;
            if (!c.upgraded) { if (game.now - c.lastSeen > 15000) game.closeClient(c); continue; }
            if (game.now - c.lastSeen > 90000) { game.closeClient(c); continue; }
            if (game.now - c.lastPingAt > 20000) { game.sendRaw(c, ws::pingFrame("p", 1)); c.lastPingAt = game.now; }
        }
        if (game.now - lastTick >= 15) { lastTick = game.now; game.tick(); }
    }
    for (auto &c : game.clients) if (c.used) game.closeClient(c);
    closesocket(listenFd);
#ifdef _WIN32
    WSACleanup();
#endif
    std::printf("服务器已退出\n");
    return 0;
}
