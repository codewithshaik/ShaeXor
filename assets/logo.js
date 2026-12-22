'use strict';

/* The SHÆXOR mark in real-time 3D.
   ⊕ is the sign for XOR. Turned 45 degrees its cross becomes the X in the name.
   Two bars cross, the part they share cancels out, and a spark is left in the gap.
   The solids are distance fields drawn by one small shader, so no 3D library is needed. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = v => { const t = clamp(v); return t * t * (3 - 2 * t); };
  const settle = v => { const t = clamp(v); return 1 - (1 - t) ** 4; };

  const VERTEX = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }';
  const FRAGMENT = `
    precision highp float;
    uniform vec2 uSize;
    uniform vec2 uTurn;    // pitch, yaw of the whole mark
    uniform float uRing;   // the ring's own turn
    uniform float uApart;  // how far the bars still are from meeting
    uniform float uCancel; // 0 solid crossing, 1 shared part removed
    uniform float uSpark;  // size and heat of the core
    uniform float uHalo;   // ring size
    uniform float uSamples;

    mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
    float box(vec3 p, vec3 b, float r) {
      vec3 q = abs(p) - b + r;
      return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
    }
    // x: distance, y: material (1 cream bar, 2 red bar, 3 ring, 4 spark)
    vec2 map(vec3 p) {
      vec3 q = p;
      q.xy = rot(0.7853982) * q.xy;
      float a = box(q - vec3(uApart, 0.0, 0.0), vec3(1.1, 0.2, 0.2), 0.025);
      float b = box(q - vec3(0.0, uApart, 0.0), vec3(0.2, 1.1, 0.2), 0.025);
      float shared = max(abs(q.x - uApart), abs(q.y)) - 0.2;
      shared = max(shared, max(abs(q.x), abs(q.y - uApart)) - 0.2) + (1.0 - uCancel) * 0.24;
      a = max(a, -shared); b = max(b, -shared);
      vec2 hit = a < b ? vec2(a, 1.0) : vec2(b, 2.0);
      vec3 h = p;
      h.xz = rot(uRing) * h.xz;
      float ring = max(abs(length(h.xy) - 0.8 * uHalo) - 0.075, abs(h.z) - 0.1);
      h.xy = rot(0.7853982) * h.xy;
      ring = max(ring, 0.3 - min(abs(h.x), abs(h.y))) - 0.012;
      if (uHalo > 0.02 && ring < hit.x) hit = vec2(ring, 3.0);
      vec3 s = abs(q);
      float spark = (s.x + s.y + s.z - 0.17 * uSpark) * 0.577;
      if (uSpark > 0.02 && spark < hit.x) hit = vec2(spark, 4.0);
      return hit;
    }
    vec3 normal(vec3 p) {
      vec2 e = vec2(0.002, -0.002);
      return normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x + e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x);
    }
    vec3 studio(vec3 r) {
      float top = smoothstep(0.35, 0.95, r.y);
      float side = smoothstep(0.55, 0.8, -r.x) * smoothstep(-0.6, 0.3, r.y);
      float rim = smoothstep(0.45, 0.95, r.x);
      return vec3(0.07, 0.055, 0.055) + vec3(1.35, 1.25, 1.18) * top + vec3(1.0, 0.92, 0.86) * side * 0.8 + vec3(1.0, 0.16, 0.12) * rim * 0.8;
    }
    vec4 shade(vec2 frag) {
      vec2 uv = (frag - 0.5 * uSize) / min(uSize.x, uSize.y) * 2.0;
      vec3 eye = vec3(0.0, 0.0, 6.0), ray = normalize(vec3(uv * 1.3, -6.0));
      mat2 pitch = rot(uTurn.x), yaw = rot(uTurn.y);
      eye.yz = pitch * eye.yz; ray.yz = pitch * ray.yz;
      eye.xz = yaw * eye.xz; ray.xz = yaw * ray.xz;
      float t = 4.2, nearest = 1.0, heat = 0.0;
      vec2 hit = vec2(1.0, 0.0);
      bool found = false;
      for (int i = 0; i < 72; i++) {
        vec3 p = eye + ray * t;
        hit = map(p);
        nearest = min(nearest, hit.x);
        heat += 0.006 * uSpark / (0.03 + dot(p, p) * 2.2);
        if (hit.x < 0.0015) { found = true; break; }
        t += hit.x * 0.9;
        if (t > 8.0) break;
      }
      vec3 glow = vec3(1.0, 0.13, 0.09) * min(heat, 1.0) * 0.5;
      if (!found) {
        float a = max(glow.r, 0.0);
        return vec4(glow, a);
      }
      vec3 p = eye + ray * t, n = normal(p), r = reflect(ray, n);
      // Light in view space so the studio stays put while the mark turns.
      vec3 vn = n, vr = r;
      vn.xz = vn.xz * yaw; vr.xz = vr.xz * yaw;
      vn.yz = vn.yz * pitch; vr.yz = vr.yz * pitch;
      vec3 base = hit.y < 1.5 ? vec3(0.96, 0.90, 0.85) : hit.y < 2.5 ? vec3(0.90, 0.045, 0.07) : vec3(0.62, 0.03, 0.045);
      float key = max(dot(vn, normalize(vec3(-0.45, 0.6, 0.75))), 0.0);
      vec3 col = base * (0.14 + 0.62 * key) + mix(base, vec3(1.0), 0.18) * studio(vr) * 0.42;
      float near = exp(-dot(p, p) * 7.0) * uSpark;
      col += vec3(1.0, 0.24, 0.14) * near * 0.9;
      if (hit.y > 3.5) col = mix(vec3(1.0, 0.26, 0.14), vec3(1.0, 0.95, 0.88), smoothstep(0.1, 0.95, 0.5 + 0.5 * dot(vn, vec3(-0.45, 0.62, 0.64))));
      return vec4(min(col + glow * 0.4, 1.0), 1.0);
    }
    void main() {
      vec4 sum = shade(gl_FragCoord.xy + vec2(-0.25, -0.12));
      sum += shade(gl_FragCoord.xy + vec2(0.25, 0.12));
      if (uSamples > 2.5) {
        sum += shade(gl_FragCoord.xy + vec2(-0.12, 0.25));
        sum += shade(gl_FragCoord.xy + vec2(0.12, -0.25));
        sum *= 0.5;
      }
      gl_FragColor = sum * 0.5;
    }`;

  function painter(canvas, limit) {
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return null;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const u = name => gl.getUniformLocation(program, name);
    const slots = { size: u('uSize'), turn: u('uTurn'), ring: u('uRing'), apart: u('uApart'), cancel: u('uCancel'), spark: u('uSpark'), halo: u('uHalo'), samples: u('uSamples') };
    return s => {
      const scale = Math.min(devicePixelRatio || 1, 2, limit / Math.max(1, canvas.clientWidth));
      const w = Math.max(1, Math.round(canvas.clientWidth * scale)), h = Math.max(1, Math.round(canvas.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(slots.size, w, h);
      gl.uniform2f(slots.turn, s.pitch, s.yaw);
      for (const k of ['ring', 'apart', 'cancel', 'spark', 'halo']) gl.uniform1f(slots[k], s[k]);
      gl.uniform1f(slots.samples, w <= 200 ? 4 : 2);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  }

  /* One pass of the idea, k from 0 to 1: cross, cancel, spark, ring. */
  const story = k => ({
    apart: (1 - settle(k / 0.36)) * 2.6,
    cancel: ease((k - 0.38) / 0.2),
    spark: ease((k - 0.5) / 0.2) * (1 + 0.7 * Math.exp(-(((k - 0.68) * 12) ** 2))),
    halo: settle((k - 0.62) / 0.34),
    ring: (1 - settle((k - 0.62) / 0.38)) * -Math.PI,
  });

  function mount(host) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    host.append(canvas);
    const large = host.dataset.logo3d === 'large';
    const paint = painter(canvas, large ? 760 : 160);
    if (!paint) { canvas.remove(); return; }
    host.classList.add('is-3d');

    const steps = large ? [...document.querySelectorAll('[data-mark-step]')] : [];
    const play = document.querySelector('[data-mark-play]');
    const HOLDS = [0.36, 0.58, 1];
    const LENGTH = large ? 4.6 : 1.7, REST = large ? 5 : 9;
    let k = 0, rest = 0, clock = 0, last = 0, raf = 0, seen = true, held = null;
    let turnX = 0, turnY = 0, spin = 0, grab = null;

    function draw() {
      const s = story(k);
      const flick = ease((rest - REST + 2.2) / 2.2); // while resting, the ring makes one full turn
      if (k >= 1 && !large) s.ring = flick * Math.PI * 2;
      if (large && k >= 1) s.ring = ease(rest / 3.4) * Math.PI * 2;
      s.pitch = -0.2 + Math.sin(clock * 0.7) * 0.07 + turnY;
      s.yaw = 0.42 * Math.cos(clock * 0.8) + turnX;
      paint(s);
      const now = k < 0.37 ? 0 : k < 0.6 ? 1 : 2;
      steps.forEach((step, i) => step.setAttribute('aria-pressed', String(i === (held ?? now))));
    }
    function frame(time) {
      raf = 0;
      const dt = Math.min(0.05, (time - (last || time)) / 1000);
      last = time;
      if (!root.classList.contains('motion-paused')) {
        clock += dt;
        if (held !== null) k += clamp(HOLDS[held] - k, -dt * 0.9, dt * 0.4);
        else if (k < 1) k = Math.min(1, k + dt / LENGTH);
        else {
          rest += dt;
          if (rest > REST) { rest = 0; if (large) k = 0; }
        }
        if (!grab) { turnX += spin * dt; spin *= Math.exp(-dt * 2); turnX *= Math.exp(-dt * 0.5); turnY *= Math.exp(-dt * 0.8); }
      }
      draw();
      request();
    }
    function request() { if (!raf && seen && !document.hidden && !still.matches) raf = requestAnimationFrame(frame); }
    function rest3d() { k = held === null ? 1 : HOLDS[held]; rest = 0; clock = 0; draw(); }

    new IntersectionObserver(entries => { seen = entries.at(-1).isIntersecting; last = 0; request(); }).observe(host);
    document.addEventListener('visibilitychange', () => { last = 0; request(); });
    new ResizeObserver(() => { if (still.matches) rest3d(); }).observe(host);
    still.addEventListener('change', () => { if (still.matches) { cancelAnimationFrame(raf); raf = 0; rest3d(); } else request(); });
    canvas.addEventListener('webglcontextlost', () => { seen = false; host.classList.remove('is-3d'); canvas.remove(); });

    if (large) {
      const hold = value => {
        held = value; rest = 0;
        if (play) play.hidden = held === null || still.matches;
        if (still.matches) rest3d(); else request();
      };
      steps.forEach((step, i) => step.addEventListener('click', () => hold(i)));
      play?.addEventListener('click', () => { k = 0; hold(null); steps[0]?.focus(); });
      host.addEventListener('pointerdown', e => { grab = [e.clientX, e.clientY]; spin = 0; host.setPointerCapture(e.pointerId); });
      host.addEventListener('pointermove', e => {
        if (!grab) return;
        const dx = e.clientX - grab[0], dy = e.clientY - grab[1];
        turnX += dx * 0.01; turnY = clamp(turnY + dy * 0.008, -0.9, 0.9); spin = clamp(dx * 0.5, -6, 6);
        grab = [e.clientX, e.clientY];
        if (still.matches) draw();
      });
      for (const type of ['pointerup', 'pointercancel']) host.addEventListener(type, () => { grab = null; });
    } else {
      // Hovering or focusing the logo runs the idea again.
      const link = host.closest('a');
      const again = () => { if (k >= 1 && !still.matches) { k = 0.0; rest = 0; } };
      link?.addEventListener('pointerenter', again);
      link?.addEventListener('focus', again);
    }
    if (still.matches) rest3d(); else request();
  }

  document.querySelectorAll('[data-logo3d]').forEach(mount);
})();
