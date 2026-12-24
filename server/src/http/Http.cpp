#include "Http.hpp"
#include <cstring>
#include <cstdio>
#include <cctype>
#include <vector>
#include <string>
#include <algorithm>
#ifdef _WIN32
#include <windows.h>
#else
#include <dirent.h>
#endif

namespace {
// 列出 webRoot/assets/roles 下已放入的 GLB，供前端按需加载（避免空插槽 404 噪声）
std::string rolesManifest(const std::string &webRoot) {
    std::string dir = webRoot;
    if (!dir.empty() && dir.back() != '/' && dir.back() != '\\') dir.push_back('/');
    dir += "assets/roles";
    std::vector<std::string> files;
#ifdef _WIN32
    WIN32_FIND_DATAA fd;
    std::string pattern = dir + "\\*.glb";
    HANDLE h = FindFirstFileA(pattern.c_str(), &fd);
    if (h != INVALID_HANDLE_VALUE) {
        do {
            if (!(fd.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY)) files.push_back(fd.cFileName);
        } while (FindNextFileA(h, &fd));
        FindClose(h);
    }
#else
    if (DIR *d = opendir(dir.c_str())) {
        while (dirent *e = readdir(d)) {
            std::string n = e->d_name;
            if (n.size() > 4 && n.substr(n.size() - 4) == ".glb") files.push_back(n);
        }
        closedir(d);
    }
#endif
    std::sort(files.begin(), files.end());
    std::string out = "{\"files\":[";
    for (size_t i = 0; i < files.size(); i++) {
        if (i) out += ",";
        out += "\"";
        for (char c : files[i]) { if (c == '"' || c == '\\') out += '\\'; out += c; }
        out += "\"";
    }
    out += "]}";
    return out;
}
} // namespace

namespace {
void urlDecode(const std::string &src, std::string &dst) {
    dst.clear();
    for (size_t i = 0; i < src.size(); i++) {
        if (src[i] == '%' && i + 2 < src.size()) {
            auto hex = [](char c) -> int { if (c >= '0' && c <= '9') return c - '0'; if (c >= 'a' && c <= 'f') return c - 'a' + 10; if (c >= 'A' && c <= 'F') return c - 'A' + 10; return -1; };
            int a = hex(src[i+1]), b = hex(src[i+2]);
            if (a >= 0 && b >= 0) { dst.push_back((char)((a << 4) | b)); i += 2; continue; }
        }
        dst.push_back(src[i]);
    }
}
const char *mimeFor(const std::string &path) {
    auto dot = path.rfind('.');
    if (dot == std::string::npos) return nullptr;
    std::string e = path.substr(dot);
    for (auto &c : e) c = (char)std::tolower((unsigned char)c);
    if (e == ".html" || e == ".htm") return "text/html; charset=utf-8";
    if (e == ".js" || e == ".mjs") return "application/javascript; charset=utf-8";
    if (e == ".css") return "text/css; charset=utf-8";
    if (e == ".png") return "image/png";
    if (e == ".jpg" || e == ".jpeg") return "image/jpeg";
    if (e == ".webp") return "image/webp";
    if (e == ".gif") return "image/gif";
    if (e == ".svg") return "image/svg+xml";
    if (e == ".ico") return "image/x-icon";
    if (e == ".webmanifest" || e == ".json") return "application/json; charset=utf-8";
    if (e == ".txt") return "text/plain; charset=utf-8";
    if (e == ".wasm") return "application/wasm";
    if (e == ".mp3") return "audio/mpeg";
    if (e == ".wav") return "audio/wav";
    if (e == ".ogg") return "audio/ogg";
    if (e == ".glb") return "model/gltf-binary";
    if (e == ".gltf") return "model/gltf+json";
    return nullptr;
}
HttpResponse simpleText(int code, const char *reason, const char *ctype, const std::string &body, bool headOnly = false) {
    HttpResponse r;
    char hdr[512];
    std::snprintf(hdr, sizeof(hdr), "HTTP/1.1 %d %s\r\nContent-Type: %s\r\nContent-Length: %zu\r\nConnection: close\r\nCache-Control: no-store\r\nAccess-Control-Allow-Origin: *\r\nX-Content-Type-Options: nosniff\r\n\r\n", code, reason, ctype, body.size());
    r.data = hdr;
    if (!headOnly) r.data += body;
    r.ok = true; r.closeAfterWrite = true; r.file = nullptr;
    return r;
}
HttpResponse errorPage(int code, const char *reason, const std::string &extra) {
    std::string body = "<!doctype html><meta charset=\"utf-8\"><title>" + std::to_string(code) + "</title><h3>" + std::to_string(code) + " " + reason + "</h3><p>" + extra + "</p>";
    return simpleText(code, reason, "text/html; charset=utf-8", body);
}
} // namespace

