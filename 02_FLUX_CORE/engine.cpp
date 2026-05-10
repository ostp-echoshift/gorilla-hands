// ═══════════════════════════════════════════════════════════════
//  OSTP · GORILLAHANDS · engine.cpp
//  FluxEngine: buffer circular, flush periódico, handler SSE
//  ═══════════════════════════════════════════════════════════════

#include <iostream>
#include <queue>
#include <mutex>
#include <thread>
#include <chrono>
#include <functional>
#include <atomic>
#include "include/flux_types.h"

namespace OSTP {

// ── BUFFER CIRCULAR THREAD-SAFE ───────────────────────────────
template<typename T, size_t Capacity>
class CircularBuffer {
private:
    T data_[Capacity];
    size_t head_ = 0, tail_ = 0, size_ = 0;
    mutable std::mutex mtx_;

public:
    bool push(const T& item) {
        std::lock_guard<std::mutex> lock(mtx_);
        if (size_ == Capacity) return false;
        data_[tail_] = item;
        tail_ = (tail_ + 1) % Capacity;
        ++size_;
        return true;
    }

    bool pop(T& out) {
        std::lock_guard<std::mutex> lock(mtx_);
        if (size_ == 0) return false;
        out = data_[head_];
        head_ = (head_ + 1) % Capacity;
        --size_;
        return true;
    }

    size_t size() const {
        std::lock_guard<std::mutex> lock(mtx_);
        return size_;
    }
};

// ── FLUX ENGINE ───────────────────────────────────────────────
class FluxEngine {
private:
    CircularBuffer<FluxToken, 1024> buffer_;
    std::function<void(const FluxToken&)> sse_handler_;
    std::atomic<bool> running_{false};
    std::thread worker_;

public:
    void set_sse_handler(std::function<void(const FluxToken&)> handler) {
        sse_handler_ = handler;
    }

    void push_intent(const std::string& intent, Hemisphere hemi) {
        static uint32_t seq = 0;
        FluxToken tok{ intent, hemi, std::chrono::steady_clock::now(), ++seq };
        buffer_.push(tok);
    }

    void flush() {
        FluxToken tok;
        while (buffer_.pop(tok)) {
            if (sse_handler_) sse_handler_(tok);
        }
    }

    void run() {
        running_ = true;
        worker_ = std::thread([this]() {
            while (running_) {
                flush();
                std::this_thread::sleep_for(std::chrono::milliseconds(8)); // 125 Hz resonance
            }
        });
    }

    void stop() {
        running_ = false;
        if (worker_.joinable()) worker_.join();
    }

    size_t buffer_size() const { return buffer_.size(); }
};

} // namespace OSTP

// ── EJEMPLO DE USO (standalone) ──────────────────────────────
#ifdef STANDALONE_TEST
int main() {
    OSTP::FluxEngine engine;
    engine.set_sse_handler([](const OSTP::FluxToken& tok) {
        std::cout << "data: " << tok.payload 
                  << " [hemi=" << static_cast<int>(tok.hemisphere) << "]\n\n";
    });
    engine.push_intent("OSTP sync initiated", OSTP::Hemisphere::A);
    engine.push_intent("query metrics report", OSTP::Hemisphere::B);
    engine.flush();
    std::cout << "[FluxEngine] CHECKPOINT_FLUX OK\n";
    return 0;
}
#endif