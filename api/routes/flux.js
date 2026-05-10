// ═══════════════════════════════════════════════════════════════
//  OSTP · GORILLAHANDS · flux.js (API Route)
//  SSE endpoint para streaming de tokens
// ═══════════════════════════════════════════════════════════════

const express = require('express');
const router = express.Router();

router.get('/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-OSTP-Hemi', req.query.hemi || 'A');
    res.flushHeaders();

    const heartbeat = setInterval(() => res.write('data: __ping__\n\n'), 15000);
    let counter = 0;
    const tokenInterval = setInterval(() => {
        if (counter >= 10) { clearInterval(tokenInterval); res.write('data: [FLUX] Stream completed\n\n'); return; }
        res.write(`data: [FLUX] Token ${++counter} · flujo activo\n\n`);
    }, 800);
    req.on('close', () => { clearInterval(heartbeat); clearInterval(tokenInterval); res.end(); });
});

router.post('/intent', (req, res) => {
    const { intent } = req.body;
    if (!intent || typeof intent !== 'string') return res.status(400).json({ error: 'intent required (string)' });
    res.json({ status: 'queued', intent, ts: Date.now() });
});

module.exports = router;