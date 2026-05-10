# ═══════════════════════════════════════════════════════════════
#  OSTP · GORILLAHANDS · alerts.py
#  SyncAlerts: detección de deriva, corte suave, logging
#  ═══════════════════════════════════════════════════════════════

import time
import json
from enum import Enum
from pathlib import Path
from typing import Optional, Dict

LOG_PATH = Path(__file__).parent.parent / "logs" / "sync" / "alerts.jsonl"

class AlertLevel(str, Enum):
    SOFT = "SOFT"
    HARD = "HARD"

class SyncAlerts:
    def __init__(self, cut_rate_target: float = 0.02):
        self.cut_rate_target = cut_rate_target
        self.total_ops = 0
        self.soft_cuts = 0
        self.hard_cuts = 0
        LOG_PATH.parent.mkdir(parents=True, exist_ok=True)

    def evaluate(self, amalgama_coef: float, latency_ms: float, policy: Dict) -> Optional[AlertLevel]:
        self.total_ops += 1
        level = None

        target_latency = policy.get("resonance_latency_ms", 120)
        target_amalgama = policy.get("amalgama_target", 0.9)

        if latency_ms > target_latency * 1.5 or amalgama_coef < 0.6:
            level = AlertLevel.HARD
            self.hard_cuts += 1
        elif latency_ms > target_latency or amalgama_coef < target_amalgama:
            level = AlertLevel.SOFT
            self.soft_cuts += 1

        if level:
            self._log(level, amalgama_coef, latency_ms)
        return level

    def _log(self, level: AlertLevel, amalgama: float, latency: float):
        entry = {
            "ts": time.time(),
            "level": level.value,
            "amalgama": amalgama,
            "latency": latency
        }
        with open(LOG_PATH, "a", encoding="utf-8") as f:
            f.write(json.dumps(entry) + "\n")
        print(f"  [{level.value}] amalgama={amalgama:.3f} latency={latency:.1f}ms → logged")

    def cut_rate(self) -> float:
        if self.total_ops == 0:
            return 0.0
        return round((self.soft_cuts + self.hard_cuts) / self.total_ops, 4)

    def status(self) -> Dict:
        return {
            "total_ops": self.total_ops,
            "soft_cuts": self.soft_cuts,
            "hard_cuts": self.hard_cuts,
            "cut_rate": self.cut_rate(),
            "within_target": self.cut_rate() <= self.cut_rate_target
        }

if __name__ == "__main__":
    policy = {"resonance_latency_ms": 120, "amalgama_target": 0.9}
    sa = SyncAlerts()
    sa.evaluate(0.95, 80.0, policy)   # OK
    sa.evaluate(0.82, 125.0, policy)  # SOFT
    sa.evaluate(0.55, 200.0, policy)  # HARD
    print(json.dumps(sa.status(), indent=2))
    print("[SyncAlerts] CHECKPOINT_SYNC OK")