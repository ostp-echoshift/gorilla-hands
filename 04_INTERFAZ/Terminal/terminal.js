// ═══════════════════════════════════════════════════════════════
//  OSTP · GORILLAHANDS · terminal.js
//  UI Terminal: event bus, router, flux stream, métricas
//  ═══════════════════════════════════════════════════════════════

'use strict';

// ── EVENT BUS (singleton) ─────────────────────────────────────
const OSTPBus = (() => {
    const listeners = new Map();
    return {
        on(event, fn) { if (!listeners.has(event)) listeners.set(event, []); listeners.get(event).push(fn); },
        off(event, fn) { const l = listeners.get(event); if (l) listeners.set(event, l.filter(f => f !== fn)); },
        emit(event, data) { (listeners.get(event) || []).forEach(fn => fn(data)); }
    };
})();

// ── INTENT ROUTER (misma lógica que C++) ──────────────────────
const IntentRouter = (() => {
    const rules = [
        { pattern: /sync|flush|stream|resonan/i, hemi: 'A', weight: 1.0 },
        { pattern: /query|analiz|report|metric/i, hemi: 'B', weight: 1.0 },
        { pattern: /config|set|policy|threshold/i, hemi: 'C', weight: 1.0 }
    ];
    return {
        classify(intent) {
            const scores = { A:0, B:0, C:0 };
            rules.forEach(r => { if (r.pattern.test(intent)) scores[r.hemi] += r.weight; });
            const total = Object.values(scores).reduce((a,b)=>a+b,0);
            const best = Object.entries(scores).sort((a,b)=>b[1]-a[1])[0];
            return { hemi: best[0], fidelity: total > 0 ? best[1]/total : 0.33 };
        }
    };
})();

// ── MÉTRICAS DE SINCRONÍA ─────────────────────────────────────
const SyncMetrics = {
    computeAmalgama(fidelity, latencyMs, targetLatency = 120) {
        const latNorm = Math.max(0, 1 - (latencyMs / targetLatency));
        return (2 * fidelity * latNorm) / (fidelity + latNorm + 1e-9);
    },
    getStatus(amalgama) {
        if (amalgama >= 0.9) return 'ok';
        if (amalgama >= 0.7) return 'warn';
        return 'err';
    }
};

// ── FLUX STREAM (SSE) ─────────────────────────────────────────
const FluxStream = (() => {
    let es = null;
    return {
        connect(url = '/api/flux/stream') {
            if (es) es.close();
            es = new EventSource(url);
            es.onmessage = e => OSTPBus.emit('token:received', { payload: e.data, ts: Date.now() });
            es.onerror = () => OSTPBus.emit('flux:error', { ts: Date.now() });
            OSTPBus.emit('flux:connected', { url });
        },
        disconnect() { if (es) { es.close(); es = null; } }
    };
})();

// ── TERMINAL RENDERER (con animación flush) ───────────────────
const TerminalRenderer = (() => {
    let container = null;
    let inputEl = null;
    let statusEl = null;

    function appendToken(text, cls = 'tok-stream') {
        if (!container) container = document.querySelector('.ostp-terminal');
        if (!container) return;
        const span = document.createElement('span');
        span.className = ${cls} flush;
        span.textContent = text;
        container.appendChild(span);
        container.scrollTop = container.scrollHeight;
        setTimeout(() => span.classList.remove('flush'), 100);
        // caret flash
        if (inputEl) {
            inputEl.style.caretColor = '#fff';
            setTimeout(() => { if (inputEl) inputEl.style.caretColor = 'var(--accent-cyan)'; }, 80);
        }
    }

    function updateStatus({ latency, fidelity, amalgama, hemi }) {
        if (!statusEl) statusEl = document.querySelector('.ostp-statusbar');
        if (!statusEl) return;
        const level = SyncMetrics.getStatus(amalgama);
        statusEl.innerHTML = 
            <span class="metric ">● SYNC</span>
            <span class="metric">LAT ms</span>
            <span class="metric">FID %</span>
            <span class="metric">AMA %</span>
            <span class="metric hemi-">HEMI-</span>
        ;
    }

    return {
        init(terminalId, inputId, statusId) {
            container = document.getElementById(terminalId);
            inputEl = document.getElementById(inputId);
            statusEl = document.getElementById(statusId);
            OSTPBus.on('token:received', d => appendToken(d.payload));
            OSTPBus.on('flux:error', () => appendToken('⚠ resonance lost — re-sync\n', 'tok-alert'));
            OSTPBus.on('sync:metrics', d => updateStatus(d));
            OSTPBus.on('intent:classified', d => {
                appendToken(\\n[HEMI-] fidelity=% › , 'tok-prompt');
            });
        },
        append: appendToken
    };
})();

