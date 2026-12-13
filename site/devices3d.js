// 家里的设备 in 3D (three.js), loaded by devices.js the first time a card comes near. Each model is drawn on a canvas
// over the card's SVG drawing (which stays, hidden, for its size, and shows instead when there is no WebGL).
// - 灯光同步: the living room, cut open like a doll's house: the TV on the back wall with the strip of light round it
//   (a ring of the picture's colours, running slowly round the screen), a light bar either side of it, the console with
//   a strip under it, the coffee table, the sofa with a strip behind it and a floor lamp beside it, two Zigbee bridges.
//   The house's lights follow the screen a moment later; all of it drifts slowly through the colours and breathes.
// - 震动反馈: the vest, its shell curved round the body, armour plates, sixteen hex motors that pulse out from the core
//   on the sternum, two beats like a heart.
// Both lean after the mouse like the board does (and sway by themselves under a finger); they swing in the first time
// they come into view, and draw only while they are on screen.
import * as THREE from './vendor/three.module.min.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PAL = ['#ffb35c', '#ff6f86', '#9277ff', '#45b6ff', '#4fd6a2'].map(c => new THREE.Color(c));
const CYCLE = 30;   // seconds round the colours
const RING = 0.3;   // how much of the cycle the ring round the screen spans at once

// where in the cycle (0 to 1, wrapping) → a colour, eased between the five
function hue(t, out = new THREE.Color()) {
  const f = (((t % 1) + 1) % 1) * PAL.length, i = Math.floor(f), k = f - i, s = k * k * (3 - 2 * k);
  return out.copy(PAL[i]).lerp(PAL[(i + 1) % PAL.length], s);
}
const PAL_GLSL = `
uniform vec3 uPal[5];
vec3 pal(float t) {
  t = fract(t) * 5.0; float i = floor(t); float k = t - i; k = k * k * (3.0 - 2.0 * k);
  vec3 a = uPal[0], b = uPal[1];
  for (int j = 0; j < 5; j++) { if (float(j) == i) { a = uPal[j]; b = uPal[j == 4 ? 0 : j + 1]; } }
  return mix(a, b, k);
}`;
const VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

// ---- shapes ----
function roundedRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  r = Math.max(0.0005, Math.min(r, w / 2, h / 2));
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
const cache = new Map();
// a box, w × h × d, its edges rounded by b (soft for cushions, small for wood)
function rbox(w, h, d, b = 0.02) {
  const key = [w, h, d, b].join();
  if (cache.has(key)) return cache.get(key);
  b = Math.min(b, w * 0.45, h * 0.45, d * 0.45);
  const depth = Math.max(d - 2 * b, 0.0005);
  const g = new THREE.ExtrudeGeometry(roundedRect(w - 2 * b, h - 2 * b, b * 0.8), { depth, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 5 });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  cache.set(key, g);
  return g;
}
function put(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  parent.add(m);
  return m;
}
const std = (color, roughness = 0.8, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const glowMat = () => new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveIntensity: 1.15, roughness: 1 });
// a soft dark patch on the floor under something (no real shadows: cheaper, and softer)
let blobTex;
function blob(parent, w, d, x, z, opacity = 0.55) {
  if (!blobTex) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(0.55, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    blobTex = new THREE.CanvasTexture(c);
  }
  const m = put(parent, new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity, depthWrite: false }), x, 0.004, z, -Math.PI / 2);
  m.renderOrder = 1;
  return m;
}
// reflections for the metal: a small room of soft lights, blurred
function environment(renderer, warm = '#ff8a5c') {
  const env = new THREE.Scene();
  env.background = new THREE.Color('#0a0a0c');
  const panel = (color, intensity, w, h, x, y, z, ry = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); m.rotation.z += ry; env.add(m);
  };
  panel('#ffffff', 3, 4, 2, -3, 4, 4);
  panel('#cfd8ff', 1.2, 6, 2, 4, 1, 3);
  panel(warm, 2.5, 3, 5, 0, 1, -5);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(env, 0.04).texture;
  pm.dispose();
  return tex;
}

