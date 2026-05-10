// ═══════════════════════════════════════════════════════════════
//  OSTP · GORILLAHANDS · Core Engine v2.0 [CORREGIDO]
//  Event Bus, Intent Router, Flux Stream, Metrics, Particles
//  Estado: CHECKPOINT_CORE_OK · Ready for integration
// ═══════════════════════════════════════════════════════════════

'use strict';

// ── EVENT BUS ─────────────────────────────────────────────────
window.OSTPBus = (() => {
    const listeners = new Map();
    return {
        on(event, fn) { 
            if (!listeners.has(event)) listeners.set(event, []); 
            listeners.get(event).push(fn); 
        },
        off(event, fn) { 
            listeners.set(event, (listeners.get(event) || []).filter(f => f !== fn)); 
        },
        emit(event, data) { 
            (listeners.get(event) || []).forEach(fn => fn(data)); 
        }
    };
})();

// ── INTENT ROUTER (clasificación hemisferios A/B/C) ──────────
window.IntentRouter = (() => {
    const rules = [
        { pattern: /sync|flush|stream|resonan/i, hemi: 'A', weight: 1.0 },
        { pattern: /query|analiz|report|metric/i, hemi: 'B', weight: 1.0 },
        { pattern: /config|set|policy|threshold/i, hemi: 'C', weight: 1.0 }
    ];
    return {
        classify(intent) {
            const scores = { A:0, B:0, C:0 };
            rules.forEach(r => { 
                if (r.pattern.test(intent)) scores[r.hemi] += r.weight; 
            });
            const total = Object.values(scores).reduce((a,b) => a+b, 0);
            const best = Object.entries(scores).sort((a,b) => b[1]-a[1])[0];
            return { 
                hemi: best[0], 
                fidelity: total > 0 ? best[1]/total : 0.33 
            };
        }
    };
})();

// ── FLUX STREAM (SSE client) ─────────────────────────────────
window.FluxStream = (() => {
    let es = null;
    return {
        connect(url = '/api/flux/stream') {
            if (es) es.close();
            es = new EventSource(url);
            es.onmessage = e => OSTPBus.emit('token:received', { payload: e.data, ts: Date.now() });
            es.onerror = () => OSTPBus.emit('flux:error', { ts: Date.now() });
            OSTPBus.emit('flux:connected', { url });
        },
        disconnect() { 
            if (es) { es.close(); es = null; } 
        }
    };
})();

// ── MÉTRICAS DE SINCRONÍA (amalgama, latencia, fidelidad) ────
window.SyncMetrics = {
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

// ── TERMINAL RENDERER (si existe elemento .ostp-terminal) ─────
window.TerminalRenderer = (() => {
    let container = null;
    
    function append(text, cls = 'tok-stream') {
        if (!container) container = document.querySelector('.ostp-terminal');
        if (!container) return;
        
        const span = document.createElement('span');
        span.className = cls + ' flush';
        span.textContent = text;
        container.appendChild(span);
        container.scrollTop = container.scrollHeight;
        
        // Remover clase de animación después del flush
        setTimeout(() => span.classList.remove('flush'), 100);
    }
    
    return { 
        append, 
        setContainer: (el) => { container = el; },
        clear: () => { if (container) container.innerHTML = ''; }
    };
})();

// ── PARTICLE SYSTEM (fondo de partículas OSTP) ───────────────
window.ParticleSystem = (() => {
    let canvas, ctx, particles = [], animationId;
    
    function init(containerId = 'ostp-particles') {
        let container = document.getElementById(containerId);
        if (!container) {
            container = document.createElement('div');
            container.id = containerId;
            Object.assign(container.style, {
                position: 'fixed', top: '0', left: '0',
                width: '100%', height: '100%',
                pointerEvents: 'none', zIndex: '0'
            });
            document.body.appendChild(container);
        }
        
        canvas = document.createElement('canvas');
        Object.assign(canvas.style, {
            width: '100%', height: '100%', display: 'block'
        });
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
                radius: Math.random() * 2 + 1,
                speedX: (Math.random() - 0.5) * 0.3,
                speedY: (Math.random() - 0.5) * 0.2 + 0.1,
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
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.alpha;
            ctx.fill();
            
            p.x += p.speedX;
            p.y += p.speedY;
            
            // Wrap around edges
            if (p.x < 0) p.x = canvas.width;
            if (p.x > canvas.width) p.x = 0;
            if (p.y < 0) p.y = canvas.height;
            if (p.y > canvas.height) p.y = 0;
        }
        animationId = requestAnimationFrame(draw);
    }
    
    function start() { 
        if (animationId) cancelAnimationFrame(animationId); 
        draw(); 
    }
    
    function stop() { 
        if (animationId) cancelAnimationFrame(animationId); 
        animationId = null; 
    }
    
    return { init, stop, getActive: () => animationId !== null };
})();

