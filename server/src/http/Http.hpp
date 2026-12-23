// 静态文件 HTTP 服务：MIME 白名单、目录穿越防护、/healthz 与 /api/status 回调
#pragma once
#include <string>
#include <functional>
#include "../core/Util.hpp"

struct HttpRequest { std::string method, rawPath; };
struct HttpResponse {
    bool ok = false;
    std::string data;          // 头 + 小文件；大文件使用 file
    FILE *file = nullptr;      // 调用方负责流式发送并在结束时 fclose
    uint64_t fileRemaining = 0;
    bool closeAfterWrite = true;
    std::string head;          // 文件响应的响应头
};
struct HttpHooks {
    std::string webRoot;
    std::function<std::string()> statusJson;   // /api/status
    std::function<std::string()> healthJson;   // /healthz
};
HttpResponse handleHttp(const HttpRequest &req, const HttpHooks &hooks);