// ── VIEW ROUTER (transición metálica) ─────────────────────────
const ViewRouter = (() => {
    const views = {};
    let current = null;
    function sweep() {
        return new Promise(res => {
            const el = document.createElement('div');
            el.className = 'metal-sweep';
            document.body.appendChild(el);
            setTimeout(() => { el.remove(); res(); }, 350);
        });
    }
    return {
        register(name, mountFn) { views[name] = mountFn; },
        async navigate(name) {
            if (name === current) return;
            await sweep();
            if (views[name]) views[name]();
            current = name;
            OSTPBus.emit('view:changed', { view: name });
        }
    };
})();

// ── PARTICLE SYSTEM (polvo de datos) ─────────────────────────
const ParticleSystem = (() => {
    let canvas, ctx, particles = [], animId;
    function init(containerId = 'ostp-particles') {
        let container = document.getElementById(containerId);
        if (!container) {
            container = document.createElement('div');
            container.id = containerId;
            container.style.position = 'fixed';
            container.style.top = '0';
            container.style.left = '0';
            container.style.width = '100%';
            container.style.height = '100%';
            container.style.pointerEvents = 'none';
            container.style.zIndex = '0';
            document.body.appendChild(container);
        }
        canvas = document.createElement('canvas');
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.display = 'block';
        container.appendChild(canvas);
        ctx = canvas.getContext('2d');
        window.addEventListener('resize', resize);
        resize();
        start();
    }
    function resize() {
        if (!canvas) return;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initParticles();
    }
    function initParticles() {
        particles = [];
        const count = Math.min(80, Math.floor(window.innerWidth * window.innerHeight / 15000));
        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                r: Math.random() * 2 + 1,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.2 + 0.1,
                alpha: Math.random() * 0.3 + 0.1,
                color: Math.random() > 0.7 ? '#B8FF00' : '#00e5ff'
            });
        }
    }
    function draw() {
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let p of particles) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.alpha;
            ctx.fill();
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0) p.x = canvas.width;
            if (p.x > canvas.width) p.x = 0;
            if (p.y < 0) p.y = canvas.height;
            if (p.y > canvas.height) p.y = 0;
        }
        animId = requestAnimationFrame(draw);
    }
    function start() { if (animId) cancelAnimationFrame(animId); draw(); }
    function stop() { if (animId) cancelAnimationFrame(animId); animId = null; }
    return { init, stop };
})();

// ── HANDLE INTENT (con métricas) ──────────────────────────────
function handleIntent(intent) {
    if (!intent.trim()) return;
    const t0 = performance.now();
    const { hemi, fidelity } = IntentRouter.classify(intent);
    const latency = Math.round(performance.now() - t0 + Math.random() * 30);
    const amalgama = SyncMetrics.computeAmalgama(fidelity, latency);
    OSTPBus.emit('intent:classified', { intent, hemi, fidelity });
    OSTPBus.emit('sync:metrics', { latency, fidelity, amalgama, hemi });
}

// ── BOOTSTRAP (auto-ejecución cuando DOM listo) ───────────────
document.addEventListener('DOMContentLoaded', () => {
    TerminalRenderer.init('ostp-terminal', 'ostp-input', 'ostp-statusbar');
    ParticleSystem.init();

    const emblem = document.getElementById('gorilla-emblem');
    if (emblem) {
        emblem.addEventListener('dblclick', () => {
            document.body.style.boxShadow = '0 0 80px rgba(184,255,0,0.5)';
            setTimeout(() => document.body.style.boxShadow = '', 600);
            OSTPBus.emit('emblem:activated', { ts: Date.now() });
        });
    }

    const input = document.getElementById('ostp-input');
    if (input) {
        input.addEventListener('keydown', e => { if (e.key === 'Enter') handleIntent(input.value); input.value = ''; });
    }

    // Conectar flux stream si existe el endpoint
    FluxStream.connect();

    OSTPBus.emit('ostp:ready', { ts: Date.now() });
    console.log('[GORILLAHANDS] TERMINAL_UI OK — ostp-core integrado');
});