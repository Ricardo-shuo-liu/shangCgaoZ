# ---------- 基础镜像源：默认 Docker Hub；国内网络可改用镜像源，例如：
#   docker build --build-arg REGISTRY=docker.m.daocloud.io/library -t shanggao-campus .
ARG REGISTRY=docker.io/library

# ---------- 构建阶段：编译 C++17 单线程后端 ----------
FROM ${REGISTRY}/gcc:13-bookworm AS builder
WORKDIR /build
COPY server/src ./server/src
RUN g++ -O2 -std=c++17 -Wall -Wextra -pthread -Iserver/src -o /build/campus_server \
      server/src/main.cpp \
      server/src/json/Json.cpp \
      server/src/http/Http.cpp \
      server/src/game/Config.cpp \
      server/src/game/GameServer.cpp \
      server/src/game/Destruction.cpp \
      server/src/game/Chat.cpp \
      server/src/game/Battle.cpp \
      server/src/game/WorldEntities.cpp \
      -lm

# ---------- 运行阶段：只包含二进制、前端静态文件与共享配置 ----------
FROM ${REGISTRY}/debian:bookworm-slim
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl \
 && rm -rf /var/lib/apt/lists/* \
 && useradd --system --uid 10001 --user-group --home-dir /nonexistent --shell /usr/sbin/nologin campus
WORKDIR /app
COPY --from=builder /build/campus_server /app/server/campus_server
COPY client /app/client
COPY shared /app/shared
ENV TZ=Asia/Shanghai
EXPOSE 8080
USER campus
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -fsS http://127.0.0.1:8080/healthz || exit 1
# 修改 shared/battle.json 后重启容器即可生效（修复秒数、战区、目标击杀数等）
CMD ["/app/server/campus_server", "--port", "8080", "--web", "/app/client", "--shared", "/app/shared"]
