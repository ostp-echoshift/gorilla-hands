# ═══════════════════════════════════════════════════════════════
#  OSTP · GORILLAHANDS · metrics.py
#  SyncMetrics: latencia, fidelidad, coeficiente de amalgama
#  ═══════════════════════════════════════════════════════════════

import time
import json
import statistics
from dataclasses import dataclass, asdict
from pathlib import Path
from typing import Dict, List, Optional

POLICY_PATH = Path(__file__).parent.parent / "config" / "thresholds" / "sync.policy.json"

@dataclass
class SyncSnapshot:
    timestamp: float
    intention: str
    hemisphere: str
    latency_ms: float
    fidelity: float
    amalgama_coef: float
    alert: bool = False

class SyncMetrics:
    def __init__(self, policy_path: Optional[Path] = None):
        self.policy_path = policy_path or POLICY_PATH
        self.policy = self._load_policy()
        self.history: List[SyncSnapshot] = []

    def _load_policy(self) -> Dict:
        try:
            with open(self.policy_path, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception:
            return {"resonance_latency_ms": 120, "fidelity_min": 0.85, "amalgama_target": 0.9}

    @staticmethod
    def compute_amalgama(fidelity: float, latency_ms: float, target_latency: float = 120) -> float:
        latency_norm = max(0.0, 1.0 - (latency_ms / target_latency))
        if fidelity + latency_norm == 0:
            return 0.0
        return (2 * fidelity * latency_norm) / (fidelity + latency_norm)

    def record(self, intention: str, hemisphere: str, latency_ms: float, fidelity: float) -> SyncSnapshot:
        target = self.policy.get("resonance_latency_ms", 120)
        amalgama = self.compute_amalgama(fidelity, latency_ms, target)
        
        alert = (latency_ms > self.policy.get("resonance_latency_ms", 120) or
                 fidelity < self.policy.get("fidelity_min", 0.85) or
                 amalgama < self.policy.get("amalgama_target", 0.9))
        
        snap = SyncSnapshot(
            timestamp=time.time(),
            intention=intention,
            hemisphere=hemisphere,
            latency_ms=round(latency_ms, 2),
            fidelity=round(fidelity, 4),
            amalgama_coef=round(amalgama, 4),
            alert=alert
        )
        self.history.append(snap)
        if alert:
            print(f"  [ALERTA] Deriva: amalgama={amalgama:.3f} lat={latency_ms:.1f}ms")
        return snap

    def summary(self) -> Dict:
        if not self.history:
            return {}
        return {
            "total_records": len(self.history),
            "avg_latency_ms": round(statistics.mean(s.latency_ms for s in self.history), 2),
            "avg_fidelity": round(statistics.mean(s.fidelity for s in self.history), 4),
            "avg_amalgama": round(statistics.mean(s.amalgama_coef for s in self.history), 4),
            "alert_rate": round(sum(1 for s in self.history if s.alert) / len(self.history), 4),
        }

if __name__ == "__main__":
    sm = SyncMetrics()
    sm.record("sync flux", "A", 85.0, 0.92)
    sm.record("query metrics", "B", 110.0, 0.88)
    sm.record("set threshold", "C", 130.0, 0.80)
    print(json.dumps(sm.summary(), indent=2))
    print("[SyncMetrics] CHECKPOINT_SYNC OK")