// ---- 灯光同步: the living room ----
function buildRoom(scene, camera, renderer) {
  const room = new THREE.Group();
  scene.add(room);
  scene.environment = environment(renderer, '#9a8cff');
  scene.add(new THREE.AmbientLight('#8c8aa0', 0.55));
  const key = new THREE.DirectionalLight('#ffe9d2', 1.1); key.position.set(4, 7, 5); scene.add(key);
  const fillL = new THREE.DirectionalLight('#b8c0ff', 0.35); fillL.position.set(-6, 3, 6); scene.add(fillL);
  const X = 6.4, Z = 4.8, H = 2.9;
  const mats = {
    wall: std('#3b393f', 0.95), wallL: std('#333137', 0.95), cap: std('#4a484e', 0.9),
    wood: std('#5d4636', 0.55), woodDark: std('#3d2e24', 0.6), oak: std('#7a5c44', 0.5),
    fabric: std('#3e414a', 1), cushion: std('#4a4d57', 1), pillow: std('#8b6b4e', 1),
    metal: std('#1b1b1f', 0.35, 0.7), black: std('#0b0b0d', 0.3, 0.4), white: std('#e9e5dd', 0.45),
    rug: std('#2f2b34', 1), paper: std('#d9d1c3', 0.9), red: std('#8a3d33', 0.8), leaf: std('#3f5a3a', 0.9), pot: std('#c9bfae', 0.7),
  };
  // the floor: boards
  const fc = document.createElement('canvas'); fc.width = fc.height = 512;
  const g = fc.getContext('2d');
  for (let row = 0; row < 8; row++) {
    let x = -((row * 97) % 180);
    while (x < 512) {
      const len = 180 + ((row * 53 + x) % 140), l = 26 + ((row * 7 + Math.round(x)) % 9);
      g.fillStyle = `hsl(26 22% ${l * 0.42}%)`; g.fillRect(x, row * 64, len, 64);
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x, row * 64, 2, 64); g.fillRect(x, row * 64, len, 2);
      x += len;
    }
  }
  const floorTex = new THREE.CanvasTexture(fc);
  floorTex.colorSpace = THREE.SRGBColorSpace; floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(2.4, 1.8);
  floorTex.anisotropy = 4; floorTex.rotation = 0;
  put(room, new THREE.BoxGeometry(X, 0.14, Z), [std('#151517', 0.9), std('#151517', 0.9), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.62 }), std('#151517'), std('#121214'), std('#121214')], 0, -0.07, 0);
  // the walls at the back and on the left (the front ones cut away), their tops, a skirting board
  put(room, new THREE.BoxGeometry(X + 0.12, H, 0.12), mats.wall, -0.06, H / 2, -Z / 2 - 0.06);
  put(room, new THREE.BoxGeometry(0.12, H, Z), mats.wallL, -X / 2 - 0.06, H / 2, 0);
  put(room, new THREE.BoxGeometry(X, 0.08, 0.02), mats.cap, 0, 0.04, -Z / 2 + 0.01);
  put(room, new THREE.BoxGeometry(0.02, 0.08, Z), mats.cap, -X / 2 + 0.01, 0.04, 0);
  // a frame on the left wall, a shelf with a plant and books
  put(room, rbox(0.05, 0.9, 0.66, 0.01), mats.black, -X / 2 + 0.03, 1.65, 0.9);
  put(room, new THREE.PlaneGeometry(0.58, 0.82), std('#3b3a45', 0.9), -X / 2 + 0.06, 1.65, 0.9, 0, Math.PI / 2);
  put(room, rbox(0.22, 0.04, 1.0, 0.01), mats.oak, -X / 2 + 0.11, 1.42, -1.1);
  put(room, new THREE.CylinderGeometry(0.07, 0.06, 0.14, 16), mats.pot, -X / 2 + 0.12, 1.51, -1.45);
  put(room, new THREE.SphereGeometry(0.13, 12, 10), mats.leaf, -X / 2 + 0.12, 1.66, -1.45);
  [[-0.95, '#6b4a3a'], [-0.88, '#3a4d5c'], [-0.81, '#8c7a5a']].forEach(([z, c], i) => put(room, rbox(0.16, 0.24 - i * 0.02, 0.06, 0.005), std(c, 0.8), -X / 2 + 0.12, 1.56 - i * 0.01, z));

  const TVX = 0.15, TVY = 1.55, WALLZ = -Z / 2;
  const TVW = 1.76, TVH = 1.0;
  // the console: floating, three drawers, a strip of light under it; the soundbar and a bridge on top
  const con = new THREE.Group(); con.position.set(TVX, 0, WALLZ + 0.24); room.add(con);
  put(con, rbox(2.5, 0.42, 0.44, 0.015), mats.wood, 0, 0.44, 0);
  [-0.82, 0, 0.82].forEach(x => put(con, rbox(0.8, 0.36, 0.02, 0.006), mats.woodDark, x, 0.44, 0.225));
  [-0.82, 0, 0.82].forEach(x => put(con, rbox(0.22, 0.012, 0.012, 0.003), mats.metal, x, 0.56, 0.24));
  const strip = glowMat();
  put(con, new THREE.BoxGeometry(2.36, 0.01, 0.02), strip, 0, 0.225, 0.18);
  put(con, rbox(1.05, 0.07, 0.11, 0.02), mats.black, 0, 0.69, 0.05);
  put(con, rbox(0.17, 0.035, 0.17, 0.015), mats.white, 1.02, 0.672, 0.02);
  const led1 = new THREE.MeshBasicMaterial({ color: '#8ff0bd' });
  put(con, new THREE.SphereGeometry(0.012, 8, 6), led1, 1.02, 0.692, 0.105);
  blob(room, 2.9, 0.9, TVX, WALLZ + 0.3, 0.6);
  // the TV on the wall, its picture, and behind it the ring of light on the wall
  put(room, rbox(TVW, TVH, 0.05, 0.012), mats.black, TVX, TVY, WALLZ + 0.035);
  const uniforms = { uPal: { value: PAL }, uPhase: { value: 0 }, uGain: { value: 1 } };
  const screen = new THREE.ShaderMaterial({
    uniforms, vertexShader: VERT, fragmentShader: `${PAL_GLSL}
      uniform float uPhase; uniform float uGain; varying vec2 vUv;
      void main() {
        vec2 uv = vUv;
        vec3 sky = mix(pal(uPhase + ${RING / 2}), pal(uPhase), uv.x);
        sky = mix(sky, pal(uPhase + ${RING / 4}), smoothstep(.45, 1., uv.y) * .6);
        sky *= .45 + .7 * uv.y;
        float sun = smoothstep(.085, .07, distance(uv * vec2(1.76, 1.), vec2(.66 * 1.76, .6)));
        sky = mix(sky, vec3(1., .95, .88), sun * .7);
        float h1 = .36 + .05 * sin(uv.x * 8. + 1.) + .025 * sin(uv.x * 21.);
        float h2 = .2 + .04 * sin(uv.x * 6. + 2.5) + .02 * sin(uv.x * 17. + 1.);
        vec3 c = mix(sky, sky * .32, step(uv.y, h1));
        c = mix(c, vec3(.01), step(uv.y, h2) * .92);
        float fig = step(abs(uv.x - .605), .005) * step(h1 - .01, uv.y) * step(uv.y, h1 + .08);
        c = mix(c, vec3(.01), fig);
        gl_FragColor = vec4(c * uGain, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  put(room, new THREE.PlaneGeometry(TVW - 0.05, TVH - 0.05), screen, TVX, TVY, WALLZ + 0.062);
  const HALO_W = 3.4, HALO_H = 2.3;
  const halo = new THREE.ShaderMaterial({
    uniforms: { ...uniforms, uSize: { value: new THREE.Vector2(HALO_W, HALO_H) }, uTv: { value: new THREE.Vector2(TVW / 2 - 0.08, TVH / 2 - 0.08) } },
    vertexShader: VERT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    fragmentShader: `${PAL_GLSL}
      uniform float uPhase; uniform float uGain; uniform vec2 uSize; uniform vec2 uTv; varying vec2 vUv;
      void main() {
        vec2 p = (vUv - .5) * uSize;
        vec2 q = abs(p) - uTv;
        float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.);
        float a = atan(p.y / uTv.y, p.x / uTv.x) / 6.2831853;
        float g = exp(-max(d, 0.) * 4.2) * smoothstep(-.02, .06, d);
        g *= smoothstep(.5, .32, abs(vUv.x - .5)) * smoothstep(.5, .3, abs(vUv.y - .5));
        gl_FragColor = vec4(pal(uPhase + ${RING} * a) * g * 1.25 * uGain, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  put(room, new THREE.PlaneGeometry(HALO_W, HALO_H), halo, TVX, TVY, WALLZ + 0.004).renderOrder = 2;
  // the light bars either side of the TV, on the floor
  const bars = [-1, 1].map(side => {
    const g2 = new THREE.Group(); g2.position.set(TVX + side * 1.62, 0, WALLZ + 0.42); room.add(g2);
    put(g2, new THREE.CylinderGeometry(0.09, 0.1, 0.025, 24), mats.metal, 0, 0.013, 0);
    put(g2, new THREE.CylinderGeometry(0.008, 0.008, 0.1, 8), mats.metal, 0, 0.07, 0);
    const mat = glowMat();
    put(g2, new THREE.CapsuleGeometry(0.03, 1.15, 4, 12), mat, 0, 0.72, 0);
    blob(room, 0.5, 0.5, TVX + side * 1.62, WALLZ + 0.42, 0.5);
    return mat;
  });
  // the rug, the coffee table (a strip under its shelf), a book, a cup, a plant
  put(room, rbox(3.0, 2.1, 0.012, 0.004), mats.rug, TVX, 0.006, 0.0, -Math.PI / 2);
  const tab = new THREE.Group(); tab.position.set(TVX, 0, -0.05); room.add(tab);
  put(tab, rbox(1.3, 0.05, 0.7, 0.02), mats.oak, 0, 0.42, 0);
  put(tab, rbox(1.16, 0.03, 0.58, 0.01), mats.woodDark, 0, 0.14, 0);
  [[-0.58, -0.28], [0.58, -0.28], [-0.58, 0.28], [0.58, 0.28]].forEach(([x, z]) => put(tab, new THREE.CylinderGeometry(0.018, 0.014, 0.4, 10), mats.metal, x, 0.2, z));
  const tabStrip = glowMat();
  put(tab, new THREE.BoxGeometry(1.0, 0.008, 0.012), tabStrip, 0, 0.122, 0.26);
  put(tab, rbox(0.34, 0.04, 0.24, 0.006), mats.red, -0.3, 0.465, 0.05, 0, 0.2);
  put(tab, rbox(0.3, 0.03, 0.22, 0.006), mats.paper, -0.29, 0.5, 0.04, 0, 0.1);
  put(tab, new THREE.CylinderGeometry(0.04, 0.035, 0.09, 16), mats.white, 0.28, 0.49, -0.08);
  put(tab, new THREE.CylinderGeometry(0.06, 0.05, 0.1, 16), mats.pot, 0.42, 0.5, 0.15);
  put(tab, new THREE.SphereGeometry(0.09, 12, 10), mats.leaf, 0.42, 0.62, 0.15);
  blob(room, 1.6, 1.0, TVX, -0.05, 0.55);
  // the sofa, its back to us: frame, seat and back cushions, arms, legs, a pillow; a strip of light along its foot
  const sofa = new THREE.Group(); sofa.position.set(TVX, 0, 1.42); room.add(sofa);
  put(sofa, rbox(2.6, 0.3, 0.98, 0.05), mats.fabric, 0, 0.27, 0);
  [-0.8, 0, 0.8].forEach(x => put(sofa, rbox(0.79, 0.17, 0.74, 0.06), mats.cushion, x, 0.5, -0.07));
  put(sofa, rbox(2.6, 0.56, 0.24, 0.06), mats.fabric, 0, 0.66, 0.37);
  [-0.8, 0, 0.8].forEach(x => put(sofa, rbox(0.78, 0.44, 0.18, 0.07), mats.cushion, x, 0.8, 0.2, -0.14));
  [-1, 1].forEach(s => put(sofa, rbox(0.22, 0.5, 0.98, 0.07), mats.fabric, s * 1.19, 0.47, 0));
  [[-1.2, -0.4], [1.2, -0.4], [-1.2, 0.42], [1.2, 0.42]].forEach(([x, z]) => put(sofa, new THREE.CylinderGeometry(0.025, 0.02, 0.12, 8), mats.metal, x, 0.06, z));
  put(sofa, rbox(0.4, 0.38, 0.12, 0.06), mats.pillow, -0.9, 0.72, 0.05, -0.25, 0.35, 0.1);
  const sofaStrip = glowMat();
  put(sofa, new THREE.BoxGeometry(2.4, 0.012, 0.015), sofaStrip, 0, 0.125, 0.5);
  blob(room, 3.1, 1.4, TVX, 1.42, 0.6);
  // the floor lamp beside the sofa: a round base, a pole, a shade lit from inside
  const lamp = new THREE.Group(); lamp.position.set(TVX + 1.72, 0, 1.55); room.add(lamp);
  put(lamp, new THREE.CylinderGeometry(0.15, 0.17, 0.03, 28), mats.metal, 0, 0.015, 0);
  put(lamp, new THREE.CylinderGeometry(0.011, 0.011, 1.45, 8), mats.metal, 0, 0.75, 0);
  const shadeMat = new THREE.MeshStandardMaterial({ color: '#8f8472', emissive: '#fff', emissiveIntensity: 0.3, roughness: 1, side: THREE.DoubleSide });
  put(lamp, new THREE.CylinderGeometry(0.17, 0.25, 0.32, 32, 1, true), shadeMat, 0, 1.5, 0);
  const bulb = glowMat();
  put(lamp, new THREE.SphereGeometry(0.05, 12, 8), bulb, 0, 1.43, 0);
  blob(room, 0.55, 0.55, TVX + 1.72, 1.55, 0.5);
  // the side table on the other side, with the second bridge
  const side = new THREE.Group(); side.position.set(TVX - 1.75, 0, 1.45); room.add(side);
  put(side, new THREE.CylinderGeometry(0.24, 0.24, 0.04, 28), mats.oak, 0, 0.5, 0);
  put(side, new THREE.CylinderGeometry(0.03, 0.05, 0.48, 10), mats.metal, 0, 0.25, 0);
  put(side, new THREE.CylinderGeometry(0.14, 0.15, 0.02, 24), mats.metal, 0, 0.01, 0);
  put(side, rbox(0.16, 0.035, 0.16, 0.015), mats.white, 0.02, 0.538, 0);
  const led2 = new THREE.MeshBasicMaterial({ color: '#8ff0bd' });
  put(side, new THREE.SphereGeometry(0.012, 8, 6), led2, 0.02, 0.558, 0.082);
  blob(room, 0.6, 0.6, TVX - 1.75, 1.45, 0.45);
  // the cove along the top of both walls
  const cove = glowMat();
  put(room, new THREE.BoxGeometry(X, 0.025, 0.03), cove, 0, H - 0.08, WALLZ + 0.03);
  put(room, new THREE.BoxGeometry(0.03, 0.025, Z), cove, -X / 2 + 0.03, H - 0.08, 0);
  // the lights themselves (what lights the room): round the TV, the bars, under the console, the table, the sofa, the lamp
  const pl = (x, y, z, intensity, distance = 0) => { const l = new THREE.PointLight('#fff', intensity, distance, 2); l.position.set(x, y, z); room.add(l); return l; };
  const L = {
    ringL: pl(TVX - 1.05, TVY, WALLZ + 0.25, 1.6), ringR: pl(TVX + 1.05, TVY, WALLZ + 0.25, 1.6), ringT: pl(TVX, TVY + 0.75, WALLZ + 0.25, 1.2),
    barL: pl(TVX - 1.62, 0.9, WALLZ + 0.55, 1.4), barR: pl(TVX + 1.62, 0.9, WALLZ + 0.55, 1.4),
    con: pl(TVX, 0.12, WALLZ + 0.55, 0.9), tab: pl(TVX, 0.1, 0.2, 0.6), sofa: pl(TVX, 0.12, 2.15, 1.1), lamp: pl(TVX + 1.72, 1.4, 1.55, 1.4),
  };
  // the Zigbee mesh between the two bridges and the lamps: faint, a dash running along it
  const meshPts = [new THREE.Vector3(TVX + 1.02, 0.7, WALLZ + 0.26), new THREE.Vector3(TVX - 0.2, 2.3, 0.5), new THREE.Vector3(TVX - 1.73, 0.56, 1.45)];
  const curve = new THREE.QuadraticBezierCurve3(...meshPts);
  const meshLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)), new THREE.LineDashedMaterial({ color: '#8ff0bd', dashSize: 0.05, gapSize: 0.1, transparent: true, opacity: 0.35 }));
  meshLine.computeLineDistances(); room.add(meshLine);

  camera.fov = 30; camera.position.set(8.6, 6.8, 9.9); camera.lookAt(0.05, 0.95, -0.2); camera.updateProjectionMatrix();
  const c = new THREE.Color(), warm = new THREE.Color('#ffd9a8');
  const set = (light, mat, t, k = 1, gain = 1) => { hue(t, c); if (light) { light.color.copy(c); light.intensity = light.userData.base * k * gain; } if (mat) { mat.emissive.copy(c); } };
  Object.values(L).forEach(l => { l.userData.base = l.intensity; });
  return {
    pivot: room, swing: { yaw: 0.22, pitch: 0.07 },
    update(t, card) {
      const p = t / CYCLE, breath = 0.86 + 0.14 * Math.sin(t * 2 * Math.PI / 9), b2 = 0.86 + 0.14 * Math.sin(t * 2 * Math.PI / 9 + 2);
      uniforms.uPhase.value = p;
      uniforms.uGain.value = breath;
      set(L.ringL, null, p + RING / 2, breath); set(L.ringR, null, p, breath); set(L.ringT, null, p + RING / 4, breath);
      set(L.barL, bars[0], p + RING / 2 - 0.02, b2); set(L.barR, bars[1], p - 0.02, b2);
      set(L.con, strip, p - RING / 4 - 0.02, breath); set(L.tab, tabStrip, p - RING / 4 - 0.05, b2); set(L.sofa, sofaStrip, p - RING / 4 - 0.08, b2);
      hue(p + RING / 2 - 0.06, c).lerp(warm, 0.45); L.lamp.color.copy(c); L.lamp.intensity = L.lamp.userData.base * b2; shadeMat.emissive.copy(c); bulb.emissive.copy(c);
      cove.emissive.copy(hue(p + RING / 4 - 0.07, c)); cove.emissiveIntensity = 0.9 * breath;
      const blink = (t % 2.4) / 2.4 < 0.12 ? 1 : 0.35;
      led1.color.setRGB(0.56 * blink, 0.94 * blink, 0.74 * blink); led2.color.copy(led1.color);
      meshLine.material.opacity = 0.22 + 0.13 * Math.sin(t * 2);
      if (card && (card._n = (card._n || 0) + 1) % 6 === 0) card.style.setProperty('--lc', `#${hue(p + RING / 4, c).getHexString(THREE.SRGBColorSpace)}`);
    },
  };
}

