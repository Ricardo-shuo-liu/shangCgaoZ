// SHA-1、Base64 与 WebSocket 握手/帧编码（RFC 6455）
#pragma once
#include <cstdint>
#include <cstring>
#include <string>

namespace ws {
inline uint32_t rol(uint32_t v, int n) { return (v << n) | (v >> (32 - n)); }
inline void sha1(const unsigned char *data, size_t len, unsigned char out[20]) {
    uint32_t h[5] = {0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0};
    std::string buf((const char *)data, len);
    uint64_t bits = (uint64_t)len * 8;
    buf.push_back((char)0x80);
    while (buf.size() % 64 != 56) buf.push_back(0);
    for (int i = 7; i >= 0; i--) buf.push_back((char)(bits >> (i * 8)));
    for (size_t off = 0; off < buf.size(); off += 64) {
        const unsigned char *p = (const unsigned char *)buf.data() + off;
        uint32_t w[80];
        for (int i = 0; i < 16; i++) w[i] = ((uint32_t)p[i*4] << 24) | ((uint32_t)p[i*4+1] << 16) | ((uint32_t)p[i*4+2] << 8) | p[i*4+3];
        for (int i = 16; i < 80; i++) w[i] = rol(w[i-3] ^ w[i-8] ^ w[i-14] ^ w[i-16], 1);
        uint32_t a = h[0], b = h[1], c = h[2], d = h[3], e = h[4];
        for (int i = 0; i < 80; i++) {
            uint32_t f, k;
            if (i < 20) { f = (b & c) | ((~b) & d); k = 0x5A827999; }
            else if (i < 40) { f = b ^ c ^ d; k = 0x6ED9EBA1; }
            else if (i < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8F1BBCDC; }
            else { f = b ^ c ^ d; k = 0xCA62C1D6; }
            uint32_t tmp = rol(a, 5) + f + e + k + w[i];
            e = d; d = c; c = rol(b, 30); b = a; a = tmp;
        }
        h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e;
    }
    for (int i = 0; i < 5; i++) { out[i*4] = (unsigned char)(h[i] >> 24); out[i*4+1] = (unsigned char)(h[i] >> 16); out[i*4+2] = (unsigned char)(h[i] >> 8); out[i*4+3] = (unsigned char)h[i]; }
}
inline std::string base64(const unsigned char *src, int len) {
    static const char *tb = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    std::string out;
    for (int i = 0; i < len; i += 3) {
        unsigned v = (unsigned)src[i] << 16; int rem = len - i;
        if (rem > 1) v |= (unsigned)src[i+1] << 8; if (rem > 2) v |= src[i+2];
        out.push_back(tb[(v >> 18) & 63]); out.push_back(tb[(v >> 12) & 63]);
        out.push_back(rem > 1 ? tb[(v >> 6) & 63] : '='); out.push_back(rem > 2 ? tb[v & 63] : '=');
    }
    return out;
}
inline std::string acceptKey(const std::string &clientKey) {
    static const char *guid = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
    std::string s = clientKey + guid;
    unsigned char sha[20]; sha1((const unsigned char *)s.data(), s.size(), sha);
    return base64(sha, 20);
}
inline std::string encodeFrame(int opcode, const char *payload, size_t len) {
    std::string out;
    out.push_back((char)(0x80 | (opcode & 0x0f)));
    if (len < 126) out.push_back((char)len);
    else if (len <= 0xffff) { out.push_back(126); out.push_back((char)(len >> 8)); out.push_back((char)len); }
    else { out.push_back(127); for (int i = 7; i >= 0; i--) out.push_back((char)((uint64_t)len >> (i * 8))); }
    out.append(payload, len);
    return out;
}
inline std::string textFrame(const std::string &s) { return encodeFrame(1, s.data(), s.size()); }
inline std::string pongFrame(const char *p, size_t n) { return encodeFrame(10, p, n); }
inline std::string pingFrame(const char *p, size_t n) { return encodeFrame(9, p, n); }
inline std::string closeFrame() { char p[2] = {0x03, (char)0xE8}; return encodeFrame(8, p, 2); }
} // namespace ws
