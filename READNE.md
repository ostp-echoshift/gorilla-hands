READNE.md

-


  # 🦍 GORILLAHANDS · LLM STREAMING SERVICE

    > **Operator Synchronic Technology Professional (OSTP) – La consola que sincroniza intención y ejecución.**

    ![Version](https://img.shields.io/badge/version-2.0-00ff90)
    ![OSTP](https://img.shields.io/badge/OSTP-Active-00e5ff)
    ![PowerShell](https://img.shields.io/badge/PowerShell-5.1%2B-5391FE)
    ![License](https://img.shields.io/badge/license-MIT-8A8A8A)

    **GORILLAHANDS** no es una app más. Es un ecosistema de **seis aplicaciones reales** (deudas, facturación, recordatorios por voz, historial médico, manual del hogar, portafolio escolar) unificadas bajo una interfaz de streaming con consola nativa y métricas de sincronía en tiempo real.  
    Cada app cuesta **$1 USD al mes** y está diseñada para resolver brechas de mercado que nadie atiende.

    El **motor OSTP** (Operator Synchronic Technology Professional) elimina la fricción entre lo que el operador quiere y lo que la máquina ejecuta: usa un `IntentRouter` semántico (hemisferios A/B/C), un `FluxEngine` con buffer circular y streaming SSE, y un sistema de métricas de resonancia (latencia, fidelidad, **coeficiente de amalgama**).

    ---

    ## ✨ Características principales

    - **6 aplicaciones integradas** – cada una enfocada en una necesidad real con demanda estadística confirmada.
    - **Terminal OSTP interactiva** – escribe tu intención (ej. `sync flux resonance`) y observa la clasificación en tiempo real.
    - **Métricas de sincronía** – Latencia, fidelidad y coeficiente de amalgama (media armónica de ambas).
    - **Diseño industrial "Kraken Steel"** – metal cepillado, cromado azul, anillos orbitales y efectos de partículas.
    - **Scripts de scaffolding** – despliegue completo con `DirMajorRoot.ps1`, `DirMiniRoot.ps1` y `DirMinorRoot.ps1`.
    - **100% estático** – se sirve con cualquier servidor web (Node.js `serve`, Python `http.server`, Nginx, etc.)

    ---

    ## 🗂️ Estructura del proyecto (simplificada)

    ```php
    GORILLAHANDS/
    ├── dist/                   # Build listo para desplegar
    │   ├── index.html          # Landing principal (Kraken Steel)
    │   ├── funnel.html         # Terminal OSTP interactiva
    │   ├── pages/              # 6 apps + docs.html
    │   ├── css/                # styles.css, brand.css, kraken-steel.css
    │   ├── js/                 # ostp-core.js (Event Bus, Router, Metrics)
    │   ├── assets/             # logos, ambient, vídeos
    │   ├── 02_FLUX_CORE/       # engine.cpp, router.cpp, flux_types.h
    │   ├── 03_SYNC_OP/         # metrics.py, alerts.py, schemas
    │   ├── 04_INTERFAZ/        # terminal.js, temas Quantum
    │   ├── 05_DESPLIEGUE/      # scripts de empaquetado
    │   ├── 06_FORMACION_OSTP/  # curriculum.md, sim_flux.js
    │   └── config/             # hemisferios.yaml, sync.policy.json
    ├── DirMajorRoot.ps1        # Genera dist/ completa
    ├── DirMinorRoot.ps1        # Integra OSTP Core y corrige placeholders
    ├── DirMiniRoot.ps1         # Última capa: código real en todos los módulos
    └── MANIFESTO.md            # Manifiesto OSTP
    ```

    > El código real de los módulos (C++, Python, JS, YAML) se inyecta automáticamente con los scripts.

    ---

    ## 🛠️ Requisitos

    - **Windows** (PowerShell 5.1+), aunque el sitio generado es multiplataforma.
    - **Node.js** (opcional, para servidor local o empaquetado).
    - **Python 3** (si quieres ejecutar `metrics.py` o `alerts.py`).
    - **Compilador C++17** (solo si compilas `engine.cpp` o `router.cpp`).

    ---

    ## 🚀 Instalación y ejecución

    ### 1. Clonar o descargar el repositorio
    ```bash
    git clone https://github.com/tuusuario/GORILLAHANDS.git
    cd GORILLAHANDS
    ```

    ### 2. Generar el sitio completo (build)
    ```shell
    powershell -ExecutionPolicy Bypass -File DirMajorRoot.ps1
    powershell -ExecutionPolicy Bypass -File DirMinorRoot.ps1
    powershell -ExecutionPolicy Bypass -File DirMiniRoot.ps1
    ```
    Estos tres scripts crean la carpeta `dist/` con todo el contenido y reemplazan los placeholders por código funcional.

    ### 3. Servir localmente (elige uno)
    ```bash
    # Con Node.js
    npx serve dist

    # Con Python
    python -m http.server 3000 --directory dist
    ```

    Abre `http://localhost:3000` y verás la landing.

    ### 4. Probar el embudo OSTP
    Ve a `http://localhost:3000/funnel.html`  
    Escribe intenciones como:  
    - `sync flux resonance` → clasifica hemisferio A  
    - `query metrics report` → hemisferio B  
    - `set threshold config` → hemisferio C  

    Observa cómo la barra de estado muestra la latencia, fidelidad y amalgama en tiempo real.

    ---

    ## 🧪 Pruebas unitarias (OSTP)

    Ejecuta `test.html` incluido en `dist/` para validar:
    - `IntentRouter` clasifica correctamente.
    - `SyncMetrics.computeAmalgama` devuelve valores coherentes.
    - `OSTPBus` emite y recibe eventos.

    ---

    ## 📦 Despliegue a producción

    Ejecuta el script de empaquetado:
    ```shell
    .\dist\05_DESPLIEGUE\scripts\DirDeployRoot.ps1
    ```
    Se generará `gorillahands_deploy.zip` con todo el contenido de `dist/`.  
    Súbelo a **GitHub Pages**, **Netlify**, **Vercel** o cualquier servidor de archivos estáticos.

    ---

    ## 🧠 Arquitectura OSTP – Conceptos clave

    | Componente | Descripción |
    |------------|-------------|
    | **FluxEngine** (C++) | Buffer circular de 1024 tokens, flush periódico (8 ms) y handler SSE. |
    | **IntentRouter** (C++/JS) | Clasifica intenciones mediante expresiones regulares en hemisferios A (sync), B (query), C (config). |
    | **SyncMetrics** (Python/JS) | Calcula el **coeficiente de amalgama** como media armónica de fidelidad y latencia normalizada. |
    | **SyncAlerts** (Python) | Detecta deriva y aplica corte suave (SOFT/HARD). Tasa de corte objetivo < 2%. |
    | **Terminal UI** (JS) | Event bus (`OSTPBus`), renderizador de tokens, partículas ambientales y efecto "barrido metálico". |

    ---

    ## 🧾 Licencia

    MIT © 2026 [echoShift / GORILLAHANDS].  
    Libertad total para usar, modificar y distribuir, siempre que se mantenga el aviso de copyright.  
    El manifiesto OSTP y la marca GORILLAHANDS pueden usarse con fines educativos y de desarrollo.

    ---

    ## 🤝 Contribuciones

    ¿Quieres añadir una séptima app? ¿Mejorar el `IntentRouter`? ¿Optimizar el buffer circular?  
    Haz fork, abre un issue o envía un pull request. Toda ayuda es bienvenida.

    ---

    ## 📬 Contacto

    - **Sitio web**: [https://ostp-echoshift.com](https://ostp-echoshift.com) (demo)  
    - **Soporte**: soporte@gorillahands.io
    - **X (Twitter)**: @GorillaHandsOSTP

    ---
    ```xml
    <div align="center">
      <sub>Built with 🦍 by echoShift · Operator Synchronic Technology Professional</sub><br>
      <sub>⚡ OSTP · Estado de conciencia amalgamada ⚡</sub>
    </div>
    ```

    ---
