// Home page 3D story: the portrait and the stretched word, the crowd, the gate, the product.
// Bundled into assets/scene.js by `npm run build:scene`.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import WORD from './word.json';

const RED = 0xe2121c;
const EMBER = 0xff4a3c;
const CREAM = 0xf6eee6;
const NIGHT = 0x050404;
const OPENING = 0.17; // share of the scroll that belongs to the portrait
const STILLS = [0, 0.2, 0.6, 0.908]; // one resting frame per panel, used for reduced motion

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const span = (p, a, b) => ease(clamp((p - a) / (b - a)));

function studioLight(renderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x060303);
  const strip = (color, power, w, h, x, y, z) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  strip(CREAM, 9, 7, 2.2, 0, 8, 2);
  strip(0xffe4dc, 7, 1.2, 9, -8, 1, 4);
  strip(RED, 9, 2.4, 8, 8, 0, 1);
  strip(EMBER, 5, 6, 0.8, 2, -7, 4);
  strip(CREAM, 3, 0.6, 7, 4, 2, 8);
  strip(RED, 3, 9, 1.4, 0, 3, -9);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const texture = pmrem.fromScene(room, 0.03).texture;
  pmrem.dispose();
  return texture;
}

function glowSprite(color, size) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,.75)');
  r.addColorStop(0.3, 'rgba(255,255,255,.22)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(c), color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false,
  }));
  s.scale.setScalar(size);
  return s;
}

