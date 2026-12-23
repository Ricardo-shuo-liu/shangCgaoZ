// 轻量 JSON 解析/序列化（递归下降，无第三方依赖）
#pragma once
#include <string>
#include <vector>
#include <map>
#include <stdexcept>

struct Json {
    enum Type { Null, Bool, Num, Str, Arr, Obj } type = Null;
    bool b = false;
    double num = 0;
    std::string str;
    std::vector<Json> arr;
    std::map<std::string, Json> obj;

    bool isNull() const { return type == Null; }
    bool isObj() const { return type == Obj; }
    bool isArr() const { return type == Arr; }
    bool isNum() const { return type == Num; }
    const Json *get(const std::string &k) const {
        if (type != Obj) return nullptr;
        auto it = obj.find(k);
        return it == obj.end() ? nullptr : &it->second;
    }
    std::string getStr(const std::string &k, const std::string &def = "") const {
        const Json *v = get(k);
        return (v && v->type == Str) ? v->str : def;
    }
    double getNum(const std::string &k, double def = 0) const {
        const Json *v = get(k);
        return (v && v->type == Num) ? v->num : def;
    }
    int getInt(const std::string &k, int def = 0) const {
        const Json *v = get(k);
        if (!v) return def;
        if (v->type == Num) return (int)v->num;
        if (v->type == Str) { try { return std::stoi(v->str); } catch (...) { return def; } }
        return def;
    }
    bool getBool(const std::string &k, bool def = false) const {
        const Json *v = get(k);
        return (v && v->type == Bool) ? v->b : def;
    }
};

struct JsonError : std::runtime_error {
    explicit JsonError(const std::string &m) : std::runtime_error(m) {}
};
Json parseJson(const std::string &text);
std::string jsonEscape(const std::string &s); // 返回带引号的转义字符串
