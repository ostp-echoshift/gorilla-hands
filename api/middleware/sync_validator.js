// ═══════════════════════════════════════════════════════════════
//  OSTP · GORILLAHANDS · sync_validator.js (middleware)
//  Valida fidelidad de la intención antes de pasar al router
// ═══════════════════════════════════════════════════════════════

const POLICY = require('../../config/thresholds/sync.policy.json');

module.exports = function syncValidator(req, res, next) {
    const fidelity = parseFloat(req.headers['x-ostp-fidelity'] || '1.0');
    const intent = req.body?.intent || req.query?.intent || '';
    
    if (fidelity < POLICY.fidelity_min) {
        return res.status(422).json({
            error: 'fidelity_below_threshold',
            fidelity_received: fidelity,
            fidelity_min: POLICY.fidelity_min,
            hint: 'Re-sincroniza tu intención y reintenta'
        });
    }
    req.ostp = { fidelity, intent, timestamp: Date.now() };
    next();
};