// ---- 震动反馈: the vest ----
// The outlines are the drawing's (px in the SVG, the vest's middle at x 360): a list of path commands, made points.
const px = (x, y) => new THREE.Vector2((x - 360) / 100, -(y - 200) / 100);
function trace(cmds, mirror = false) {
  const out = []; let cur = null;
  const P = (x, y) => (mirror ? px(720 - x, y) : px(x, y));
  for (const [op, ...a] of cmds) {
    if (op === 'M' || op === 'L') { cur = [a[0], a[1]]; out.push(P(...cur)); }
    else if (op === 'H') { cur = [a[0], cur[1]]; out.push(P(...cur)); }
    else if (op === 'V') { cur = [cur[0], a[0]]; out.push(P(...cur)); }
    else if (op === 'Q') { const [x0, y0] = cur; for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t; out.push(P(u * u * x0 + 2 * u * t * a[0] + t * t * a[2], u * u * y0 + 2 * u * t * a[1] + t * t * a[3])); } cur = [a[2], a[3]]; }
    else if (op === 'C') { const [x0, y0] = cur; for (let i = 1; i <= 14; i++) { const t = i / 14, u = 1 - t; out.push(P(u ** 3 * x0 + 3 * u * u * t * a[0] + 3 * u * t * t * a[2] + t ** 3 * a[4], u ** 3 * y0 + 3 * u * u * t * a[1] + 3 * u * t * t * a[3] + t ** 3 * a[5])); } cur = [a[4], a[5]]; }
  }
  return out;
}
const SHELL = [['M', 360, 142], ['L', 385, 56], ['Q', 387, 50, 394, 50], ['L', 414, 50], ['Q', 421, 50, 422, 57], ['C', 425, 94, 442, 118, 468, 130], ['Q', 475, 133, 475, 141],
  ['L', 471, 250], ['Q', 467, 300, 465, 334], ['Q', 463, 342, 455, 344], ['Q', 410, 352, 360, 353]];