HttpResponse handleHttp(const HttpRequest &req, const HttpHooks &hooks) {
    bool isGet = req.method == "GET", isHead = req.method == "HEAD";
    if (!isGet && !isHead) return errorPage(405, "Method Not Allowed", "只支持 GET / HEAD");
    std::string raw = req.rawPath, tmp;
    auto q = raw.find('?'); if (q != std::string::npos) raw.resize(q);
    urlDecode(raw, tmp);
    if (tmp.size() > 1000) return errorPage(414, "URI Too Long", "路径过长");
    if (tmp == "/healthz") return simpleText(200, "OK", "application/json; charset=utf-8", hooks.healthJson ? hooks.healthJson() : "{\"ok\":true}", isHead);
    if (tmp == "/api/status") return simpleText(200, "OK", "application/json; charset=utf-8", hooks.statusJson ? hooks.statusJson() : "{}", isHead);
    if (tmp == "/api/roles") return simpleText(200, "OK", "application/json; charset=utf-8", rolesManifest(hooks.webRoot), isHead);
    if (tmp.empty() || tmp == "/") tmp = "/index.html";
    if (tmp.find("..") != std::string::npos || tmp.find('\\') != std::string::npos || tmp.find('\0') != std::string::npos)
        return errorPage(400, "Bad Request", "非法路径");
    const char *blocked[] = {"/server", "/src", "/shared", "/deploy", "/tools", "/tests", "/.git", "/docs", nullptr};
    for (int i = 0; blocked[i]; i++) {
        size_t n = std::strlen(blocked[i]);
        if (tmp.compare(0, n, blocked[i]) == 0) return errorPage(403, "Forbidden", "该路径不对外提供");
    }
    const char *mime = mimeFor(tmp);
    if (!mime) return errorPage(403, "Forbidden", "不支持的文件类型");
    std::string full = hooks.webRoot;
    if (!full.empty() && full.back() != '/' && full.back() != '\\') full.push_back('/');
    full += tmp.substr(1);
    FILE *f = std::fopen(full.c_str(), "rb");
    if (!f) return errorPage(404, "Not Found", "页面或资源不存在");
    uint64_t size = 0;
#ifdef _WIN32
    _fseeki64(f, 0, SEEK_END); size = (uint64_t)_ftelli64(f); _fseeki64(f, 0, SEEK_SET);
#else
    fseeko(f, 0, SEEK_END); size = (uint64_t)ftello(f); fseeko(f, 0, SEEK_SET);
#endif
    HttpResponse r; r.ok = true; r.closeAfterWrite = true;
    // 代码与页面每次都向服务端校验，避免更新后浏览器继续跑旧 JS 造成“改了不生效”
    const bool codeFile = std::strcmp(mime, "text/html; charset=utf-8") == 0 ||
                          std::strcmp(mime, "application/javascript; charset=utf-8") == 0 ||
                          std::strcmp(mime, "text/css; charset=utf-8") == 0;
    const char *cache = codeFile ? "no-cache" : "public, max-age=300";
    char hdr[1024];
    std::snprintf(hdr, sizeof(hdr), "HTTP/1.1 200 OK\r\nContent-Type: %s\r\nContent-Length: %llu\r\nConnection: close\r\nCache-Control: %s\r\nX-Content-Type-Options: nosniff\r\n\r\n", mime, (unsigned long long)size, cache);
    r.head = hdr;
    if (isHead || size == 0) { std::fclose(f); r.data = hdr; r.closeAfterWrite = true; }
    else { r.file = f; r.fileRemaining = size; }
    return r;
}