// ── AUTOCARGA cuando el DOM esté listo ───────────────────────
document.addEventListener('DOMContentLoaded', () => {
    
    // [1] Iniciar partículas si no hay ya un canvas
    if (!document.querySelector('#ostp-particles canvas')) {
        ParticleSystem.init();
    }
    
    // [2] Statusbar: actualizar métricas de ejemplo (simulación)
    const statusEl = document.querySelector('.ostp-statusbar');
    if (statusEl) {
        let latency = 45, fidelity = 0.92, currentHemi = 'A';
        
        setInterval(() => {
            // Simular fluctuación realista de métricas
            latency = Math.max(20, Math.min(150, latency + (Math.random() - 0.5) * 10));
            fidelity = Math.min(0.99, Math.max(0.7, fidelity + (Math.random() - 0.5) * 0.03));
            
            const amalgama = SyncMetrics.computeAmalgama(fidelity, latency);
            const statusClass = SyncMetrics.getStatus(amalgama);
            
            // [CORRECCIÓN CRÍTICA]: Template literal con backticks e interpolación ${}
            statusEl.innerHTML = `
                <span class="metric ${statusClass}">● SYNC</span>
                <span class="metric">LAT ${Math.round(latency)}ms</span>
                <span class="metric">FID ${Math.round(fidelity * 100)}%</span>
                <span class="metric">AMA ${Math.round(amalgama * 100)}%</span>
                <span class="metric hemi-${currentHemi.toLowerCase()}">HEMI-${currentHemi}</span>
            `.trim();
            
            OSTPBus.emit('sync:metrics', { latency, fidelity, amalgama, hemi: currentHemi });
        }, 3000);
    }
    
    // [3] Conectar flux stream si hay un elemento terminal
    if (document.querySelector('.ostp-terminal')) {
        FluxStream.connect();
        
        OSTPBus.on('token:received', (d) => {
            TerminalRenderer.append(d.payload + '\n');
        });
        
        OSTPBus.on('flux:error', () => {
            TerminalRenderer.append('\n⚠ Resonance lost — re-sync\n', 'tok-alert');
        });
    }
    
    // [4] Efecto de choque en el emblema (doble click en .ostp-emblem)
    const emblem = document.querySelector('.ostp-emblem');
    if (emblem) {
        emblem.addEventListener('dblclick', () => {
            document.body.style.boxShadow = '0 0 80px rgba(184,255,0,0.5)';
            setTimeout(() => { document.body.style.boxShadow = ''; }, 600);
            OSTPBus.emit('emblem:activated', { ts: Date.now() });
        });
    }
    
    // [5] Input handler para efecto de micro-destello por tecla
    const inputEl = document.getElementById('ostp-input');
    if (inputEl) {
        inputEl.addEventListener('input', () => {
            // Micro-flash en caret color
            inputEl.style.caretColor = '#fff';
            setTimeout(() => { inputEl.style.caretColor = 'var(--gh-acid, #B8FF00)'; }, 80);
        });
        
        inputEl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && inputEl.value.trim()) {
                const intent = inputEl.value.trim();
                const { hemi, fidelity } = IntentRouter.classify(intent);
                const latency = Math.round(30 + Math.random() * 40);
                const amalgama = SyncMetrics.computeAmalgama(fidelity, latency);
                
                OSTPBus.emit('intent:classified', { intent, hemi, fidelity });
                OSTPBus.emit('sync:metrics', { latency, fidelity, amalgama, hemi });
                
                TerminalRenderer.append(`\n[HEMI-${hemi}] fidelity=${Math.round(fidelity*100)}% › `, 'tok-prompt');
                inputEl.value = '';
            }
        });
    }
    
    console.log('[OSTP] Core Engine v2.0 · CHECKPOINT_CORE_OK');
});

// Export para módulos (si se usa bundler)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { OSTPBus, IntentRouter, FluxStream, SyncMetrics, TerminalRenderer, ParticleSystem };
}
// <!--ostp-->