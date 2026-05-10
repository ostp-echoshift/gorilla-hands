/**
 * OSTP · GORILLAHANDS · Kraken UI Behavior
 * Módulo de efectos visuales interactivos
 */

const KrakenUI = (() => {
  
  // ── 1. SISTEMA DE PARTÍCULAS (POLVO DE DATOS) ─────────
  function initParticles(containerId = 'particles-canvas') {
    const canvas = document.createElement('canvas');
    canvas.id = containerId;
    canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:0;';
    document.body.appendChild(canvas);
    
    const ctx = canvas.getContext('2d');
    let particles = [];
    
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    // Crear partículas
    for(let i=0; i<60; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2,
        speedY: Math.random() * 0.5 + 0.1,
        speedX: (Math.random() - 0.5) * 0.2,
        opacity: Math.random() * 0.5
      });
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.y -= p.speedY;
        p.x += p.speedX;
        if(p.y < 0) p.y = canvas.height;
        
        ctx.fillStyle = `rgba(0, 229, 255, ${p.opacity})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
        ctx.fill();
      });
      requestAnimationFrame(animate);
    }
    animate();
  }

  // ── 2. EMBLEM SHOCKWAVE (DOBLE CLICK) ─────────────────
  function initEmblemShockwave(emblemSelector = '.hero-gorilla') {
    const emblem = document.querySelector(emblemSelector);
    if(!emblem) return;

    emblem.addEventListener('dblclick', (e) => {
      // Crear onda expansiva
      const shock = document.createElement('div');
      shock.style.cssText = `
        position:fixed; top:${e.clientY}px; left:${e.clientX}px;
        width:10px; height:10px; border-radius:50%;
        border:2px solid #00e5ff; transform:translate(-50%,-50%);
        pointer-events:none; z-index:999;
      `;
      document.body.appendChild(shock);
      
      // Animar expansión
      const anim = shock.animate([
        { width: '10px', height: '10px', opacity: 1, borderWidth: '4px' },
        { width: '200vw', height: '200vw', opacity: 0, borderWidth: '0px' }
      ], { duration: 600, easing: 'ease-out' });
      
      anim.onfinish = () => shock.remove();
      
      // Flash global sutil
      document.body.style.boxShadow = 'inset 0 0 50px rgba(0,229,255,0.3)';
      setTimeout(() => document.body.style.boxShadow = '', 300);
    });
  }

  // ── 3. INPUT MICRO-FLASH (CARACTER POR CARACTER) ──────
  function initInputFlash(inputSelector = '.kraken-input') {
    const inputs = document.querySelectorAll(inputSelector);
    
    inputs.forEach(input => {
      input.addEventListener('input', (e) => {
        if(!e.data) return; // Ignorar borrado
        
        const rect = input.getBoundingClientRect();
        const flash = document.createElement('span');
        flash.className = 'char-flash';
        flash.textContent = e.data;
        
        // Posicionar cerca del cursor (aproximado)
        // Nota: Para precisión exacta se requiere medir el caret, 
        // aquí usamos posición relativa al input para simplicidad
        flash.style.left = (input.scrollWidth - 20) + 'px'; 
        flash.style.top = '50%';
        
        input.parentElement.appendChild(flash);
        setTimeout(() => flash.remove(), 300);
      });
    });
  }

  // ── BOOTSTRAP ─────────────────────────────────────────
  return {
    init: () => {
      initParticles();
      initEmblemShockwave();
      initInputFlash();
      console.log('[KrakenUI] Activos visuales cargados');
    }
  };
})();

// Auto-iniciar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', KrakenUI.init);