/* The crowd: identical capsules, one instanced draw call. */
function makeCrowd(small) {
  const cols = small ? 25 : 37, rows = small ? 25 : 31, gap = 1.16;
  const mesh = new THREE.InstancedMesh(
    new THREE.CapsuleGeometry(0.28, 0.7, 5, small ? 12 : 18),
    new THREE.MeshStandardMaterial({ color: 0x5a5151, metalness: 0.92, roughness: 0.3 }),
    cols * rows - 1,
  );
  mesh.frustumCulled = false;
  const spots = [];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = (i - (cols - 1) / 2) * gap, z = (j - (rows - 1) / 2) * gap - 5 * gap;
    if (Math.abs(x) < 0.01 && Math.abs(z) < 0.01) continue;
    spots.push([x, z]);
  }
  mesh.count = spots.length;
  const dummy = new THREE.Object3D();
  return {
    mesh,
    update(time, pointer, push, fall) {
      for (let i = 0; i < spots.length; i++) {
        const [x, z] = spots[i];
        const dx = x - pointer.x, dz = z - pointer.z;
        const d = Math.hypot(dx, dz) || 0.001;
        const f = push * Math.max(0, 1 - d / 3.1) ** 2;
        const near = Math.hypot(x, z);
        dummy.position.set(
          x + (dx / d) * f * 1.5,
          Math.sin(time * 1.5 + x * 0.42 + z * 0.3) * 0.2 - fall * (9 + (24 - near) * 0.35),
          z + (dz / d) * f * 1.5,
        );
        dummy.rotation.set((dz / d) * f * 1.1, 0, (-dx / d) * f * 1.1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/* The gate: two equal bars. Where they overlap the front and back faces are cut
   away, which leaves the true XOR of the two solids, and the cut edges glow. */
function makeGate() {
  const half = new THREE.Vector3(2.75, 0.6, 0.6), bevel = 0.07;
  const geometry = new RoundedBoxGeometry(half.x * 2, half.y * 2, half.z * 2, 4, bevel);
  const group = new THREE.Group();
  const bars = [-1, 1].map(sign => {
    const uniforms = {
      uOther: { value: new THREE.Matrix4() }, uHalf: { value: half }, uBevel: { value: bevel }, uGlow: { value: 1 },
    };
    const material = new THREE.MeshStandardMaterial({
      color: sign < 0 ? 0xf3ece6 : 0xe0303a, metalness: 1, roughness: 0.16, side: THREE.DoubleSide,
    });
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform mat4 uOther;\nvarying vec3 vOther;\nvarying vec3 vSelf;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSelf = position;\nvOther = (uOther * modelMatrix * vec4(position, 1.0)).xyz;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uHalf;\nuniform float uBevel;\nuniform float uGlow;\nvarying vec3 vOther;\nvarying vec3 vSelf;')
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          vec2 reach = abs(vOther.xy) - uHalf.xy;
          bool overlap = max(reach.x, reach.y) < 0.0;
          if (overlap && abs(vSelf.z) > uHalf.z - uBevel * 1.05) discard;`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float away = length(max(reach, 0.0));
          vec3 edge = mix(vec3(1.0, 0.36, 0.24), vec3(0.9, 0.05, 0.08), clamp(away * 2.5, 0.0, 1.0));
          totalEmissiveRadiance += overlap ? edge * 0.55 * uGlow : edge * (exp(-away * 16.0) * 2.4 + exp(-away * 3.2) * 0.4) * uGlow;`);
    };
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.z = sign * Math.PI / 4;
    mesh.frustumCulled = false;
    group.add(mesh);
    return { mesh, uniforms, axis: new THREE.Vector3(1, 0, 0).applyEuler(mesh.rotation).multiplyScalar(-sign) };
  });
  return {
    group,
    slide(distance) {
      for (const b of bars) b.mesh.position.copy(b.axis).multiplyScalar(distance);
      group.updateMatrixWorld(true);
      bars[0].uniforms.uOther.value.copy(bars[1].mesh.matrixWorld).invert();
      bars[1].uniforms.uOther.value.copy(bars[0].mesh.matrixWorld).invert();
    },
    glow(v) { for (const b of bars) b.uniforms.uGlow.value = v; },
  };
}

/* NULL: a concept speaker with the same outline as a crowd capsule. */
function makeSpeaker() {
  const R = 0.667, H = 1.666;
  const weave = document.createElement('canvas');
  weave.width = weave.height = 64;
  const g = weave.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#180606';
  for (const [x, y] of [[16, 16], [48, 48]]) { g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); }
  const holes = new THREE.CanvasTexture(weave);
  holes.wrapS = holes.wrapT = THREE.RepeatWrapping;
  holes.repeat.set(22, 18);
  holes.colorSpace = THREE.SRGBColorSpace;
  holes.anisotropy = 8;

  const crimson = new THREE.MeshStandardMaterial({ color: 0xc40d17, metalness: 0.72, roughness: 0.27, emissive: RED, emissiveIntensity: 0.3 });
  const shellMat = new THREE.MeshStandardMaterial({ color: 0xd8141f, metalness: 0.6, roughness: 0.4, map: holes, bumpMap: holes, bumpScale: 1.5, emissive: RED, emissiveMap: holes, emissiveIntensity: 0.3, side: THREE.DoubleSide });
  const silver = new THREE.MeshStandardMaterial({ color: 0xece4de, metalness: 1, roughness: 0.2 });
  const black = new THREE.MeshStandardMaterial({ color: 0x2a2222, metalness: 0.55, roughness: 0.42 });
  const light = new THREE.MeshBasicMaterial({ color: 0xffd2c4 });

  const root = new THREE.Group();
  const part = (y, openY, openX = 0) => {
    const group = new THREE.Group();
    group.userData = { y, openY, openX };
    root.add(group);
    return group;
  };
  const add = (group, geometry, material, y = 0) => {
    const m = new THREE.Mesh(geometry, material);
    m.position.y = y;
    group.add(m);
    return m;
  };
  const ring = (r, t) => new THREE.TorusGeometry(r, t, 12, 72).rotateX(Math.PI / 2);
  const dome = flip => new THREE.SphereGeometry(R, 56, 24, 0, Math.PI * 2, flip ? Math.PI / 2 : 0, Math.PI / 2);
  const disc = (r, h) => new THREE.CylinderGeometry(r, r, h, 56);

  const cap = part(H / 2, 2.3);
  add(cap, dome(false), crimson);
  add(cap, disc(R * 0.99, 0.03), black, -0.015);
  add(cap, ring(0.36, 0.014), light, 0.566);
  add(cap, disc(0.2, 0.05), silver, 0.65);

  const driver = (y, openY, up) => {
    const d = part(y, openY);
    const inner = new THREE.Group();
    if (!up) inner.rotation.x = Math.PI;
    d.add(inner);
    add(inner, ring(0.54, 0.055), silver, 0.12);
    add(inner, new THREE.CylinderGeometry(0.5, 0.2, 0.22, 56, 1, true), new THREE.MeshStandardMaterial({ color: 0x4a3b3b, metalness: 0.4, roughness: 0.5, side: THREE.DoubleSide }), 0.02);
    add(inner, new THREE.SphereGeometry(0.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), silver, -0.06);
    add(inner, disc(0.36, 0.16), black, -0.15);
  };
  driver(0.58, 1.38, true);
  driver(-0.58, -1.38, false);

  const core = part(0, 0);
  add(core, disc(0.3, 0.72), silver);
  add(core, disc(0.306, 0.16), black);
  add(core, ring(0.31, 0.012), light, 0.13);
  add(core, ring(0.31, 0.012), light, -0.13);

  for (const side of [0, 1]) {
    const shell = part(0, 0, side ? -1 : 1);
    add(shell, new THREE.CylinderGeometry(R, R, H, 48, 1, true, side * Math.PI, Math.PI), shellMat);
  }

  const base = part(-H / 2, -2.3);
  add(base, dome(true), crimson);
  add(base, disc(R * 0.99, 0.03), black, 0.015);
  add(base, ring(R * 1.0, 0.018), silver, -0.05);

  const anchors = {
    dial: [cap, new THREE.Vector3(0, 0.45, 0)],
    drivers: [root.children[1], new THREE.Vector3(0, 0.1, 0)],
    shell: [root.children.find(p => p.userData.openX > 0), new THREE.Vector3(R, 0, 0)],
    mirror: [root.children.find(p => p.userData.openX < 0), new THREE.Vector3(-R, 0, 0)],
    base: [base, new THREE.Vector3(0, -0.35, 0)],
  };
  return {
    root, anchors,
    open(k, spread, tallness) {
      for (const p of root.children) {
        p.position.y = mix(p.userData.y, p.userData.openY * tallness, k);
        p.position.x = p.userData.openX * spread * k;
      }
    },
  };
}

/* The word behind the portrait: six extruded letters that can each stretch. */
function makeWord() {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.25, roughness: 0.42 });
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSelf;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSelf = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSelf;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float down = clamp(-vSelf.y, 0.0, 1.0);
        vec3 paint = mix(vec3(0.74, 0.006, 0.013), vec3(0.012, 0.0004, 0.0008), smoothstep(0.05, 0.95, down));
        diffuseColor.rgb = paint * (vSelf.z < -0.03 ? 0.42 : 1.0);`);
  };
  let pen = 0;
  const letters = WORD.map(({ advance, path }) => {
    const outline = new THREE.ShapePath();
    for (const [type, ...n] of path) {
      if (type === 'M') outline.moveTo(n[0], n[1]);
      else if (type === 'L') outline.lineTo(n[0], n[1]);
      else if (type === 'Q') outline.quadraticCurveTo(...n);
      else if (type === 'C') outline.bezierCurveTo(...n);
    }
    const geometry = new THREE.ExtrudeGeometry(outline.toShapes(), {
      depth: 0.16, curveSegments: 14, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.006, bevelSegments: 2,
    });
    geometry.translate(-advance / 2, -1, -0.172); // hang from the top edge, front face at z = 0
    const mesh = new THREE.Mesh(geometry, material);
    mesh.userData.x = pen + advance / 2;
    pen += advance;
    group.add(mesh);
    return mesh;
  });
  return { group, letters, length: pen };
}

function start(story) {
  const stage = story.querySelector('.story-stage');
  const canvas = story.querySelector('.story-canvas');
  const panels = [...story.querySelectorAll('.story-panel')];
  const shade = story.querySelector('.story-shade');
  const portrait = story.querySelector('.story-portrait');
  const labels = [...story.querySelectorAll('[data-part]')];
  const toggle = story.querySelector('.story-motion');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 820px)').matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(NIGHT);
  scene.fog = new THREE.Fog(NIGHT, 9, 27);
  scene.environment = studioLight(renderer);
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(-4, 7, 5);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 80);
  const crowd = makeCrowd(small);
  const gate = makeGate();
  const speaker = makeSpeaker();
  const halo = glowSprite(RED, 4);
  const lamp = new THREE.PointLight(RED, 14, 7, 1.6);
  scene.add(crowd.mesh, gate.group, speaker.root, halo, lamp);

  // The opening has its own scene and camera: 10 units always span the stage height.
  const front = new THREE.Scene();
  front.environment = scene.environment;
  front.environmentIntensity = 0.3;
  const word = makeWord();
  const sweep = new THREE.PointLight(0xff8a70, 15, 0, 1.4);
  const wash = new THREE.DirectionalLight(0xffffff, 1.5);
  wash.position.set(-3, 5, 9);
  front.add(word.group, sweep, wash);
  const lens = new THREE.PerspectiveCamera(28, 1, 1, 60);
  const reach = 5 / Math.tan((14 * Math.PI) / 180);
  let topEdge = 4, tall = 6, wideness = 1, intro = 0;
  const pull = word.letters.map(() => 0);

  let width = 1, height = 1, wide = true, ratio = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75);
  let shown = -1, clock = 0, last = 0, raf = 0, visible = true, paused = false;
  let turn = 0, spin = 0, dragX = null, slow = 0;
  const mouse = new THREE.Vector2(0.35, 0.1), aim = mouse.clone();
  let hover = 0, hovering = false;
  const ray = new THREE.Raycaster(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  const look = new THREE.Vector3(), spot = new THREE.Vector3();

  function resize() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    wide = width > 820 && width > height;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Copy sits on the left (or below on phones), so the subject moves off-centre.
    camera.setViewOffset(width, height, wide ? -width * 0.21 : 0, wide ? -height * 0.035 : height * 0.2, width, height);
    lens.aspect = width / height;
    lens.updateProjectionMatrix();
    const unit = 10 / height;
    topEdge = 5 - (document.querySelector('.header').offsetHeight + (wide ? 22 : 26)) * unit;
    tall = wide ? 6.35 : 4.7;
    wideness = (10 * lens.aspect * (wide ? 0.95 : 0.93)) / word.length;
    if (still.matches) request();
  }

  function poseWord(leave) {
    const box = 10 * lens.aspect;
    word.letters.forEach((letter, i) => {
      const x = (letter.userData.x - word.length / 2) * wideness;
      // Letters near the pointer stretch further.
      const close = hover * Math.max(0, 1 - Math.abs(mouse.x * box / 2 - x) / (wideness * 0.85));
      pull[i] = mix(pull[i], close, 0.12);
      const arrive = ease(clamp(intro * 1.9 - i * 0.14));
      const go = ease(clamp(leave * 1.7 - Math.abs(i - 2.5) * 0.18));
      letter.scale.set(wideness, tall * mix(0.06, 1, arrive) * (1 + pull[i] * 0.13 + go * 0.5), 3.4);
      letter.position.set(x * (1 + go * 0.25), topEdge + go * 13, go * 3);
      letter.rotation.x = go * -0.5;
    });
    sweep.position.set(mouse.x * box * 0.5, 2.5 + mouse.y * 2.5, 3.4);
    lens.position.set(mouse.x * 1.5, mouse.y * 0.7, reach);
    lens.lookAt(0, 0, 0);
    portrait.style.transform = `translate3d(calc(-50% + ${(mouse.x * -12).toFixed(1)}px), ${(leave * 108).toFixed(2)}%, 0) scale(${(1.015 + leave * 0.12).toFixed(3)})`;
  }

  function scrolled() {
    const box = story.getBoundingClientRect();
    return clamp(-box.top / Math.max(1, box.height - height));
  }

  function pose(p, enter) {
    const lift = span(p, 0, 0.24);
    const fall = span(p, 0.2, 0.4);
    const meet = span(p, 0.3, 0.47);
    const leave = span(p, 0.6, 0.72);
    const grow = span(p, 0.6, 0.76);
    const open = span(p, 0.76, 0.86) * (1 - span(p, 0.93, 0.995));
    const back = wide ? 1 : mix(1.42, 1.62, open);

    crowd.mesh.visible = fall < 1;
    if (crowd.mesh.visible) {
      let push = 0;
      if (hover > 0.01) {
        ray.setFromCamera(mouse, camera);
        if (ray.ray.intersectPlane(floor, hit)) push = hover * (1 - fall);
      }
      crowd.update(clock, hit, push, fall);
    }

    crowd.mesh.position.y = (enter - 1) * 7;
    const y = mix(0.25 + Math.sin(clock * 0.9) * 0.08 + lift * 1.5, 0, fall) + (enter - 1) * 6;
    const size = mix(mix(0.42, 0.5, meet), 1, grow);
    speaker.root.position.set(0, y, 0);
    speaker.root.scale.setScalar(size);
    speaker.root.rotation.set(0.06 * grow, 0.5 + clock * 0.22 * (1 - open * 0.8) + turn, mix(0, 0.16, grow) * (1 - open));
    speaker.open(open, wide ? 1.35 : 0.95, wide ? 1 : 0.76);

    halo.position.set(0, y, -0.8);
    halo.scale.setScalar(mix(3.4, 7.5, grow) * (1 - open * 0.25));
    halo.material.opacity = mix(0.8, 0.42, grow);
    lamp.position.set(0, y, 0.9);
    lamp.intensity = mix(14, 0, fall);

    gate.group.visible = meet > 0 && leave < 1;
    if (gate.group.visible) {
      gate.group.rotation.set(0.12, mix(-0.75, -0.3, meet) + Math.sin(clock * 0.4) * 0.12 + leave * 0.9, 0);
      gate.glow(span(p, 0.4, 0.48) * (1 - leave));
      gate.slide(mix(11, 0, meet) - leave * 14);
    }

    const rise = mix(4.4, 2.9, lift);
    camera.position.set(
      mix(-1.6, 0, fall) + (mouse.x - 0.35) * 0.35 * (1 - open),
      mix(rise, 0.2, fall),
      mix(mix(9.6, 7.6, lift), mix(mix(11, 9.2, grow), 12.2, open), fall) * (fall > 0 ? mix(1, back, fall) : 1),
    );
    look.set(0, mix(y * 0.55 - 0.15, 0, fall), 0);
    camera.lookAt(look);
    return open;
  }

  function overlay(p, open, leave, enter) {
    const weights = [1 - span(leave, 0, 0.45), span(enter, 0.6, 1) * (1 - span(p, 0.2, 0.28)), span(p, 0.38, 0.46) * (1 - span(p, 0.6, 0.66)), span(p, 0.72, 0.79)];
    panels.forEach((panel, i) => {
      panel.style.opacity = weights[i].toFixed(3);
      panel.classList.toggle('is-on', weights[i] > 0.5);
      panel.style.transform = still.matches ? '' : `translateY(${((1 - weights[i]) * 18).toFixed(1)}px)`;
    });
    const show = clamp((open - 0.75) * 4);
    for (const label of labels) {
      label.style.opacity = show.toFixed(2);
      if (!show) continue;
      const [group, offset] = speaker.anchors[label.dataset.part];
      group.localToWorld(spot.copy(offset)).project(camera);
      if (label.dataset.part === 'shell') {
        // The halves swap sides as the speaker turns: label the right-hand one, hide it edge-on.
        const [twin, edge] = speaker.anchors.mirror;
        twin.localToWorld(look.copy(edge)).project(camera);
        const gap = Math.abs(look.x - spot.x);
        if (look.x > spot.x) spot.copy(look);
        label.style.opacity = (show * clamp((gap - 0.28) * 8)).toFixed(2);
      }
      const x = (spot.x * 0.5 + 0.5) * width, y = (0.5 - spot.y * 0.5) * height;
      label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    }
  }

  function draw(total) {
    const leave = span(total, 0.03, OPENING), enter = span(total, 0.08, OPENING + 0.02);
    const p = clamp((total - OPENING) / (1 - OPENING));
    const open = pose(p, enter);
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    overlay(p, open, leave, enter);
    renderer.autoClear = true;
    scene.fog.far = mix(9.5, 27, enter);
    crowd.mesh.visible = crowd.mesh.visible && enter > 0;
    speaker.root.visible = halo.visible = enter > 0;
    renderer.render(scene, camera);
    if (leave < 1) {
      poseWord(leave);
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(front, lens);
    }
    shade.style.opacity = wide ? enter * (1 - span(p, 0.4, 0.5) * 0.6) : 1;
    toggle.style.visibility = enter > 0.5 ? '' : 'hidden'; // nothing loops during the portrait
    portrait.style.visibility = leave < 1 ? '' : 'hidden';
  }

  function frame(now) {
    raf = 0;
    const gap = Math.min(100, now - (last || now)), dt = Math.min(0.05, gap / 1000);
    last = now;
    const target = scrolled();
    if (still.matches) {
      intro = 1;
      draw(STILLS[target < 0.13 ? 0 : target < 0.4 ? 1 : target < 0.76 ? 2 : 3]);
      return;
    }
    if (!paused) clock += dt;
    intro = Math.min(1, intro + dt * 0.62);
    shown = shown < 0 ? target : mix(target, shown, Math.exp(-dt * 9));
    mouse.lerp(aim, 1 - Math.exp(-dt * 7));
    hover = mix(hovering ? 1 : 0, hover, Math.exp(-dt * 5));
    if (dragX === null) { turn += spin * dt; spin *= Math.exp(-dt * 2.4); }
    draw(shown);
    // Drop resolution once or twice on devices that cannot keep up.
    slow = gap > 26 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 45 && ratio > 0.8) { ratio = Math.max(0.75, ratio * 0.75); slow = 0; resize(); }
    request();
  }
  function request() {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
  }

  const place = event => {
    const box = stage.getBoundingClientRect();
    aim.set(((event.clientX - box.left) / width) * 2 - 1, 1 - ((event.clientY - box.top) / height) * 2);
  };
  stage.addEventListener('pointermove', event => {
    place(event);
    hovering = true;
    if (dragX !== null) {
      const move = (event.clientX - dragX) * 0.009;
      turn += move;
      spin = clamp(move * 40, -7, 7);
      dragX = event.clientX;
    }
  }, { passive: true });
  canvas.addEventListener('pointerdown', event => { place(event); hovering = true; dragX = event.clientX; spin = 0; stage.classList.add('is-dragging'); });
  const release = () => { dragX = null; stage.classList.remove('is-dragging'); };
  addEventListener('pointerup', event => { release(); if (event.pointerType !== 'mouse') hovering = false; });
  addEventListener('pointercancel', () => { release(); hovering = false; });
  stage.addEventListener('pointerleave', () => { hovering = false; });

  // Keyboard users who tab to a link in a later scene are taken to that scene.
  panels.forEach((panel, i) => panel.addEventListener('focusin', () => {
    if (panel.classList.contains('is-on')) return;
    const top = story.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + STILLS[i] * (story.offsetHeight - height), behavior: 'instant' });
  }));

  toggle.hidden = still.matches;
  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.textContent = paused ? 'Play motion' : 'Pause motion';
    document.documentElement.classList.toggle('motion-paused', paused);
  });

  story.classList.add('is-live');
  resize();
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting;
    document.documentElement.classList.toggle('story-active', visible);
    last = 0;
    request();
  }).observe(story);
  document.addEventListener('visibilitychange', () => { last = 0; request(); });
  addEventListener('scroll', request, { passive: true });
  still.addEventListener('change', () => { toggle.hidden = still.matches; request(); });
  canvas.addEventListener('webglcontextlost', () => { visible = false; story.classList.remove('is-live'); });
  if (scrolled() > 0.05 || still.matches) intro = 1;
  draw(STILLS[0]);
  request();
}

const story = document.getElementById('story');
if (story) {
  try { start(story); } catch (error) {
    // Without WebGL the panels stay as ordinary stacked sections.
    story.classList.remove('is-live');
    console.info('3D story unavailable:', error.message);
  }
}