const PAD = [['M', 389, 58], ['Q', 389, 54, 394, 54], ['H', 414], ['Q', 419, 54, 420, 59], ['L', 423, 90], ['Q', 423, 95, 418, 95], ['H', 395], ['Q', 390, 95, 389, 90]];
const CHEST = [['M', 370, 152], ['Q', 370, 140, 380, 132], ['L', 392, 124], ['Q', 398, 120, 406, 121], ['L', 442, 128], ['Q', 452, 131, 456, 140], ['L', 458, 206], ['Q', 458, 214, 450, 215], ['L', 378, 219], ['Q', 370, 219, 370, 211]];
const AB1 = [['M', 370, 229], ['Q', 370, 225, 375, 225], ['L', 452, 222], ['Q', 458, 222, 458, 228], ['L', 457, 262], ['Q', 457, 268, 451, 268], ['L', 376, 270], ['Q', 370, 270, 370, 264]];
const AB2 = [['M', 370, 281], ['Q', 370, 277, 375, 277], ['L', 451, 275], ['Q', 457, 275, 457, 281], ['L', 455, 318], ['Q', 454, 326, 446, 327], ['L', 378, 330], ['Q', 370, 330, 370, 323]];
const BELT = [['M', 360, 342], ['Q', 410, 341, 456, 335], ['L', 457, 344], ['Q', 410, 353, 360, 354]];
const NODES = [[392, 156], [428, 152], [392, 192], [430, 190], [396, 246], [432, 245], [396, 302], [432, 300]];
const R = 1.35;   // the body's curve
// wrap a flat piece round the body: x along the curve, z out from it
function bend(geo, z0 = 0) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i) + z0, a = x / R;
    p.setXYZ(i, (R + z) * Math.sin(a), p.getY(i), (R + z) * Math.cos(a) - R);
  }
  geo.computeVertexNormals();
  return geo;
}
const onBody = (x, y, z) => { const a = x / R; return [new THREE.Vector3((R + z) * Math.sin(a), y, (R + z) * Math.cos(a) - R), a]; };
function slab(points, depth, bevel, z0) {
  const shape = new THREE.Shape(points);
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: 3, curveSegments: 6, steps: 1 });
  // more columns across, so it bends smoothly
  return bend(subdivideX(g), z0);
}
// ExtrudeGeometry's faces are long and thin across the front: cut the front and back into strips so the bend is round
function subdivideX(geo) {
  const g = geo.toNonIndexed(), p = g.attributes.position, out = [];
  const tri = (a, b, c, depth) => {
    const l = Math.max(Math.abs(a.x - b.x), Math.abs(b.x - c.x), Math.abs(a.x - c.x));
    if (depth > 5 || l < 0.12) { out.push(a, b, c); return; }
    const ab = a.clone().lerp(b, 0.5), bc = b.clone().lerp(c, 0.5), ca = c.clone().lerp(a, 0.5);
    tri(a, ab, ca, depth + 1); tri(ab, b, bc, depth + 1); tri(ca, bc, c, depth + 1); tri(ab, bc, ca, depth + 1);
  };
  for (let i = 0; i < p.count; i += 3) tri(new THREE.Vector3().fromBufferAttribute(p, i), new THREE.Vector3().fromBufferAttribute(p, i + 1), new THREE.Vector3().fromBufferAttribute(p, i + 2), 0);
  // shared corners made one again, so the normals are smooth across the strips (not a facet each)
  const at = new Map(), pos = [], index = [];
  for (const v of out) {
    const k = `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`;
    let i = at.get(k);
    if (i === undefined) { i = pos.length / 3; at.set(k, i); pos.push(v.x, v.y, v.z); }
    index.push(i);
  }
  const ng = new THREE.BufferGeometry();
  ng.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  ng.setIndex(index);
  return ng;
}
const both = cmds => [trace(cmds), trace(cmds, true).reverse()];
function buildVest(scene, camera, renderer) {
  const vest = new THREE.Group();
  scene.add(vest);
  scene.environment = environment(renderer, '#ff7a4d');
  scene.add(new THREE.AmbientLight('#9aa0b8', 0.25));
  const key = new THREE.DirectionalLight('#ffffff', 1.6); key.position.set(-3, 4, 5); scene.add(key);
  const rimR = new THREE.DirectionalLight('#ff7a4d', 3.2); rimR.position.set(5, 1.5, -3); scene.add(rimR);
  const rimL = new THREE.DirectionalLight('#ff7a4d', 2.2); rimL.position.set(-5, 0.5, -3); scene.add(rimL);
  const fill = new THREE.DirectionalLight('#8fa2ff', 0.35); fill.position.set(0, -4, 4); scene.add(fill);
  const mats = {
    shell: std('#1e1f24', 0.82, 0.12), plate: std('#41444d', 0.32, 0.75), pad: std('#2a2c32', 0.9, 0.05),
    belt: std('#121317', 0.7, 0.2), spine: std('#101114', 0.5, 0.5), housing: std('#16171b', 0.28, 0.8), metal: std('#5c5f68', 0.3, 0.9),
  };
  // the shell: the whole outline, both halves
  const half = trace(SHELL), other = trace(SHELL, true).reverse();
  put(vest, slab([...half, ...other.slice(1, -1)], 0.14, 0.04, 0), mats.shell);
  // plates and pads, each side
  for (const cmds of [CHEST, AB1, AB2]) for (const pts of both(cmds)) put(vest, slab(pts, 0.04, 0.018, 0.2), mats.plate);
  for (const pts of both(PAD)) put(vest, slab(pts, 0.05, 0.02, 0.19), mats.pad);
  put(vest, slab([...trace(BELT), ...trace(BELT, true).reverse().slice(1, -1)], 0.03, 0.012, 0.19), mats.belt);
  // the spine down the middle, its light; the buckles at the sides
  const spineTop = px(360, 140).y, spineBot = px(360, 352).y;
  put(vest, rbox(0.15, spineTop - spineBot, 0.06, 0.02), mats.spine, 0, (spineTop + spineBot) / 2, 0.22);
  const spineLit = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ff7a4d', emissiveIntensity: 1.5 });
  put(vest, new THREE.BoxGeometry(0.012, 1.3, 0.01), spineLit, 0, px(0, 274).y, 0.256);
  for (const s of [-1, 1]) { const [pos, a] = onBody(s * 1.07, px(0, 241).y, 0.18); put(vest, rbox(0.2, 0.13, 0.06, 0.015), mats.metal, pos.x, pos.y, pos.z, 0, a); }
  // the motors: a hex housing, its light, a ring that goes out with each beat
  const nodes = [];
  const housing = new THREE.CylinderGeometry(0.115, 0.12, 0.05, 6), cap = new THREE.CylinderGeometry(0.075, 0.075, 0.02, 6), lens = new THREE.CylinderGeometry(0.048, 0.048, 0.012, 6);
  const ringGeo = new THREE.RingGeometry(0.1, 0.114, 6);
  for (const [nx, ny] of NODES) for (const s of [1, -1]) {
    const x = s * (nx - 360) / 100, y = -(ny - 200) / 100;
    const [pos, a] = onBody(x, y, 0.27);
    const g = new THREE.Group(); g.position.copy(pos); g.rotation.y = a; vest.add(g);
    put(g, housing, mats.housing, 0, 0, 0, Math.PI / 2, 0, Math.PI / 6);
    put(g, cap, mats.plate, 0, 0, 0.03, Math.PI / 2, 0, Math.PI / 6);
    const lm = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ff7a4d', emissiveIntensity: 0.5 });
    put(g, lens, lm, 0, 0, 0.042, Math.PI / 2, 0, Math.PI / 6);
    const rm = new THREE.MeshBasicMaterial({ color: '#ff7a4d', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const ring = put(g, ringGeo, rm, 0, 0, 0.05, 0, 0, Math.PI / 6);
    nodes.push({ lm, rm, ring, k: Math.hypot(nx - 360, (ny - 186) * 1.15) / 34 });
  }
  // the core on the sternum: a dark disc, a segmented ring turning, a light in the middle that lights the plates
  const core = new THREE.Group(); core.position.set(0, px(0, 186).y, 0.26); vest.add(core);
  put(core, new THREE.CylinderGeometry(0.19, 0.2, 0.05, 40), mats.housing, 0, 0, 0, Math.PI / 2);
  put(core, new THREE.TorusGeometry(0.19, 0.012, 8, 40), mats.metal, 0, 0, 0.026);
  const ringMat = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ff7a4d', emissiveIntensity: 2.4 });
  const spin = new THREE.Group(); spin.position.z = 0.03; core.add(spin);
  for (let i = 0; i < 6; i++) { const arc = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.016, 6, 16, Math.PI / 3 * 0.68), ringMat); arc.rotation.z = i * Math.PI / 3; spin.add(arc); }
  const heartMat = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ffb08a', emissiveIntensity: 2 });
  put(core, new THREE.CylinderGeometry(0.06, 0.06, 0.02, 24), heartMat, 0, 0, 0.035, Math.PI / 2);
  const coreLight = new THREE.PointLight('#ff7a4d', 0.6, 0, 2); coreLight.position.set(0, 0, 0.35); core.add(coreLight);
  // its shadow and the glow under it
  blob(vest, 2.4, 0.5, 0, 0, 0.7).position.set(0, px(0, 372).y, 0);
  const under = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.7), new THREE.MeshBasicMaterial({ map: blobTex, color: '#ff7a4d', transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false }));
  under.position.set(0, px(0, 368).y, -0.1); under.rotation.x = -Math.PI / 2; vest.add(under);

  camera.fov = 30; camera.position.set(0, 0.25, 7.1); camera.lookAt(0, -0.02, 0); camera.updateProjectionMatrix();
  // two beats like a heart, every 1.6 s (the drawing's keyframes)
  const beat = f => { const K = [[0, 0.22], [0.06, 1], [0.16, 0.3], [0.24, 0.9], [0.42, 0.22], [1, 0.22]]; for (let i = 1; i < K.length; i++) if (f <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * (f - a) / (b - a); } return 0.22; };
  return {
    pivot: vest, swing: { yaw: 0.42, pitch: 0.12 }, idle: true,
    update(t) {
      const h = beat((t % 1.6) / 1.6);
      heartMat.emissiveIntensity = 0.6 + 2.6 * h; coreLight.intensity = 0.25 + 0.9 * h; spineLit.emissiveIntensity = 0.5 + 1.6 * h;
      spin.rotation.z = -t * 0.8;
      for (const n of nodes) {
        const f = (((t - n.k * 0.07) % 1.6) + 1.6) % 1.6 / 1.6;
        n.lm.emissiveIntensity = 0.3 + 3.2 * beat(f);
        const r = f < 0.06 ? 0.6 + f / 0.06 * 0.2 : f < 0.3 ? 0.8 + (f - 0.06) / 0.24 * 1.3 : 2.1;
        n.ring.scale.setScalar(r); n.rm.opacity = f < 0.06 ? f / 0.06 * 0.8 : f < 0.3 ? 0.8 * (1 - (f - 0.06) / 0.24) : 0;
      }
    },
  };
}

