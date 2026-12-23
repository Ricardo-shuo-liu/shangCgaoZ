# 商城高中 · 圆梦楼 联机后端（C++17）
# Linux / macOS: make          -> campus_server
# Windows MinGW/TDM-GCC: make  -> campus_server.exe
CXX ?= g++
OS_NAME := $(OS)
ifeq ($(OS),Windows_NT)
  TARGET := campus_server.exe
  LIBS := -lws2_32 -lm
  CXXFLAGS := -O2 -std=c++17 -Wall -Wextra -D_WIN32_WINNT=0x0601
else
  UNAME_S := $(shell uname -s 2>/dev/null)
  ifneq (,$(findstring MINGW,$(UNAME_S)))
    TARGET := campus_server.exe
    LIBS := -lws2_32 -lm
    CXXFLAGS := -O2 -std=c++17 -Wall -Wextra -D_WIN32_WINNT=0x0601
  else
    TARGET := campus_server
    LIBS := -lm -lpthread
    CXXFLAGS := -O2 -std=c++17 -Wall -Wextra
  endif
endif
SRC := $(wildcard src/*.cpp src/*/*.cpp)
HDR := $(wildcard src/*/*.hpp)

all: $(TARGET)

$(TARGET): $(SRC) $(HDR)
	$(CXX) $(CXXFLAGS) -Isrc -o $(TARGET) $(SRC) $(LIBS)

clean:
	rm -f campus_server campus_server.exe

.PHONY: all clean
