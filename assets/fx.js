'use strict';

(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(any-hover: hover) and (pointer: fine)');

  /* 1. KINETIC METAL FLOW — Sleek Liquid Chrome & Crimson WebGL Background */
  function initKineticMetal() {
    const canvas = document.getElementById('kinetic-metal-canvas');
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' });
    if (!gl) {
      canvas.classList.add('is-fallback');
      return;
    }

    const vsSrc = `
      attribute vec2 a_pos;
      void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
    `;
    const fsSrc = `
      precision highp float;
      uniform vec2 u_res;
      uniform float u_time;
      uniform vec2 u_mouse;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = rot * p * 2.02;
          a *= 0.5;
        }
        return v;
      }
      void main() {
        vec2 uv = gl_FragCoord.xy / u_res.xy;
        vec2 p = (gl_FragCoord.xy - 0.5 * u_res.xy) / min(u_res.x, u_res.y);
        vec2 m = (u_mouse - 0.5) * 0.45;
        float t = u_time * 0.16;

        vec2 q = vec2(fbm(p * 1.55 + t + m), fbm(p * 1.55 + vec2(5.2, 1.3) - t * 0.8));
        vec2 r = vec2(fbm(p * 2.2 + 2.3 * q + vec2(1.7, 9.2) + t * 0.5),
                      fbm(p * 2.2 + 2.3 * q + vec2(8.3, 2.8) - t * 0.4));
        float f = fbm(p * 1.9 + 2.6 * r);

        float ridge = smoothstep(0.36, 0.82, f);
        float highlight = pow(max(0.0, 1.0 - abs(f - 0.56) * 5.2), 3.0);
        vec3 base = vec3(0.020, 0.014, 0.014);
        vec3 slate = vec3(0.20, 0.03, 0.035) * ridge * 0.72;
        vec3 chrome = vec3(0.92, 0.62, 0.58) * highlight * 0.17;
        vec3 crimson = vec3(0.92, 0.06, 0.08) * pow(highlight, 1.8) * 0.34;

        float vig = 1.0 - smoothstep(0.34, 1.25, length(uv - 0.5) * 1.32);
        vec3 col = (base + slate + chrome + crimson) * (0.62 + 0.38 * vig);
        gl_FragColor = vec4(col, 0.94);
      }
    `;

    function compile(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    }
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uMouse = gl.getUniformLocation(prog, 'u_mouse');

    let mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5;
    let width = 0, height = 0, raf = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.floor(window.innerWidth * dpr));
      height = Math.max(1, Math.floor(window.innerHeight * dpr));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });
    if (finePointer.matches) {
      window.addEventListener('pointermove', e => {
        tx = e.clientX / Math.max(1, window.innerWidth);
        ty = 1.0 - e.clientY / Math.max(1, window.innerHeight);
      }, { passive: true });
    }

    const start = performance.now();
    const root = document.documentElement;
    function frame(now) {
      // The 3D story covers this canvas, so leave the GPU to it.
      if (root.classList.contains('story-active') || root.classList.contains('motion-paused')) {
        raf = requestAnimationFrame(frame);
        return;
      }
      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;
      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uTime, reducedMotion.matches ? 0.0 : (now - start) * 0.001);
      gl.uniform2f(uMouse, mx, my);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!reducedMotion.matches) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else if (!reducedMotion.matches) raf = requestAnimationFrame(frame);
    });
  }

  /* 2. MISPRINT BACKGROUND — Risograph Crimson / Ember / Cream Ink Separation */
  function initMisprintBackground() {
    const hosts = document.querySelectorAll('[data-misprint-bg]');
    hosts.forEach(host => {
      const canvas = document.createElement('canvas');
      canvas.className = 'misprint-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      host.prepend(canvas);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let w = 0, h = 0, visible = false, raf = 0;
      let px = 0.5, py = 0.5, tx = 0.5, ty = 0.5, hoverStrength = 0;

      function resize() {
        const rect = host.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        w = Math.max(1, Math.floor(rect.width * dpr));
        h = Math.max(1, Math.floor(rect.height * dpr));
        canvas.width = w;
        canvas.height = h;
      }
      resize();
      new ResizeObserver(resize).observe(host);

      host.addEventListener('pointermove', e => {
        const rect = host.getBoundingClientRect();
        tx = (e.clientX - rect.left) / Math.max(1, rect.width);
        ty = (e.clientY - rect.top) / Math.max(1, rect.height);
        hoverStrength = 1;
      }, { passive: true });
      host.addEventListener('pointerleave', () => { hoverStrength = 0; });

      const io = new IntersectionObserver(entries => {
        visible = entries.some(e => e.isIntersecting);
        if (visible && !raf && !reducedMotion.matches) raf = requestAnimationFrame(draw);
      }, { threshold: 0.02 });
      io.observe(host);

      let spread = 0;
      function draw(now) {
        raf = 0;
        if (!visible && !reducedMotion.matches) return;
        const t = now * 0.0007;
        px += (tx - px) * 0.08;
        py += (ty - py) * 0.08;
        spread += (hoverStrength - spread) * 0.08;

        ctx.clearRect(0, 0, w, h);
        const shift = (8 + spread * 28) * (w / 1200);
        const cx = px * w;
        const cy = py * h;

        const layers = [
          { color: 'rgba(226, 18, 28, 0.22)', ox: Math.cos(t) * shift, oy: Math.sin(t * 1.1) * shift },
          { color: 'rgba(255, 74, 60, 0.18)', ox: -Math.cos(t * 0.9) * shift, oy: -Math.sin(t) * shift },
          { color: 'rgba(246, 238, 230, 0.08)', ox: Math.sin(t * 0.7) * shift * 0.5, oy: Math.cos(t * 0.8) * shift * 0.5 },
        ];

        const step = Math.max(18, Math.floor(w / 46));
        for (const layer of layers) {
          ctx.fillStyle = layer.color;
          for (let y = 0; y < h; y += step) {
            for (let x = 0; x < w; x += step) {
              const dx = x - cx;
              const dy = y - cy;
              const dist = Math.hypot(dx, dy);
              const wave = Math.sin(x * 0.012 + t) * Math.cos(y * 0.012 - t);
              const push = Math.max(0, 1 - dist / (w * 0.32)) * spread;
              const r = Math.max(1.2, (step * 0.16) + wave * 1.8 + push * 3.5);
              ctx.beginPath();
              ctx.arc(x + layer.ox + (dx / (dist + 40)) * push * 18,
                      y + layer.oy + (dy / (dist + 40)) * push * 18, r, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        if (!reducedMotion.matches) raf = requestAnimationFrame(draw);
      }
      if (reducedMotion.matches) draw(0);
    });
  }

  /* 3. HOVER WATER EFFECT — Interactive Mouse Ripple & Specular Refraction */
  function initHoverWaterEffect() {
    if (reducedMotion.matches) return;
    const targets = document.querySelectorAll('[data-water-hover]');
    targets.forEach(box => {
      const canvas = document.createElement('canvas');
      canvas.className = 'water-ripple-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      box.appendChild(canvas);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let w = 0, h = 0, raf = 0;
      const ripples = [];

      function resize() {
        const r = box.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        w = Math.max(1, Math.floor(r.width * dpr));
        h = Math.max(1, Math.floor(r.height * dpr));
        canvas.width = w;
        canvas.height = h;
      }
      resize();
      new ResizeObserver(resize).observe(box);

      let lastSpawn = 0;
      box.addEventListener('pointermove', e => {
        const now = performance.now();
        const r = box.getBoundingClientRect();
        const dpr = w / Math.max(1, r.width);
        const x = (e.clientX - r.left) * dpr;
        const y = (e.clientY - r.top) * dpr;

        box.style.setProperty('--liquid-x', (((e.clientX - r.left) / r.width - 0.5) * -14).toFixed(2) + 'px');
        box.style.setProperty('--liquid-y', (((e.clientY - r.top) / r.height - 0.5) * -12).toFixed(2) + 'px');
        box.classList.add('in-motion');

        if (now - lastSpawn > 38) {
          lastSpawn = now;
          ripples.push({ x, y, r: 8, maxR: Math.max(w, h) * 0.34, alpha: 0.7 });
          if (ripples.length > 14) ripples.shift();
          if (!raf) raf = requestAnimationFrame(tick);
        }
      }, { passive: true });

      box.addEventListener('pointerleave', () => {
        box.classList.remove('in-motion');
      });

      function tick() {
        raf = 0;
        ctx.clearRect(0, 0, w, h);
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += (rp.maxR - rp.r) * 0.08 + 2.4;
          rp.alpha *= 0.93;
          if (rp.alpha < 0.02) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.lineWidth = Math.max(1.4, 3.6 * rp.alpha);
          ctx.strokeStyle = `rgba(255, 74, 60, ${(rp.alpha * 0.55).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(rp.x - 1.5, rp.y, rp.r, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 255, 255, ${(rp.alpha * 0.5).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r * 0.985, -0.8, 0.9);
          ctx.stroke();
          ctx.restore();
        }
        if (ripples.length) raf = requestAnimationFrame(tick);
      }
    });

    if (finePointer.matches) {
      const aura = document.createElement('div');
      aura.className = 'water-cursor-aura';
      aura.setAttribute('aria-hidden', 'true');
      document.body.appendChild(aura);
      let ax = -200, ay = -200, tx = -200, ty = -200, active = false;
      window.addEventListener('pointermove', e => {
        tx = e.clientX;
        ty = e.clientY;
        if (!active) {
          active = true;
          aura.classList.add('is-active');
          requestAnimationFrame(moveAura);
        }
      }, { passive: true });
      function moveAura() {
        ax += (tx - ax) * 0.16;
        ay += (ty - ay) * 0.16;
        aura.style.transform = `translate3d(${ax}px, ${ay}px, 0)`;
        if (active) requestAnimationFrame(moveAura);
      }
    }
  }

  /* 4. GRADIENT BARS BACKGROUND */
  function initGradientBars() {
    document.querySelectorAll('[data-gradient-bars]').forEach(container => {
      const count = 24;
      const track = document.createElement('div');
      track.className = 'gradient-bars';
      track.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < count; i++) {
        const bar = document.createElement('span');
        bar.className = 'gradient-bar';
        const dist = Math.abs(i - (count - 1) / 2) / ((count - 1) / 2);
        bar.style.setProperty('--bar-i', String(i));
        bar.style.setProperty('--bar-delay', `${(i * 0.11).toFixed(2)}s`);
        bar.style.setProperty('--bar-base', `${(0.28 + (1 - dist) * 0.65).toFixed(2)}`);
        track.appendChild(bar);
      }
      container.prepend(track);
    });
  }

  /* 5. SCROLL BLUR BY AKI */
  function initScrollBlur() {
    if (reducedMotion.matches) return;
    const topBlur = document.createElement('div');
    topBlur.className = 'scroll-blur-chrome scroll-blur-chrome--top';
    topBlur.setAttribute('aria-hidden', 'true');
    const bottomBlur = document.createElement('div');
    bottomBlur.className = 'scroll-blur-chrome scroll-blur-chrome--bottom';
    bottomBlur.setAttribute('aria-hidden', 'true');
    document.body.append(topBlur, bottomBlur);

    let lastY = window.scrollY;
    let settleTimer = 0;
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      const vel = Math.min(1, Math.abs(y - lastY) / 48);
      lastY = y;
      const strength = (6 + vel * 8).toFixed(1) + 'px';
      document.documentElement.style.setProperty('--scroll-blur-strength', strength);
      topBlur.classList.toggle('is-visible', y > 24);
      bottomBlur.classList.add('is-active');
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => {
        document.documentElement.style.setProperty('--scroll-blur-strength', '6px');
        bottomBlur.classList.remove('is-active');
      }, 180);
    }, { passive: true });
  }

  /* 6. GLITCH TEXT ANIMATEE */
  function initGlitchText() {
    document.querySelectorAll('[data-glitch-text]').forEach(el => {
      el.setAttribute('data-text', el.textContent.trim());
      if (reducedMotion.matches) return;
      el.addEventListener('mouseenter', () => {
        el.classList.remove('is-glitching');
        void el.offsetWidth;
        el.classList.add('is-glitching');
      });
      el.addEventListener('animationend', () => el.classList.remove('is-glitching'));
    });
  }

  /* 7. TEXT FADE ON SCROLL */
  function initTextFadeOnScroll() {
    const nodes = document.querySelectorAll('[data-text-fade-scroll]');
    if (!nodes.length) return;
    nodes.forEach(node => {
      const text = node.textContent.trim();
      const words = text.split(/\s+/);
      node.textContent = '';
      words.forEach((word, i) => {
        const span = document.createElement('span');
        span.className = 'tfs-word';
        span.textContent = word;
        span.style.setProperty('--word-i', String(i));
        node.appendChild(span);
        if (i < words.length - 1) node.appendChild(document.createTextNode(' '));
      });
    });

    if (reducedMotion.matches || !('IntersectionObserver' in window)) {
      nodes.forEach(n => n.classList.add('is-faded-in'));
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-faded-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.22 });
    nodes.forEach(n => io.observe(n));
  }

  /* 8. CONNECTION GLOBE 3D — Crimson & Cream Interactive 3D Globe */
  function initConnectionGlobe() {
    const canvas = document.getElementById('connection-globe-canvas');
    const tooltip = document.getElementById('globe-tooltip');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const HUBS = [
      { name: 'New York', lat: 40.71, lon: -74.0, role: 'Brand & Campaign Hub' },
      { name: 'London', lat: 51.51, lon: -0.13, role: 'Strategy & Editorial' },
      { name: 'Berlin', lat: 52.52, lon: 13.4, role: 'Motion & Creative Code' },
      { name: 'Dubai', lat: 25.2, lon: 55.27, role: 'Experiential & Spatial' },
      { name: 'Bengaluru', lat: 12.97, lon: 77.59, role: 'Digital Product & WebGL' },
      { name: 'Tokyo', lat: 35.68, lon: 139.69, role: 'Type & Art Direction' },
      { name: 'São Paulo', lat: -23.55, lon: -46.63, role: 'Film & Production' },
    ];
    const ROUTES = [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 6], [1, 4], [5, 0],
    ];

    const landDots = [];
    const clusters = [
      [40, -100, 22, 26], [52, -110, 14, 16],
      [-15, -60, 18, 18],
      [50, 12, 16, 16],
      [10, 20, 22, 24], [-18, 24, 12, 12],
      [38, 92, 26, 30], [22, 78, 12, 12],
      [-25, 134, 14, 14],
    ];
    for (let i = 0; i < 650; i++) {
      const c = clusters[i % clusters.length];
      const lat = c[0] + (Math.sin(i * 12.9898) * 0.5) * c[2];
      const lon = c[1] + (Math.cos(i * 78.233) * 0.5) * c[3];
      landDots.push({ lat, lon });
    }

    let w = 0, h = 0, radius = 160;
    let rotY = -0.4, rotX = 0.28, velY = 0.0032, velX = 0;
    let dragging = false, lastX = 0, lastY = 0, hoveredHub = null;
    let pointerX = -999, pointerY = -999, visible = false, raf = 0;

    function resize() {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.floor(r.width * dpr));
      h = Math.max(1, Math.floor(r.height * dpr));
      canvas.width = w;
      canvas.height = h;
      radius = Math.min(w, h) * 0.37;
    }
    resize();
    new ResizeObserver(resize).observe(canvas);

    function project(latDeg, lonDeg, lift = 1) {
      const phi = (90 - latDeg) * Math.PI / 180;
      const theta = (lonDeg + 180) * Math.PI / 180;
      let x = -radius * lift * Math.sin(phi) * Math.cos(theta);
      let y = radius * lift * Math.cos(phi);
      let z = radius * lift * Math.sin(phi) * Math.sin(theta);

      const cy = Math.cos(rotY), sy = Math.sin(rotY);
      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      const cx = Math.cos(rotX), sx = Math.sin(rotX);
      const y2 = y * cx - z1 * sx;
      const z2 = y * sx + z1 * cx;

      return { x: w * 0.5 + x1, y: h * 0.5 - y2, z: z2, visible: z2 > -radius * 0.08 };
    }

    canvas.addEventListener('pointerdown', e => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = 0;
      velX = 0;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', e => {
      const rect = canvas.getBoundingClientRect();
      const dpr = w / Math.max(1, rect.width);
      pointerX = (e.clientX - rect.left) * dpr;
      pointerY = (e.clientY - rect.top) * dpr;
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        rotY += dx * 0.006;
        rotX = Math.max(-0.9, Math.min(0.9, rotX + dy * 0.006));
        velY = dx * 0.0018;
        velX = dy * 0.0012;
        lastX = e.clientX;
        lastY = e.clientY;
      }
    });
    canvas.addEventListener('pointerup', () => { dragging = false; });
    canvas.addEventListener('pointerleave', () => {
      dragging = false;
      pointerX = -999;
      pointerY = -999;
      if (tooltip) tooltip.hidden = true;
    });

    const io = new IntersectionObserver(entries => {
      visible = entries.some(e => e.isIntersecting);
      if (visible && !raf) raf = requestAnimationFrame(draw);
    }, { threshold: 0.05 });
    io.observe(canvas);

    function draw(now) {
      raf = 0;
      if (!visible && !reducedMotion.matches) return;
      if (!dragging && !reducedMotion.matches) {
        rotY += velY;
        rotX = Math.max(-0.9, Math.min(0.9, rotX + velX));
        velY = velY * 0.96 + 0.0028 * 0.04;
        velX *= 0.94;
      }

      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5, cy = h * 0.5;

      const glow = ctx.createRadialGradient(cx, cy, radius * 0.68, cx, cy, radius * 1.24);
      glow.addColorStop(0, 'rgba(226, 18, 28, 0.16)');
      glow.addColorStop(0.65, 'rgba(255, 74, 60, 0.08)');
      glow.addColorStop(1, 'rgba(5, 4, 4, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.24, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(226, 18, 28, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      for (const d of landDots) {
        const p = project(d.lat, d.lon);
        if (!p.visible) continue;
        const alpha = 0.14 + 0.36 * Math.max(0, p.z / radius);
        ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      const pulse = (now * 0.0005) % 1;
      for (let i = 0; i < ROUTES.length; i++) {
        const a = HUBS[ROUTES[i][0]];
        const b = HUBS[ROUTES[i][1]];
        const pts = [];
        for (let s = 0; s <= 24; s++) {
          const t = s / 24;
          const lat = a.lat + (b.lat - a.lat) * t;
          const lon = a.lon + (b.lon - a.lon) * t;
          const lift = 1 + Math.sin(t * Math.PI) * 0.22;
          pts.push(project(lat, lon, lift));
        }
        ctx.beginPath();
        let started = false;
        for (const p of pts) {
          if (!p.visible) { started = false; continue; }
          if (!started) { ctx.moveTo(p.x, p.y); started = true; }
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 74, 60, 0.65)' : 'rgba(226, 18, 28, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        const idx = Math.floor(((pulse + i * 0.14) % 1) * 24);
        const pkt = pts[idx];
        if (pkt && pkt.visible) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(pkt.x, pkt.y, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      hoveredHub = null;
      for (const hub of HUBS) {
        const p = project(hub.lat, hub.lon, 1.01);
        if (!p.visible) continue;
        const dist = Math.hypot(p.x - pointerX, p.y - pointerY);
        const isHit = dist < 24;
        if (isHit) hoveredHub = { hub, x: p.x, y: p.y };

        ctx.fillStyle = isHit ? '#ffffff' : '#ff4a3c';
        ctx.beginPath();
        ctx.arc(p.x, p.y, isHit ? 5.5 : 3.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(226, 18, 28, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, isHit ? 11 : 7.5, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'rgba(246, 238, 230, 0.88)';
        ctx.font = '700 11px "Space Mono", monospace';
        ctx.fillText(hub.name.toUpperCase(), p.x + 10, p.y + 4);
      }

      if (tooltip) {
        if (hoveredHub) {
          tooltip.hidden = false;
          const rect = canvas.getBoundingClientRect();
          const scaleX = rect.width / Math.max(1, w);
          const scaleY = rect.height / Math.max(1, h);
          tooltip.style.left = `${(hoveredHub.x * scaleX).toFixed(1)}px`;
          tooltip.style.top = `${(hoveredHub.y * scaleY - 14).toFixed(1)}px`;
          tooltip.innerHTML = `<strong>${hoveredHub.hub.name}</strong><span>${hoveredHub.hub.role}</span>`;
        } else {
          tooltip.hidden = true;
        }
      }

      if (!reducedMotion.matches) raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);
  }

  initKineticMetal();
  initMisprintBackground();
  initHoverWaterEffect();
  initGradientBars();
  initScrollBlur();
  initGlitchText();
  initTextFadeOnScroll();
  initConnectionGlobe();
})();