// ---- mounting: a canvas per card, one loop for all ----
export function mount3d(cards) {
  const views = [];
  for (const card of cards) {
    const kind = card.classList.contains('lh-dv--lights') ? 'lights' : card.classList.contains('lh-dv--vest') ? 'vest' : '';
    const host = card.querySelector('.lh-dv-model');
    if (!kind || !host) continue;
    const canvas = document.createElement('canvas');
    canvas.className = 'lh-dv-gl'; canvas.setAttribute('aria-hidden', 'true');
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); } catch { continue; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.6 : 1.8));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = kind === 'lights' ? 1.2 : 1.15;
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
    let model;
    try { model = (kind === 'lights' ? buildRoom : buildVest)(scene, camera, renderer); } catch (e) { renderer.dispose(); continue; }
    host.appendChild(canvas);
    const v = { card, kind, canvas, renderer, scene, camera, model, tx: 0, ty: 0, x: 0, y: 0, born: 0, w: 0, h: 0, drawn: false };
    const size = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h || (w === v.w && h === v.h)) return;
      v.w = w; v.h = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    v.ro = new ResizeObserver(size); v.ro.observe(canvas); size();
    // the lean: after a mouse, like the board (a finger: it sways by itself)
    v.move = event => {
      if (event.pointerType !== 'mouse') return;
      const r = host.getBoundingClientRect();
      v.tx = Math.max(-1, Math.min(1, (event.clientX - r.left) / r.width * 2 - 1));
      v.ty = Math.max(-1, Math.min(1, (event.clientY - r.top) / r.height * 2 - 1));
      v.mouse = true;
    };
    v.leave = () => { v.tx = 0; v.ty = 0; v.mouse = false; };
    card.addEventListener('pointermove', v.move);
    card.addEventListener('pointerleave', v.leave);
    views.push(v);
  }
  let raf = 0, last = performance.now();
  const loop = now => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (document.hidden) return;
    for (const v of views) {
      if (!v.card.classList.contains('is-live') && v.drawn) continue;
      if (!v.w) continue;
      if (!v.born && v.card.classList.contains('is-in')) v.born = now;
      const t = reduced ? 6 : now / 1000;
      const ease = 1 - Math.pow(0.001, dt);   // the lean follows the mouse, softly
      v.x += (v.tx - v.x) * ease * 0.9; v.y += (v.ty - v.y) * ease * 0.9;
      const s = v.model.swing;
      // swinging in: from round to the side to straight, the first time it is seen
      const k = v.born ? Math.min(1, (now - v.born) / 1800) : 0, inK = 1 - Math.pow(1 - k, 3);
      const idle = v.mouse || reduced ? 0 : Math.sin(now / 1000 * 0.45) * 0.35;
      v.model.pivot.rotation.y = (v.x + idle) * s.yaw + (1 - inK) * (v.kind === 'lights' ? -0.9 : -1.2);
      v.model.pivot.rotation.x = v.y * s.pitch;
      v.model.update(t, v.card);
      v.renderer.render(v.scene, v.camera);
      if (!v.drawn) { v.drawn = true; v.card.classList.add('is-3d'); }
    }
  };
  if (views.length) raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    for (const v of views) {
      v.ro.disconnect();
      v.card.removeEventListener('pointermove', v.move); v.card.removeEventListener('pointerleave', v.leave);
      v.card.classList.remove('is-3d'); v.card.style.removeProperty('--lc');
      const shared = new Set(cache.values());
      v.scene.traverse(o => { if (o.geometry && !shared.has(o.geometry)) o.geometry.dispose(); });
      v.renderer.dispose(); v.canvas.remove();
    }
  };
}
