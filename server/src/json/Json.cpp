#include "Json.hpp"
#include <cstdlib>
#include <cstdio>
#include <cstring>

namespace {
struct Parser {
    const std::string &s;
    size_t p = 0;
    explicit Parser(const std::string &t) : s(t) {}
    void ws() { while (p < s.size() && (s[p] == ' ' || s[p] == '\t' || s[p] == '\n' || s[p] == '\r')) p++; }
    char peek() { ws(); return p < s.size() ? s[p] : '\0'; }
    [[noreturn]] void fail(const char *m) { throw JsonError(std::string(m) + " @ " + std::to_string(p)); }
    void expect(char c) { ws(); if (p >= s.size() || s[p] != c) fail("unexpected char"); p++; }
    static void utf8(std::string &out, unsigned cp) {
        if (cp < 0x80) out.push_back((char)cp);
        else if (cp < 0x800) { out.push_back((char)(0xC0 | (cp >> 6))); out.push_back((char)(0x80 | (cp & 63))); }
        else { out.push_back((char)(0xE0 | (cp >> 12))); out.push_back((char)(0x80 | ((cp >> 6) & 63))); out.push_back((char)(0x80 | (cp & 63))); }
    }
    std::string parseString() {
        expect('"');
        std::string out;
        while (p < s.size()) {
            unsigned char c = (unsigned char)s[p++];
            if (c == '"') return out;
            if (c == '\\') {
                if (p >= s.size()) fail("bad escape");
                char e = s[p++];
                switch (e) {
                    case '"': out.push_back('"'); break; case '\\': out.push_back('\\'); break; case '/': out.push_back('/'); break;
                    case 'b': out.push_back('\b'); break; case 'f': out.push_back('\f'); break; case 'n': out.push_back('\n'); break;
                    case 'r': out.push_back('\r'); break; case 't': out.push_back('\t'); break;
                    case 'u': {
                        unsigned cp = 0;
                        for (int i = 0; i < 4; i++) {
                            if (p >= s.size()) fail("bad \\u");
                            char h = s[p++]; cp <<= 4;
                            if (h >= '0' && h <= '9') cp |= h - '0'; else if (h >= 'a' && h <= 'f') cp |= h - 'a' + 10; else if (h >= 'A' && h <= 'F') cp |= h - 'A' + 10; else fail("bad hex");
                        }
                        // 处理代理对
                        if (cp >= 0xD800 && cp <= 0xDBFF && p + 6 <= s.size() && s[p] == '\\' && s[p+1] == 'u') {
                            unsigned lo = 0; size_t save = p; p += 2;
                            for (int i = 0; i < 4; i++) { char h = s[p++]; lo <<= 4; if (h >= '0' && h <= '9') lo |= h - '0'; else if (h >= 'a' && h <= 'f') lo |= h - 'a' + 10; else if (h >= 'A' && h <= 'F') lo |= h - 'A' + 10; }
                            if (lo >= 0xDC00 && lo <= 0xDFFF) cp = 0x10000 + ((cp - 0xD800) << 10) + (lo - 0xDC00); else p = save;
                        }
                        if (cp >= 0x10000) { // 4 字节 UTF-8
                            out.push_back((char)(0xF0 | (cp >> 18))); out.push_back((char)(0x80 | ((cp >> 12) & 63)));
                            out.push_back((char)(0x80 | ((cp >> 6) & 63))); out.push_back((char)(0x80 | (cp & 63)));
                        } else utf8(out, cp);
                        break;
                    }
                    default: fail("bad escape");
                }
            } else out.push_back((char)c);
        }
        fail("unterminated string");
    }
    Json parseValue(int depth) {
        if (depth > 32) fail("too deep");
        char c = peek();
        if (c == '"') { Json j; j.type = Json::Str; j.str = parseString(); return j; }
        if (c == '{') {
            p++; Json j; j.type = Json::Obj;
            if (peek() == '}') { p++; return j; }
            for (;;) {
                ws(); if (p >= s.size() || s[p] != '"') fail("object key");
                std::string k = parseString();
                expect(':'); j.obj[k] = parseValue(depth + 1);
                char d = peek();
                if (d == ',') { p++; continue; }
                if (d == '}') { p++; return j; }
                fail("object");
            }
        }
        if (c == '[') {
            p++; Json j; j.type = Json::Arr;
            if (peek() == ']') { p++; return j; }
            for (;;) {
                j.arr.push_back(parseValue(depth + 1));
                char d = peek();
                if (d == ',') { p++; continue; }
                if (d == ']') { p++; return j; }
                fail("array");
            }
        }
        if (s.compare(p, 4, "true") == 0) { p += 4; Json j; j.type = Json::Bool; j.b = true; return j; }
        if (s.compare(p, 5, "false") == 0) { p += 5; Json j; j.type = Json::Bool; j.b = false; return j; }
        if (s.compare(p, 4, "null") == 0) { p += 4; return Json(); }
        // number
        size_t start = p;
        if (p < s.size() && (s[p] == '-' || s[p] == '+')) p++;
        while (p < s.size() && ((s[p] >= '0' && s[p] <= '9') || s[p] == '.' || s[p] == 'e' || s[p] == 'E' || s[p] == '-' || s[p] == '+')) p++;
        if (p == start) fail("value");
        Json j; j.type = Json::Num; j.num = std::strtod(s.substr(start, p - start).c_str(), nullptr);
        return j;
    }
};
} // namespace

Json parseJson(const std::string &text) {
    Parser ps(text);
    Json v = ps.parseValue(0);
    ps.ws();
    if (ps.p != text.size()) ps.fail("trailing data");
    return v;
}
std::string jsonEscape(const std::string &s) {
    std::string out; out.reserve(s.size() + 2); out.push_back('"');
    for (unsigned char c : s) {
        if (c == '"') out += "\\\""; else if (c == '\\') out += "\\\\"; else if (c == '\n') out += "\\n";
        else if (c == '\r') out += "\\r"; else if (c == '\t') out += "\\t";
        else if (c < 0x20 || c == 0x7f) { char b[8]; std::snprintf(b, sizeof(b), "\\u%04x", c); out += b; }
        else out.push_back((char)c);
    }
    out.push_back('"'); return out;
}
