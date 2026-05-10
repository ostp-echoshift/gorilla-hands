// ═══════════════════════════════════════════════════════════════
//  OSTP · GORILLAHANDS · flux_types.h
//  Tipos compartidos entre FluxEngine, Router y SyncOP
//  ═══════════════════════════════════════════════════════════════
#pragma once

#include <string>
#include <chrono>
#include <cstdint>

namespace OSTP {

enum class Hemisphere : uint8_t {
    A = 0,   // FluxSync
    B = 1,   // QueryAnalysis
    C = 2    // ConfigSystem
};

struct FluxToken {
    std::string payload;                              // contenido del token
    Hemisphere hemisphere;                            // hemisferio asignado
    std::chrono::steady_clock::time_point timestamp;  // momento de creación
    uint32_t sequence_id;                             // id secuencial
};

struct SyncMetrics {
    double resonance_latency_ms = 0.0;   // latencia de resonancia (ms)
    double fidelity = 0.0;               // fidelidad de la intención (0..1)
    double amalgama_coef = 0.0;          // coeficiente de amalgama (0..1)
    bool alert = false;                  // alerta activa?
};

struct RouteResult {
    Hemisphere hemi;
    double fidelity;
    std::string matched_pattern;
};

} // namespace OSTP