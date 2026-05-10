// ═══════════════════════════════════════════════════════════════
//  OSTP · GORILLAHANDS · sim_flux.js (sandbox)
//  Simula flujo completo sin servidor real
//  ═══════════════════════════════════════════════════════════════

const intents = [
    "sync flux resonance now",
    "query metrics report",
    "set threshold config",
    "unknown operation xyz"
];

const rules = [
    { pattern: /sync|flush|stream|resonan/i, hemi: 'A' },
    { pattern: /query|analiz|report|metric/i, hemi: 'B' },
    { pattern: /config|set|policy|threshold/i, hemi: 'C' }
];

function classify(intent) {
    for (const r of rules) if (r.pattern.test(intent)) return r.hemi;
    return 'B';
}

function computeAmalgama(fidelity, latencyMs, targetLatency = 120) {
    const latNorm = Math.max(0, 1 - (latencyMs / targetLatency));
    return (2 * fidelity * latNorm) / (fidelity + latNorm + 1e-9);
}

function simulate(intent) {
    const hemi = classify(intent);
    const latency = Math.round(60 + Math.random() * 100);
    const fidelity = hemi !== 'B' ? 0.85 + Math.random() * 0.15 : 0.7 + Math.random() * 0.3;
    const amalgama = computeAmalgama(fidelity, latency);
    const alert = latency > 120 || fidelity < 0.85 || amalgama < 0.9;
    console.log([
        intent.padEnd(35),
        "HEMI-" + hemi,
        "LAT=" + latency + "ms",
        "FID=" + fidelity.toFixed(2),
        "AMA=" + amalgama.toFixed(2),
        alert ? "⚠ ALERT" : "✓ OK"
    ].join("  "));
}

console.log("\\n[OSTP] sim_flux.js — sandbox de resonancia\\n");
intents.forEach(i => simulate(i));
console.log("\\n[GORILLAHANDS] LAB SANDBOX OK\\n");