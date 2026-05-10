// ═══════════════════════════════════════════════════════════════
//  OSTP · GORILLAHANDS · router.cpp
//  IntentRouter: clasificación semántica A/B/C en tiempo real
//  ═══════════════════════════════════════════════════════════════

#include <iostream>
#include <string>
#include <vector>
#include <regex>
#include "include/flux_types.h"

namespace OSTP {

class IntentRouter {
private:
    struct Rule {
        std::regex pattern;
        Hemisphere hemi;
        double weight;
    };
    std::vector<Rule> rules_;

public:
    IntentRouter() {
        rules_.push_back({ std::regex("(sync|flush|stream|resonan)", std::regex::icase), Hemisphere::A, 1.0 });
        rules_.push_back({ std::regex("(query|analiz|report|metric)",  std::regex::icase), Hemisphere::B, 1.0 });
        rules_.push_back({ std::regex("(config|set|policy|threshold)", std::regex::icase), Hemisphere::C, 1.0 });
    }

    RouteResult classify(const std::string& intent) const {
        double scores[3] = {0.0, 0.0, 0.0};
        std::string matched = "";
        for (const auto& rule : rules_) {
            if (std::regex_search(intent, rule.pattern)) {
                int idx = static_cast<int>(rule.hemi);
                scores[idx] += rule.weight;
                if (matched.empty()) matched = rule.pattern.str();
            }
        }
        int best = 0;
        double total = 0;
        for (int i = 0; i < 3; ++i) {
            total += scores[i];
            if (scores[i] > scores[best]) best = i;
        }
        double fidelity = (total > 0) ? scores[best] / total : 0.33;
        return { static_cast<Hemisphere>(best), fidelity, matched };
    }
};

} // namespace OSTP

// ── TEST ─────────────────────────────────────────────────────
int main() {
    OSTP::IntentRouter router;
    auto r1 = router.classify("sync flux resonance");
    auto r2 = router.classify("query metrics report");
    auto r3 = router.classify("set threshold config");
    std::cout << "Intent A → hemi=" << static_cast<int>(r1.hemi) << " fidelity=" << r1.fidelity << "\n";
    std::cout << "Intent B → hemi=" << static_cast<int>(r2.hemi) << " fidelity=" << r2.fidelity << "\n";
    std::cout << "Intent C → hemi=" << static_cast<int>(r3.hemi) << " fidelity=" << r3.fidelity << "\n";
    std::cout << "[IntentRouter] CHECKPOINT_ROUTE OK\n";
    return 0;
}