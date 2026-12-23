// 通用工具：时间、字符串、随机数（跨 Windows / POSIX）
#pragma once
#include <cstdint>
#include <string>
#include <chrono>
#include <random>
#include <algorithm>
#include <cctype>
#ifdef _WIN32
#ifndef _WIN32_WINNT
#define _WIN32_WINNT 0x0601
#endif
#ifndef WIN32_LEAN_AND_MEAN
#define WIN32_LEAN_AND_MEAN
#endif
#ifndef FD_SETSIZE
#define FD_SETSIZE 512
#endif
#include <winsock2.h>
#include <ws2tcpip.h>
#include <windows.h>
typedef SOCKET sock_t;
static const sock_t BAD_SOCK = INVALID_SOCKET;
#else
#include <sys/socket.h>
#include <netinet/in.h>
#include <netinet/tcp.h>
#include <arpa/inet.h>
#include <unistd.h>
#include <fcntl.h>
#include <cerrno>
typedef int sock_t;
static const sock_t BAD_SOCK = -1;
static inline void closesocket(sock_t s) { close(s); }
#endif

namespace util {

inline uint64_t nowMs() {
#ifdef _WIN32
    return (uint64_t)GetTickCount64();
#else
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return (uint64_t)ts.tv_sec * 1000ULL + (uint64_t)ts.tv_nsec / 1000000ULL;
#endif
}
inline uint64_t wallSeconds() { return (uint64_t)std::time(nullptr); }

inline int utf8SafeLen(const std::string &s, int maxBytes) {
    int n = (int)s.size();
    if (n <= maxBytes) return n;
    n = maxBytes;
    while (n > 0 && ((unsigned char)s[n] & 0xC0) == 0x80) n--;
    return n;
}
// 去首尾空白/控制字符，安全截断，保留 UTF-8
inline std::string cleanText(const std::string &src, size_t maxBytes) {
    size_t a = 0, b = src.size();
    auto isTrim = [](unsigned char c) { return c == ' ' || c == '\t' || c == '\r' || c == '\n'; };
    while (a < b && isTrim((unsigned char)src[a])) a++;
    while (b > a && isTrim((unsigned char)src[b - 1])) b--;
    std::string out;
    for (size_t i = a; i < b && out.size() < maxBytes; i++) {
        unsigned char c = (unsigned char)src[i];
        if (c < 0x20 && c != '\t') continue;
        out.push_back((char)c);
    }
    out.resize(utf8SafeLen(out, (int)out.size()));
    if (out.size() > maxBytes) out.resize(utf8SafeLen(out, (int)maxBytes));
    return out;
}
inline std::string upperAscii(std::string s) {
    for (auto &c : s) c = (char)std::toupper((unsigned char)c);
    return s;
}

class Rng {
    uint64_t s;
public:
    Rng() : s(0x9E3779B97F4A7C15ULL ^ (wallSeconds() * 0x2545F4914F6CDD1DULL)) {}
    uint64_t next() {
        uint64_t x = s; x ^= x << 13; x ^= x >> 7; x ^= x << 17; s = x; return x;
    }
    int below(int n) { return n <= 0 ? 0 : (int)(next() % (uint64_t)n); }
};

} // namespace util
