/* =====================================================================
 * 战斗系统：通用数学/音效/爆炸特效 + 步枪、火箭筒、火箭弹、NPC 伤害
 * 对战模式下伤害由服务端权威判定；漫游模式本地结算并上报爆炸点触发局部拆楼。
 * ===================================================================== */
'use strict';
const _F = {
  time: 0, dt: 0.016, uiAcc: 0,
  tmpV: new T.Vector3(), tmpV2: new T.Vector3(), tmpV3: new T.Vector3(),
  tmpQ: new T.Quaternion(), axisZ: new T.Vector3(0, 0, 1),
  hitMarkerUntil: 0, rayOrigin: new T.Vector3()
};
function feClamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
function feMix(a, b, f) { return a + (b - a) * f; }
function feRand(a, b) { return a + Math.random() * (b - a); }
function feDamp(cur, target, lambda, dt) { return feMix(cur, target, 1 - Math.exp(-lambda * dt)); }
function feDist(ax, az, bx, bz) { return Math.hypot(ax - bx, az - bz); }
function feRnd(a) { return Math.round(a * 100) / 100; }
function feSetText(el, text) { if (el && el.textContent !== text) el.textContent = text; }

/* ------------------------- 合成音效 ------------------------- */
let _feNoiseBuf = null;
function _feAcReady() { return typeof soundOn !== 'undefined' && soundOn && ac && ac.state !== 'closed'; }
function _feNoise() {
  if (!ac) return null;
  if (!_feNoiseBuf) {
    const len = Math.floor(ac.sampleRate * 1.2);
    _feNoiseBuf = ac.createBuffer(1, len, ac.sampleRate);
    const d = _feNoiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  return _feNoiseBuf;
}
function feNoiseBurst(dur, gain, f0, f1, type, delay) {
  if (!_feAcReady()) return;
  try {
    const t0 = ac.currentTime + (delay || 0);
    const src = ac.createBufferSource(); src.buffer = _feNoise();
    const flt = ac.createBiquadFilter(); flt.type = type || 'lowpass';
    flt.frequency.setValueAtTime(Math.max(40, f0), t0);
    flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(Math.max(.0001, gain), t0);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    src.connect(flt); flt.connect(g); g.connect(vol);
    src.start(t0); src.stop(t0 + dur + .03);
  } catch (e) {}
}
function feTone(f0, f1, dur, gain, type, delay) {
  if (!_feAcReady()) return;
  try { chirp(f0, dur, Math.max(.001, gain), type || 'sine', f1, delay || 0); } catch (e) {}
}
function feSfx(kind) {
  if (typeof soundOn !== 'undefined' && soundOn && typeof Sfx !== 'undefined' && Sfx.playKind) { if (Sfx.playKind(kind)) return; }
  if (!_feAcReady()) return;
  switch (kind) {
    case 'rifle': feNoiseBurst(.075, .26, 2400, 420, 'bandpass'); feTone(240, 80, .07, .12, 'square'); break;
    case 'slash': feNoiseBurst(.17, .24, 5200, 900, 'bandpass', .02); feTone(900, 260, .16, .09, 'sawtooth', .02); break;
    case 'bladeHit': feTone(1600, 920, .09, .14, 'triangle'); feNoiseBurst(.07, .22, 3600, 1200, 'bandpass'); break;
    case 'rocket': feNoiseBurst(.5, .34, 500, 2400, 'bandpass'); feTone(180, 620, .42, .16, 'sawtooth'); break;
    case 'boom': feNoiseBurst(.95, .62, 1800, 70, 'lowpass'); feTone(95, 30, .75, .42, 'sine'); feNoiseBurst(.35, .3, 400, 90, 'lowpass', .04); break;
    case 'remoteBoom': feNoiseBurst(.7, .28, 1200, 80, 'lowpass'); feTone(85, 32, .5, .18, 'sine'); break;
    case 'empty': feTone(620, 420, .05, .07, 'square'); break;
    case 'reload': feTone(420, 300, .07, .07, 'square'); feTone(520, 640, .06, .07, 'triangle', .13); break;
    case 'hit': feTone(1150, 1450, .055, .11, 'triangle'); break;
    case 'kill': feTone(880, 880, .07, .13, 'triangle'); feTone(1320, 1320, .11, .13, 'triangle', .075); break;
    case 'hurt': feNoiseBurst(.14, .3, 500, 160, 'lowpass'); feTone(170, 80, .16, .16, 'sawtooth'); break;
    case 'siren': feTone(760, 1120, .22, .09, 'square'); feTone(1120, 760, .26, .09, 'square', .24); break;
    case 'wantedDown': feTone(640, 440, .16, .08, 'sine'); break;
    case 'spawn': feTone(420, 840, .18, .1, 'sine'); feTone(840, 1260, .2, .09, 'sine', .12); break;
    case 'ui': feTone(760, 920, .07, .07, 'sine'); break;
    case 'repair': feTone(520, 780, .08, .05, 'sine'); break;
  }
}

/* ------------------------- 特效贴图与粒子（v3 质感升级） ------------------------- */
const _feFireTex = tex(canvas(128, 128, (g, w, h) => {
  const grd = g.createRadialGradient(64, 64, 1, 64, 64, 63);
  grd.addColorStop(0, '#fffff6'); grd.addColorStop(.16, '#fff0a6'); grd.addColorStop(.36, '#ffb03aee');
  grd.addColorStop(.62, '#e8531faa'); grd.addColorStop(.84, '#a82c0a55'); grd.addColorStop(1, '#7a1d0500');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  // 细碎火星纹理
  let seed = 4242; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 26; i++) { const a = rnd() * TAU, r = 18 + rnd() * 40; g.fillStyle = 'rgba(255,' + (190 + (rnd() * 60 | 0)) + ',110,' + (.18 + rnd() * .3).toFixed(2) + ')'; g.beginPath(); g.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 1 + rnd() * 3, 0, TAU); g.fill(); }
}));
const _feSmokeTex = tex(canvas(128, 128, (g, w, h) => {
  let seed = 777; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 11; i++) {
    const x = 34 + rnd() * 60, y = 34 + rnd() * 60, r = 20 + rnd() * 24;
    const gr = g.createRadialGradient(x, y, 2, x, y, r);
    gr.addColorStop(0, 'rgba(120,122,128,.42)'); gr.addColorStop(.55, 'rgba(96,99,106,.24)'); gr.addColorStop(1, 'rgba(80,82,88,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  const grd = g.createRadialGradient(64, 64, 2, 64, 64, 63);
  grd.addColorStop(0, 'rgba(170,172,176,.34)'); grd.addColorStop(.6, 'rgba(120,124,130,.18)'); grd.addColorStop(1, 'rgba(100,104,110,0)');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
}));
const _feFlashTex = tex(canvas(128, 128, (g, w, h) => {
  const grd = g.createRadialGradient(64, 64, 1, 64, 64, 63);
  grd.addColorStop(0, '#ffffffff'); grd.addColorStop(.22, '#fff4c2f0'); grd.addColorStop(.5, '#ffc25a88'); grd.addColorStop(.8, '#ff9b3033'); grd.addColorStop(1, '#ff9b3000');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
}));
const _feStarTex = tex(canvas(128, 128, (g, w, h) => {
  g.translate(64, 64);
  for (let i = 0; i < 6; i++) {
    const a = i * PI / 3 + (i % 2) * .12, len = i % 2 ? 52 : 62, wd = i % 2 ? 7 : 11;
    g.save(); g.rotate(a);
    const gr = g.createLinearGradient(0, 0, len, 0);
    gr.addColorStop(0, 'rgba(255,252,225,.98)'); gr.addColorStop(.45, 'rgba(255,214,120,.82)'); gr.addColorStop(1, 'rgba(255,150,50,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, -wd); g.lineTo(len, 0); g.lineTo(0, wd); g.closePath(); g.fill();
    g.restore();
  }
  const grd = g.createRadialGradient(0, 0, 1, 0, 0, 30);
  grd.addColorStop(0, '#ffffff'); grd.addColorStop(.4, '#fff0b0cc'); grd.addColorStop(1, '#ffb04000');
  g.fillStyle = grd; g.beginPath(); g.arc(0, 0, 30, 0, TAU); g.fill();
}));
const _feSparkTex = tex(canvas(64, 64, (g, w, h) => {
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 30);
  grd.addColorStop(0, '#ffffff'); grd.addColorStop(.25, '#fff2b8'); grd.addColorStop(.55, '#ffb648cc'); grd.addColorStop(1, '#ff7a1a00');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
}));
const _feGlowTex = tex(canvas(64, 64, (g, w, h) => {
  const grd = g.createRadialGradient(32, 32, 1, 32, 32, 31);
  grd.addColorStop(0, 'rgba(255,250,230,.95)'); grd.addColorStop(.4, 'rgba(255,210,130,.5)'); grd.addColorStop(1, 'rgba(255,170,80,0)');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
}));
const _feRingGeo = new T.RingGeometry(.72, 1, 48);
const _feScorchTex = tex(canvas(128, 128, (g) => {
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grd.addColorStop(0, '#0b0907d8'); grd.addColorStop(.4, '#14100bc8'); grd.addColorStop(.75, '#1f181238'); grd.addColorStop(1, '#1f181200');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  let seed = 99; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 18; i++) { const a = rnd() * TAU, r = 26 + rnd() * 28; g.fillStyle = 'rgba(8,6,5,' + (.2 + rnd() * .4).toFixed(2) + ')'; g.beginPath(); g.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 2 + rnd() * 6, 0, TAU); g.fill(); }
}));
const FE_fxList = [], FE_debris = [], FE_shockList = [];
/* 开火/爆炸不使用动态 PointLight：动态灯光会改变 Three.js 的 NUM_POINT_LIGHTS
   触发着色器重编译，并使每帧所有材质重传光照 uniform；闪光全部由加色贴图呈现。
   保留 feAddLight 空实现以兼容旧调用点。 */
function feAddLight() {}
/* 特效材质池：复用材质而不逐个 dispose，防止 WebGLProgram 引用归零后被释放重编译 */
const _feMatPools = new Map();
function fePoolTake(key, factory, init) {
  let arr = _feMatPools.get(key);
  if (!arr) { arr = []; _feMatPools.set(key, arr); }
  const m = arr.pop() || factory();
  if (init) init(m);
  return m;
}
function fePoolGive(key, m) {
  let arr = _feMatPools.get(key);
  if (!arr) { arr = []; _feMatPools.set(key, arr); }
  if (arr.length < 240) arr.push(m);
}

function feAddSprite(texMap, pos, opts) {
  opts = opts || {};
  const key = 'sprite|' + (texMap ? texMap.uuid : '');
  const mat = fePoolTake(key, () => new T.SpriteMaterial({ transparent: true, depthWrite: false }), m => {
    m.map = texMap;
    m.blending = opts.additive ? T.AdditiveBlending : T.NormalBlending;
    m.opacity = opts.opacity ?? 1;
    m.color.setHex(opts.color ?? 0xffffff);
    m.rotation = opts.rot || 0;
  });
  const sp = new T.Sprite(mat); sp.position.copy(pos); sp.scale.setScalar(opts.size ?? 1);
  scene.add(sp);
  FE_fxList.push({
    sp, mat, matKey: key, age: 0, life: opts.life ?? .5, s0: opts.size0 ?? opts.size ?? 1, s1: opts.size1 ?? (opts.size ?? 1) * 2,
    o0: opts.opacity ?? 1, vy: opts.vy ?? 0, vx: opts.vx ?? 0, vz: opts.vz ?? 0, gravity: opts.gravity ?? 0, drag: opts.drag ?? 0, spin: opts.spin ?? 0, kind: 'sprite'
  });
  return sp;
}
function feAddShock(pos, color, size, life) {
  if (FE_shockList.length > 14) return;
  const mat = fePoolTake('shock', () => new T.MeshBasicMaterial({ transparent: true, opacity: .85, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }), m => {
    m.color.setHex(color || 0xffcf7a); m.opacity = .85;
  });
  const m = new T.Mesh(_feRingGeo, mat);
  m.rotation.x = -PI / 2; m.position.set(pos.x, pos.y + .08, pos.z); m.scale.setScalar(.6);
  scene.add(m); FE_shockList.push({ m, mat, age: 0, life: life || .42, size: size || 9 });
}
function feAddDecal(pos, size, floorY) {
  if (FE_shockList.length > 40) return;
  const mat = fePoolTake('decal', () => new T.MeshBasicMaterial({ map: _feScorchTex, transparent: true, opacity: .82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), m => { m.opacity = .82; });
  const m = new T.Mesh(geo.plane, mat); m.rotation.x = -PI / 2; m.scale.set(size, size, 1);
  m.position.set(pos.x, (floorY ?? pos.y) + .06, pos.z);
  scene.add(m); FE_shockList.push({ m, mat, age: 0, life: 16, size: 0, decal: true, keep: true });
}
function feAddDebris(pos, count, colors, opts) {
  opts = opts || {};
  const speed = opts.speed ?? 10, up = opts.up ?? 6, size = opts.size ?? .5, life = opts.life ?? 2.2, spread = opts.spread ?? 1;
  count = Math.min(count, 26);
  for (let i = 0; i < count; i++) {
    if (FE_debris.length > 96) break;
    const c = colors[(Math.random() * colors.length) | 0] ?? 0x777777;
    const mat = fePoolTake('debris', () => new T.MeshStandardMaterial({ roughness: .85, metalness: .02 }), m => { m.color.setHex(c); });
    const s = size * feRand(.4, 1.4);
    const m = new T.Mesh(geo.box, mat);
    m.scale.set(s * feRand(.65, 1.7), s * feRand(.45, 1.3), s * feRand(.55, 1.45));
    m.position.set(pos.x + feRand(-.6, .6) * spread, pos.y + feRand(0, .5), pos.z + feRand(-.6, .6) * spread);
    m.rotation.set(feRand(0, 6), feRand(0, 6), feRand(0, 6));
    scene.add(m);
    const a = feRand(0, TAU), h = feRand(.22, 1) * speed;
    FE_debris.push({ m, mat, vx: Math.cos(a) * h, vy: feRand(.3, 1) * up + (opts.upBias ?? 0), vz: Math.sin(a) * h, rx: feRand(-8, 8), ry: feRand(-6, 6), rz: feRand(-8, 8), age: 0, life: life * feRand(.7, 1.25) });
  }
}
/* 火花 / 余烬：带初速度、重力与阻尼的发光粒子 */
function feAddSpark(pos, dir, count, speed, life, size, color) {
  count = Math.min(count || 6, 14);
  for (let i = 0; i < count; i++) {
    if (FE_fxList.length > 160) break;
    const a = feRand(0, TAU), b = feRand(-.35, 1.1), sp = (speed || 8) * feRand(.35, 1);
    let vx = Math.cos(a) * Math.cos(b) * sp, vy = Math.sin(b) * sp + feRand(.5, 2.2), vz = Math.sin(a) * Math.cos(b) * sp;
    if (dir) {
      const k = (speed || 8) * feRand(.35, 1);
      vx = dir.x * k + feRand(-2.2, 2.2); vy = dir.y * k + feRand(0.2, 2.6); vz = dir.z * k + feRand(-2.2, 2.2);
    }
    const s = (size || .22) * feRand(.6, 1.4);
    feAddSprite(_feSparkTex, pos.clone(), { size0: s, size1: s * .35, life: (life || .7) * feRand(.55, 1.15), opacity: 1, additive: true, vx, vy, vz, gravity: 11, drag: 1.6, color: color || 0xffc46a });
  }
}
function feAddSmokePuff(pos, s0, s1, life, color, opacity, vy, vx, vz) {
  return feAddSprite(_feSmokeTex, pos.clone(), { size0: s0, size1: s1, life, opacity: opacity ?? .5, color: color ?? 0x6c6a66, vy: vy ?? 1.1, vx: vx || 0, vz: vz || 0, drag: .9, rot: feRand(0, 6), spin: feRand(-.7, .7) });
}
function FE_lowFx() { return typeof compactPhone !== 'undefined' && compactPhone; }
function feFxExplosion(pos, opts) {
  opts = opts || {};
  const low = FE_lowFx();
  const scale = opts.scale ?? 1;
  const p = pos.clone ? pos.clone() : new T.Vector3(pos.x, pos.y, pos.z);
  // 1) 强闪 + 星芒
  feAddSprite(_feFlashTex, p.clone(), { size0: 3.2 * scale, size1: 14 * scale, life: .22, opacity: 1, additive: true });
  feAddSprite(_feStarTex, p.clone(), { size0: 2.4 * scale, size1: 11 * scale, life: .2, opacity: 1, additive: true, rot: feRand(0, 6) });
  feAddSprite(_feGlowTex, p.clone().add(new T.Vector3(0, .5, 0)), { size0: 5 * scale, size1: 16 * scale, life: .3, opacity: .7, additive: true, color: 0xffb35a });
  // 2) 多团火球（错位 + 不同色调，营造体积感）
  const fire = [[0, .3, 0, 3.4, 10.5, .48, 0xfff0c0, 1.2], [.9, .6, .5, 2.8, 8.2, .62, 0xffb658, 1.8], [-.9, .5, -.5, 2.4, 7.0, .58, 0xff9140, 2.2], [.2, 1.4, -.6, 2.0, 6.0, .72, 0xff7a30, 2.6]];
  for (let i = 0; i < fire.length; i++) {
    if (low && i >= 2) break;
    const [ox, oy, oz, s0, s1, life, col, vy] = fire[i];
    feAddSprite(_feFireTex, p.clone().add(new T.Vector3(ox * scale, oy * scale, oz * scale)), { size0: s0 * scale, size1: s1 * scale, life, opacity: .95, additive: true, color: col, vy, vx: feRand(-.5, .5), drag: 1.2, rot: feRand(0, 6), spin: feRand(-.8, .8) });
  }
  // 3) 翻滚的深色烟团
  for (let i = 0; i < (low ? 3 : 6); i++) {
    feAddSmokePuff(p.clone().add(new T.Vector3(feRand(-1.5, 1.5) * scale, feRand(.6, 2.8) * scale, feRand(-1.5, 1.5) * scale)),
      feRand(2.2, 2.8) * scale, feRand(7, 11) * scale, feRand(1.3, 2.2), i % 2 ? 0x565a60 : 0x6d655c, .58, feRand(1.1, 2.7), feRand(-.8, .8), feRand(-.8, .8));
  }
  // 4) 冲击波 + 地面上的余烬与亮尘
  feAddShock(p, 0xffd285, 11 * scale, .46);
  if (!low) feAddShock(p, 0xffffff, 6.5 * scale, .26);
  feAddSpark(p.clone().add(new T.Vector3(0, .3, 0)), null, low ? 6 : 13, 12 * scale, .95, .26 * Math.max(.7, scale), 0xffbf5e);
  // 5) 建筑/地面碎块
  feAddDebris(p.clone().add(new T.Vector3(0, .4, 0)), low ? Math.min(5, opts.debris ?? 5) : (opts.debris ?? 12), opts.colors ?? [0x8a7a6a, 0x6f6a64, 0x9b8a74, 0x54504c, 0xa79a86], { speed: 10.5 * scale, up: 6.2 * scale, size: .42 * scale, spread: scale, life: 2.4 });
  if (opts.floor !== null && opts.floor !== undefined) feAddDecal(p, 6 * scale, opts.floor);
}
function feTakeTraceGeo(from, to) {
  const g = fePoolTake('traceGeo', () => {
    const q = new T.BufferGeometry();
    q.setAttribute('position', new T.BufferAttribute(new Float32Array(6), 3));
    return q;
  });
  const a = g.attributes.position.array;
  a[0] = from.x; a[1] = from.y; a[2] = from.z;
  a[3] = to.x; a[4] = to.y; a[5] = to.z;
  g.attributes.position.needsUpdate = true;
  g.computeBoundingSphere();
  return g;
}
function feFxTracer(from, to, color, life, width) {
  if (FE_fxList.length > (FE_lowFx() ? 70 : 150)) return;
  const c = color || 0xffe28a, lf = life || .09;
  const g1 = feTakeTraceGeo(from, to);
  const mat1 = fePoolTake('line', () => new T.LineBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending }), m => { m.color.setHex(0xfff6d8); m.opacity = .95; });
  const m1 = new T.Line(g1, mat1);
  scene.add(m1); FE_fxList.push({ kind: 'line', line: m1, mat: mat1, age: 0, life: lf, o0: .95 });
  if (FE_lowFx()) return;
  const g2 = feTakeTraceGeo(from, to);
  let oc = c; try { oc = new T.Color(c).multiplyScalar(.72).getHex(); } catch (e) {}
  const mat2 = fePoolTake('line', () => new T.LineBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending }), m => { m.color.setHex(oc); m.opacity = .42; });
  const m2 = new T.Line(g2, mat2);
  scene.add(m2); FE_fxList.push({ kind: 'line', line: m2, mat: mat2, age: 0, life: lf * 1.8, o0: .42 });
}
// 太刀挥砍的金色斜劈剑气弧线
function feFxSlash(dir) {
  if (FE_fxList.length > (FE_lowFx() ? 70 : 150)) return;
  const d = dir.clone().normalize();
  const right = new T.Vector3(-d.z, 0, d.x).normalize();
  const origin = camera.position.clone().addScaledVector(d, 1.0); origin.y -= .2;
  const radius = 2.6, span = 1.55, pts = [];
  for (let i = 0; i <= 16; i++) {
    const k = i / 16, a = (k - .5) * span;
    const p = origin.clone().addScaledVector(d, Math.cos(a) * radius - 1.0).addScaledVector(right, Math.sin(a) * radius);
    p.y += (k - .5) * 1.25;
    pts.push(p);
  }
  const g = new T.BufferGeometry().setFromPoints(pts);
  const mat = new T.LineBasicMaterial({ color: 0xffd874, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 1 });
  const line = new T.Line(g, mat);
  scene.add(line); FE_fxList.push({ kind: 'slash', line, mat, age: 0, life: .2, o0: 1 });
  if (!FE_lowFx()) {
    const g2 = new T.BufferGeometry().setFromPoints(pts.slice(2, 15));
    const mat2 = new T.LineBasicMaterial({ color: 0xfff5cf, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .9 });
    const line2 = new T.Line(g2, mat2);
    scene.add(line2); FE_fxList.push({ kind: 'slash', line: line2, mat: mat2, age: 0, life: .14, o0: .9 });
  }
}
function feFxMuzzle(pos, size) {
  const s = size || 1;
  feAddSprite(_feFlashTex, pos.clone(), { size0: s * 1.1, size1: s * 2.2, life: .08, opacity: 1, additive: true });
  feAddSprite(_feStarTex, pos.clone(), { size0: s * .8, size1: s * 1.75, life: .09, opacity: 1, additive: true, rot: feRand(0, 6) });
  feAddSprite(_feGlowTex, pos.clone(), { size0: s * 1.4, size1: s * 3.2, life: .1, opacity: .55, additive: true, color: 0xffc878 });
  if (!FE_lowFx()) {
    feAddSmokePuff(pos.clone(), s * .3, s * 1.35, .36, 0xd6d2c8, .28, .7, feRand(-.2, .2), feRand(-.2, .2));
    feAddSpark(pos, null, 3, 5 * s, .28, .12 * s, 0xffd58a);
  }
}
function feFxSpark(pos, dir) {
  feAddSprite(_feGlowTex, pos.clone(), { size0: .5, size1: 1.5, life: .13, opacity: .95, additive: true, color: 0xffe2a8 });
  feAddSpark(pos, dir || null, 5, 5.5, .38, .16, 0xffd27a);
  feAddSmokePuff(pos.clone(), .25, 1.1, .45, 0xbcb6aa, .34, .35, feRand(-.3, .3), feRand(-.3, .3));
}
function feUpdateFx(dt) {
  for (let i = FE_fxList.length - 1; i >= 0; i--) {
    const f = FE_fxList[i]; f.age += dt; const k = f.age / f.life;
    if (k >= 1) {
      if (f.kind === 'sprite') { scene.remove(f.sp); fePoolGive(f.matKey, f.mat); }
      else if (f.kind === 'line') { scene.remove(f.line); fePoolGive('traceGeo', f.line.geometry); fePoolGive('line', f.mat); }
      FE_fxList.splice(i, 1); continue;
    }
    if (f.kind === 'sprite') {
      f.sp.scale.setScalar(feMix(f.s0, f.s1, 1 - Math.pow(1 - k, 2.2)));
      if (f.vx || f.vz || f.gravity || f.drag) {
        const dr = Math.exp(-(f.drag || 0) * dt);
        f.vx = (f.vx || 0) * dr; f.vz = (f.vz || 0) * dr; f.vy = (f.vy || 0) * dr - (f.gravity || 0) * dt;
        f.sp.position.x += (f.vx || 0) * dt; f.sp.position.y += f.vy * dt; f.sp.position.z += (f.vz || 0) * dt;
      } else f.sp.position.y += f.vy * dt;
      if (f.spin) f.mat.rotation += f.spin * dt;
      f.mat.opacity = f.o0 * (k < .1 ? k / .1 : Math.pow(1 - k, 1.15));
    } else if (f.kind === 'line' || f.kind === 'slash') f.line.material.opacity = (f.o0 || .92) * (1 - k);
  }
  for (let i = FE_debris.length - 1; i >= 0; i--) {
    const d = FE_debris[i]; d.age += dt;
    if (d.age >= d.life) { scene.remove(d.m); if (!d.shared) fePoolGive('debris', d.mat); FE_debris.splice(i, 1); continue; }
    d.vy -= 17 * dt;
    d.m.position.x += d.vx * dt; d.m.position.y += d.vy * dt; d.m.position.z += d.vz * dt;
    const fl = floorLevel(d.m.position.x, d.m.position.z);
    if (d.m.position.y < fl + .1) {
      d.m.position.y = fl + .1;
      if (Math.abs(d.vy) > 1.6) { d.vy = -d.vy * .34; d.vx *= .62; d.vz *= .62; d.rx *= .5; d.ry *= .5; d.rz *= .5; }
      else { d.vx *= .82; d.vz *= .82; d.vy = 0; d.rx = d.ry = d.rz = 0; }
    }
    d.m.rotation.x += d.rx * dt; d.m.rotation.y += d.ry * dt; d.m.rotation.z += d.rz * dt;
    if (d.age > d.life - .45) d.m.scale.multiplyScalar(Math.pow(Math.max(.02, (d.life - d.age) / .45), 2.1 * dt));
  }
  for (let i = FE_shockList.length - 1; i >= 0; i--) {
    const s = FE_shockList[i]; s.age += dt; const k = s.age / s.life;
    if (k >= 1) { scene.remove(s.m); fePoolGive(s.decal ? 'decal' : 'shock', s.mat); FE_shockList.splice(i, 1); continue; }
    if (!s.decal) { s.m.scale.setScalar(feMix(.7, s.size, 1 - Math.pow(1 - k, 2.4))); s.mat.opacity = .85 * (1 - k) * (1 - k); }
    else if (k > .82) s.mat.opacity = .82 * (1 - (k - .82) / .18);
  }
}
function feClearFx() {
  for (const f of FE_fxList) {
    if (f.kind === 'sprite') { scene.remove(f.sp); fePoolGive(f.matKey, f.mat); }
    else if (f.kind === 'line') { scene.remove(f.line); f.line.geometry.dispose(); fePoolGive('line', f.mat); }
    else if (f.kind === 'slash') { scene.remove(f.line); f.line.geometry.dispose(); f.mat.dispose(); }
  }
  FE_fxList.length = 0;
  for (const d of FE_debris) { scene.remove(d.m); if (!d.shared) fePoolGive('debris', d.mat); }
  FE_debris.length = 0;
  for (const s of FE_shockList) { scene.remove(s.m); fePoolGive(s.decal ? 'decal' : 'shock', s.mat); }
  FE_shockList.length = 0;
}
function feHitMarker(kill) {
  _F.hitMarkerUntil = _F.time + (kill ? .42 : .13);
  const el = $('hitmarker'); if (!el) return;
  el.hidden = false; el.classList.toggle('kill', !!kill);
  el.style.transform = 'scale(' + (kill ? 1.35 : 1) + ')';
}
function feDamageFlash() {
  const el = $('damageFlash'); if (!el) return;
  el.classList.add('show'); clearTimeout(feDamageFlash._t);
  feDamageFlash._t = setTimeout(() => el.classList.remove('show'), 120);
}
function feSetShake(v) { Combat.shake = Math.max(Combat.shake || 0, v); }

/* ------------------------- 武器定义与状态 ------------------------- */
const _B = window.CAMPUS_BATTLE || {};
const WEAPON_DEF = {
  0: { name: '空手' },
  1: { name: '步枪', dmg: (_B.weapons && _B.weapons.rifle && _B.weapons.rifle.damage) || 12, rate: .13, mag: 30, reload: 1.6, spread: .008, range: (_B.weapons && _B.weapons.rifle && _B.weapons.rifle.range) || 90 },
  2: { name: '火箭筒', rate: .95, mag: 5, reload: 1.05, speed: 42, radius: (_B.weapons && _B.weapons.rocket && _B.weapons.rocket.radius) || 9, resupply: 3.4 },
  3: { name: '双星裁决', dmg: 135, rate: .38, mag: Infinity, reload: 0, range: 3.6, arc: 1.05 }
};
const Combat = {
  armed: 0, ammo: { 1: 30, 2: 5 }, reloadT: 0, pendingRocket: false, rocketAcc: 0, fireCd: 0, lastFire: -99,
  rockets: [], shake: 0, fireBtn: false, mouseFire: false, indoorWarnT: -99, emptyToastT: -99, lastNpcHitT: -99,
  bossWeapon: false
};
Combat.grantBossWeapon = function () {
  this.bossWeapon = true;
  this.ammo[1] = WEAPON_DEF[1].mag; this.ammo[2] = WEAPON_DEF[2].mag;
  this.reloadT = 0; this.pendingRocket = false;
  this.selectWeapon(3);
};

Combat.weaponName = function () { return WEAPON_DEF[this.armed]?.name || '空手'; };
Combat.selectWeapon = function (n, silent) {
  if (Battle.active) {
    if (n === 0) n = 1;
    if (!Battle.myAlive || Battle.state === 'ended') return;
  }
  if (n < 0 || n > 3 || (n === 3 && !this.bossWeapon)) return;
  if (this.armed === n) return;
  this.armed = n; this.reloadT = 0; this.pendingRocket = false; this.fireCd = Math.max(this.fireCd, .2);
  if (n === 0) this.fireBtn = false;
  if (!silent && !Battle.active) {
    if (n === 3) toast('双星裁决 · 左键挥砍，近身斩击');
    else if (n === 2) toast('火箭筒');
    else if (n === 1) toast('步枪');
    else toast('已收起武器');
    feSfx('reload');
  }
  UI.refreshWeaponUI();
};
Combat.cycleWeapon = function () {
  if (Battle.active) { this.selectWeapon(this.armed === 1 ? 2 : 1); return; }
  const max = this.bossWeapon ? 3 : 2;
  this.selectWeapon((this.armed + 1) % (max + 1));
};
Combat.startReload = function (manual) {
  if (this.reloadT > 0) return;
  if (Battle.active && (!Battle.myAlive || Battle.state !== 'live')) return;
  if (this.armed === 1) {
    if (this.ammo[1] >= WEAPON_DEF[1].mag) return;
    this.reloadT = WEAPON_DEF[1].reload; this.pendingRocket = false; feSfx('reload'); UI.refreshWeaponUI();
  } else if (this.armed === 2) {
    if (this.ammo[2] >= WEAPON_DEF[2].mag) return;
    if (!manual) return;
    this.reloadT = WEAPON_DEF[2].reload; this.pendingRocket = true; this.rocketAcc = 0; feSfx('reload'); UI.refreshWeaponUI();
  }
};
Combat.clearRockets = function () { for (const r of this.rockets) scene.remove(r.mesh); this.rockets.length = 0; };
Combat.canUseWeapon = function () {
  if (Wanted.down) return false;
  if (Battle.active) return Battle.state === 'live' && Battle.myAlive;
  if (airborne || touring.active || driving || bd.active) return false;
  const act = document.activeElement;
  if (act && act.id === 'chatInput') return false;
  if (ymInside(player.x, player.z)) {
    if (_F.time - this.indoorWarnT > 1.5) { this.indoorWarnT = _F.time; toast('室内不能使用武器，到室外再开火'); }
    return false;
  }
  return true;
};
Combat.aimRay = function (outDir) {
  camera.updateMatrixWorld();
  camera.getWorldDirection(outDir);
  return camera.position;
};
Combat.playerForward = function (out) { return out.set(Math.sin(yaw), 0, -Math.cos(yaw)); };
Combat.playerMuzzle = function (side) {
  side = side === undefined ? .26 : side;
  const f = this.playerForward(_F.tmpV2), r = _F.tmpV3.set(Math.cos(yaw), 0, Math.sin(yaw));
  const m = new T.Vector3(player.x, player.y + 1.38, player.z);
  m.addScaledVector(f, .52).addScaledVector(r, side);
  return m;
};
/* 场景阻挡：对步枪弹道与火箭都生效（楼体按其旋转后的占地与高度判定） */
Combat.rayBlockDist = function (origin, dir, maxD) {
  let best = maxD;
  for (const lot of lots) {
    const co = Math.cos(lot.rot || 0), si = Math.sin(lot.rot || 0);
    const dx = origin.x - lot.x, dz = origin.z - lot.z;
    const ou = co * dx - si * dz, ov = si * dx + co * dz, oh = origin.y - lot.y;
    const du = co * dir.x - si * dir.z, dv = si * dir.x + co * dir.z, dh = dir.y;
    const H = Math.max(5.5, lot.n * 3.65 + 0.8) + .4, halfW = lot.w / 2 + .15, halfD = lot.d / 2 + .15;
    let tmin = 0, tmax = best;
    const slab = (o, d, lo, hi) => {
      if (Math.abs(d) < 1e-6) return o >= lo && o <= hi;
      let t1 = (lo - o) / d, t2 = (hi - o) / d; if (t1 > t2) { const q = t1; t1 = t2; t2 = q; }
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); return tmin <= tmax;
    };
    if (slab(ou, du, -halfW, halfW) && slab(ov, dv, -halfD, halfD) && slab(oh, dh, -.2, H)) {
      if (tmin > .35 && tmin < best) best = tmin;
    }
  }
  // 地面截断
  for (let d = .5; d < best; d += 1.2) {
    const px = origin.x + dir.x * d, py = origin.y + dir.y * d, pz = origin.z + dir.z * d;
    if (py <= floorLevel(px, pz) + .06) { best = d; break; }
    if (py < -20) { best = d; break; }
  }
  return best;
};

/* 步枪命中判定用的目标收集 */
Combat.collectTargets = function () {
  const list = [];
  if (Battle.active) {
    for (const r of Remotes.map.values()) if (r.match && r.alive && r.team !== Battle.team) list.push({ kind: 'enemy', ref: r, x: r.x, y: r.y + 1.12, z: r.z, r: .62 });
  } else {
    for (const o of crowd) {
      if (o.alive === false) continue;
      const p = o.a.root.position, sc = o.a.root.scale.y || 1;
      list.push({ kind: 'crowd', ref: o, x: p.x, y: p.y + 1.06 * sc, z: p.z, r: .48 * sc });
    }
    for (const u of Wanted.police) if (u.alive) list.push({ kind: 'unit', ref: u, x: u.x, y: u.y + (u.boss ? 1.5 : 1.05), z: u.z, r: u.radius || .52 });
    if (typeof RemoteEntities !== 'undefined') for (const c of RemoteEntities.targets()) list.push(c);
  }
  return list;
};

let _feCasingMat = null;
Combat.ejectCasing = function (muzzle, dir) {
  feSfx('shell');
  if (FE_debris.length > 88) return;
  const rx = Math.cos(yaw), rz = Math.sin(yaw);
  if (!_feCasingMat) _feCasingMat = new T.MeshStandardMaterial({ color: 0xe2b654, roughness: .32, metalness: .82, envMap: WeaponModels.envMap(), envMapIntensity: .9 });
  const m = new T.Mesh(geo.box, _feCasingMat); m.scale.set(.028, .028, .066);
  m.position.copy(muzzle).addScaledVector(dir, .2); m.position.x += rx * .14; m.position.y -= .06; m.position.z += rz * .14;
  scene.add(m);
  FE_debris.push({ m, mat: _feCasingMat, shared: true, vx: rx * feRand(2.4, 3.6) - dir.x * feRand(.3, 1.1), vy: feRand(1.5, 2.6), vz: rz * feRand(2.4, 3.6) - dir.z * feRand(.3, 1.1), rx: feRand(-16, 16), ry: feRand(-10, 10), rz: feRand(-16, 16), age: 0, life: feRand(.75, 1.15) });
};
Combat.fxMuzzlePoint = function () {
  if (mode === 2 && !driving) {
    camera.updateMatrixWorld();
    const d = new T.Vector3(); camera.getWorldDirection(d);
    const r = new T.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    const u = new T.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    const rk = this.armed === 2;
    return new T.Vector3().copy(camera.position).addScaledVector(d, rk ? 1.72 : 1.26).addScaledVector(r, rk ? .19 : .22).addScaledVector(u, rk ? -.14 : -.13);
  }
  return this.playerMuzzle();
};
// 太刀「双星裁决」：近战挥砍，不用枪械弹道与枪声
Combat.swordSlash = function () {
  const t = _F.time, W = WEAPON_DEF[3];
  this.fireCd = W.rate; this.lastFire = t;
  const dir = _F.tmpV; this.aimRay(dir); dir.normalize();
  const origin = camera.position;
  feFxSlash(dir);
  feSfx('slash');
  if (typeof WeaponModels !== 'undefined' && WeaponModels.onSwordSwing) WeaponModels.onSwordSwing();
  feSetShake(Battle.active ? .03 : .055);
  let hits = 0;
  for (const c of this.collectTargets()) {
    const vx = c.x - origin.x, vy = c.y - origin.y, vz = c.z - origin.z;
    const along = vx * dir.x + vy * dir.y + vz * dir.z;
    if (along < .4 || along > W.range) continue;
    const px = origin.x + dir.x * along, py = origin.y + dir.y * along, pz = origin.z + dir.z * along;
    const d2 = (c.x - px) ** 2 + (c.y - py) ** 2 + (c.z - pz) ** 2, rad = c.r + .6;
    if (d2 > rad * rad) continue;
    const toT = new T.Vector3(vx, vy, vz).normalize();
    if (this.rayBlockDist(origin, toT, Math.max(.5, along - .2)) < along - .2) continue;
    hits++;
    const hp = new T.Vector3(c.x, c.y, c.z);
    feFxSpark(hp, dir);
    if (hits === 1) feSfx('bladeHit');
    if (c.kind === 'enemy') {
      Net.send({ t: 'mhit', tg: c.ref.id, dmg: W.dmg, w: 'rifle' });
      c.ref.hitFlash = t + .16;
    } else if (c.kind === 'crowd') this.damageNpc(c.ref, W.dmg, 'katana');
    else if (c.kind === 'guard') this.damageGuard(W.dmg);
    else if (c.kind === 'unit') Wanted.damageUnit(c.ref, W.dmg);
    else if (c.kind === 'remoteUnit') RemoteEntities.hit(c.ref, W.dmg);
  }
  if (hits) feHitMarker(false);
  UI.refreshWeaponUI();
};
Combat.tryFire = function () {
  if (this.fireCd > 0 || !this.canUseWeapon()) return;
  if (this.armed === 3) { if (this.reloadT <= 0) this.swordSlash(); return; }
  const t = _F.time;
  if (this.armed === 1) {
    const W = WEAPON_DEF[1];
    if (this.reloadT > 0) return;
    if (this.ammo[1] <= 0) { this.startReload(); return; }
    this.ammo[1]--;
    this.fireCd = W.rate; this.lastFire = t;
    const dir = _F.tmpV; this.aimRay(dir);
    dir.x += feRand(-W.spread, W.spread);
    dir.y += feRand(-W.spread, W.spread);
    dir.z += feRand(-W.spread, W.spread);
    dir.normalize();
    const origin = _F.rayOrigin.copy(camera.position);
    const blockDist = this.rayBlockDist(origin, dir, 95);
    let best = null, bestT = blockDist;
    for (const c of this.collectTargets()) {
      const vx = c.x - origin.x, vy = c.y - origin.y, vz = c.z - origin.z;
      const along = vx * dir.x + vy * dir.y + vz * dir.z;
      if (along < 1.3 || along > bestT) continue;
      const px = origin.x + dir.x * along, py = origin.y + dir.y * along, pz = origin.z + dir.z * along;
      const d2 = (c.x - px) ** 2 + (c.y - py) ** 2 + (c.z - pz) ** 2, rad = c.r + .12;
      if (d2 <= rad * rad) { bestT = along; best = c; }
    }
    const muzzle = this.fxMuzzlePoint();
    const hitPoint = new T.Vector3(origin.x + dir.x * bestT, origin.y + dir.y * bestT, origin.z + dir.z * bestT);
    const fpv = mode === 2 && !driving;
    feFxTracer(muzzle, hitPoint, 0xffec9a, .075);
    feFxMuzzle(muzzle, fpv ? .38 : 1.0);
    this.ejectCasing(muzzle, dir);
    WeaponModels.onFireKick(1);
    feSetShake(Battle.active ? .035 : .045); feSfx('rifle');
    Net.fx('shot', muzzle, dir, 1);
    if (best) {
      if (best.kind === 'enemy') {
        Net.send({ t: 'mhit', tg: best.ref.id, dmg: W.dmg, w: 'rifle' });
        best.ref.hitFlash = t + .16; feFxSpark(new T.Vector3(best.x, best.y, best.z), dir);
        feHitMarker(false); feSfx('hit');
      } else {
        feFxSpark(new T.Vector3(best.x, best.y, best.z), dir);
        feHitMarker(false); feSfx('impact');
        if (best.kind === 'crowd') this.damageNpc(best.ref, W.dmg, 'rifle');
        else if (best.kind === 'guard') this.damageGuard(W.dmg);
        else if (best.kind === 'unit') Wanted.damageUnit(best.ref, W.dmg);
        else if (best.kind === 'remoteUnit') RemoteEntities.hit(best.ref, W.dmg);
      }
    }
    if (this.ammo[1] <= 0) this.startReload();
    UI.refreshWeaponUI();
  } else if (this.armed === 2) {
    if (this.reloadT > 0) { feSfx('empty'); return; }
    if (this.ammo[2] <= 0) {
      this.fireCd = .4;
      if (t - this.emptyToastT > .9) { this.emptyToastT = t; toast('火箭弹补给中…约 ' + Math.max(.1, WEAPON_DEF[2].resupply - this.rocketAcc).toFixed(1) + ' 秒，或按 R 装填'); }
      feSfx('empty'); return;
    }
    this.ammo[2]--; this.fireCd = WEAPON_DEF[2].rate; this.lastFire = t;
    const dir = _F.tmpV; this.aimRay(dir);
    const target = camera.position.clone().addScaledVector(dir, 46);
    const fpv = mode === 2 && !driving;
    const f = this.playerForward(_F.tmpV2), r = _F.tmpV3.set(Math.cos(yaw), 0, Math.sin(yaw));
    const spawn = fpv ? this.fxMuzzlePoint() : new T.Vector3(player.x, player.y + 1.42, player.z).addScaledVector(f, .62).addScaledVector(r, .22);
    const vel = target.clone().sub(spawn);
    if (vel.length() < 2.5) vel.copy(dir);
    vel.normalize().multiplyScalar(WEAPON_DEF[2].speed);
    this.spawnRocket(spawn, vel);
    feFxMuzzle(spawn, fpv ? .36 : 1.5);
    // 尾喷烟
    const back = fePlayerBack();
    feAddSprite(_feSmokeTex, spawn.clone().addScaledVector(back, fpv ? .55 : .9), { size0: .7, size1: fpv ? 1.8 : 3.2, life: .7, opacity: .45, color: 0xcfc9bd, vy: .8, vx: back.x * 1.6, vz: back.z * 1.6, drag: 1.8 });
    WeaponModels.onFireKick(2);
    feSetShake(.2); feSfx('rocket');
    Net.fx('muzzle', spawn, vel.clone().normalize(), 2);
    UI.refreshWeaponUI();
  }
};
function fePlayerBack() { return new T.Vector3(-Math.sin(yaw), 0, Math.cos(yaw)); }

/* ------------------------- 火箭弹 ------------------------- */
Combat.makeRocketMesh = function () {
  const g = new T.Group();
  const M = (c, o) => WeaponModels.mat(c, o);
  const body = new T.Mesh(new T.CylinderGeometry(.07, .07, .48, 16), M(0xd9cba3, { roughness: .5 })); body.rotation.x = PI / 2; g.add(body);
  const band = new T.Mesh(new T.CylinderGeometry(.076, .076, .07, 16), WeaponModels.palette().yellow); band.rotation.x = PI / 2; band.position.z = .1; g.add(band);
  const band2 = new T.Mesh(new T.TorusGeometry(.074, .012, 8, 18), WeaponModels.palette().red); band2.position.z = -.12; g.add(band2);
  const neck = new T.Mesh(new T.CylinderGeometry(.06, .07, .1, 16), M(0xb5321d, { roughness: .4 })); neck.rotation.x = PI / 2; neck.position.z = .3; g.add(neck);
  const nose = new T.Mesh(new T.ConeGeometry(.105, .32, 20), WeaponModels.palette().red); nose.rotation.x = -PI / 2; nose.position.z = .5; g.add(nose);
  const bulge = new T.Mesh(new T.SphereGeometry(.065, 16, 12), WeaponModels.palette().redDark); bulge.position.z = .36; g.add(bulge);
  const tip = new T.Mesh(new T.ConeGeometry(.036, .13, 14), WeaponModels.palette().cream); tip.rotation.x = -PI / 2; tip.position.z = .71; g.add(tip);
  for (let i = 0; i < 4; i++) {
    const fin = new T.Mesh(new T.BoxGeometry(.016, .19, .18), WeaponModels.palette().redDark); fin.position.z = -.2;
    const a = i * PI / 2 + PI / 4; fin.position.x = Math.cos(a) * .095; fin.position.y = Math.sin(a) * .095; fin.rotation.z = a + PI / 2; g.add(fin);
  }
  const glow = new T.Sprite(new T.SpriteMaterial({ map: _feGlowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xffc070 }));
  glow.position.z = -.36; glow.scale.setScalar(.55); g.add(glow);
  const flame = new T.Sprite(new T.SpriteMaterial({ map: _feFireTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xffd08a }));
  flame.position.z = -.5; flame.scale.set(.8, .8, 1); g.add(flame);
  g.userData.flame = flame; g.userData.glow = glow;
  return g;
};
Combat.spawnRocket = function (pos, vel) {
  const mesh = this.makeRocketMesh(); mesh.position.copy(pos);
  mesh.quaternion.setFromUnitVectors(_F.axisZ, _F.tmpV.copy(vel).normalize());
  scene.add(mesh);
  this.rockets.push({ mesh, pos: pos.clone(), vel: vel.clone(), age: 0, life: 4.8, smokeT: 0 });
};
Combat.removeRocketAt = function (i) {
  const r = this.rockets[i]; scene.remove(r.mesh);
  r.mesh.traverse(o => { if (o.isSprite && o.material) o.material.dispose(); });
  this.rockets.splice(i, 1);
};
Combat.updateRockets = function (dt) {
  const t = _F.time;
  for (let i = this.rockets.length - 1; i >= 0; i--) {
    const r = this.rockets[i]; r.age += dt;
    if (r.age > r.life) { this.explode(r.pos.clone()); this.removeRocketAt(i); continue; }
    const steps = Math.max(1, Math.ceil(r.vel.length() * dt / .3));
    let hit = false;
    for (let s = 0; s < steps && !hit; s++) {
      r.pos.addScaledVector(r.vel, dt / steps);
      const fl = floorLevel(r.pos.x, r.pos.z);
      if (r.pos.y <= fl + .14) { r.pos.y = fl + .14; hit = true; break; }
      if (Math.abs(r.pos.x) > 480 || Math.abs(r.pos.z) > 600) { hit = true; break; }
      // 建筑（含旋转占地与高度）
      for (const lot of lots) {
        const H = Math.max(5.5, lot.n * 3.65 + 0.8) + .2;
        if (r.pos.y > lot.y + H) continue;
        const [u, v] = toLocal(lot, r.pos.x, r.pos.z);
        if (Math.abs(u) < lot.w / 2 + .25 && Math.abs(v) < lot.d / 2 + .3) { hit = true; break; }
      }
      if (hit) break;
      if (Battle.active) {
        for (const rm of Remotes.map.values()) {
          if (!rm.match || !rm.alive || rm.team === Battle.team) continue;
          if (r.pos.distanceToSquared(_F.tmpV.set(rm.x, rm.y + 1.05, rm.z)) < 1.3 * 1.3) { hit = true; break; }
        }
      } else if (r.age > .12) {
        for (const o of crowd) {
          if (o.alive === false) continue;
          const p = o.a.root.position;
          if (r.pos.distanceToSquared(_F.tmpV.set(p.x, p.y + 1.0, p.z)) < 1.0 * 1.0) { hit = true; break; }
        }
        if (!hit && !watch.dead && r.pos.distanceToSquared(_F.tmpV.set(guardX, 1.0, guardZ)) < 1.1 * 1.1) hit = true;
        if (!hit) for (const u of Wanted.police) if (u.alive && r.pos.distanceToSquared(_F.tmpV.set(u.x, u.y + 1.0, u.z)) < 1.1 * 1.1) { hit = true; break; }
      }
    }
    r.mesh.position.copy(r.pos);
    r.mesh.quaternion.setFromUnitVectors(_F.axisZ, _F.tmpV.copy(r.vel).normalize());
    r.smokeT -= dt;
    if (r.smokeT <= 0) {
      r.smokeT = .022;
      feAddSmokePuff(r.pos.clone().add(new T.Vector3(feRand(-.15, .15), feRand(-.1, .15), feRand(-.15, .15))), .42, feRand(1.5, 2.6), feRand(.5, .95), 0xd2cdc4, .46, .55, feRand(-.4, .4), feRand(-.4, .4));
      feAddSprite(_feFireTex, r.pos.clone().addScaledVector(r.vel, -.02), { size0: .42, size1: 1.15, life: .16, opacity: .9, additive: true, color: 0xffb85e, rot: feRand(0, 6) });
      feAddSprite(_feGlowTex, r.pos.clone(), { size0: .7, size1: 1.0, life: .12, opacity: .8, additive: true, color: 0xffc070 });
      if (Math.random() < .45) feAddSpark(r.pos.clone(), null, 1, 2.5, .45, .16, 0xffb85e);
    }
    if (hit) { const p = r.pos.clone(); this.removeRocketAt(i); this.explode(p); }
  }
};
/* 爆炸统一入口 */
Combat.explode = function (pos) {
  const battle = Battle.active;
  Combat.lastExplosion = { x: +pos.x.toFixed(2), y: +pos.y.toFixed(2), z: +pos.z.toFixed(2), t: +_F.time.toFixed(2), minD: +Math.min(...lots.map(l => Math.hypot(pos.x - l.x, pos.z - l.z) - Math.max(l.w, l.d) / 2)).toFixed(1) };
  if (window.__dbgExplode) console.log('explode', JSON.stringify(Combat.lastExplosion));
  const groundY = floorLevel(pos.x, pos.z);
  feFxExplosion(pos, { scale: battle ? .9 : 1.06, floor: groundY, debris: battle ? 9 : 13 });
  feAddSpark(pos, null, 8, 9.5, 1.05, .28, 0xffb85e);
  feSfx('boom'); feSetShake(battle ? .4 : (1.15 - 0.55 * Math.min(1, camera.position.distanceTo(pos) / 60)));
  if (battle) {
    // 对战：爆炸位置与范围伤害完全由服务端判定并广播 mblast / mhurt / mkill
    Net.send({ t: 'mblast', x: feRnd(pos.x), y: feRnd(pos.y), z: feRnd(pos.z) });
    return;
  }
  // 漫游：本地伤害 NPC/自身 + 上报服务器触发局部建筑破坏
  for (const o of crowd) {
    if (o.alive === false) continue;
    const p = o.a.root.position, d = Math.hypot(p.x - pos.x, p.z - pos.z, (p.y + 1.0 - pos.y) * .6);
    if (d < 9.5) this.damageNpc(o, Math.round(150 * (1 - d / 12) + 45), 'rocket', true);
  }
  if (!watch.dead && Math.hypot(guardX - pos.x, guardZ - pos.z) < 10) this.damageGuard(220);
  for (const u of Wanted.police) if (u.alive && Math.hypot(u.x - pos.x, u.z - pos.z) < 9.5) Wanted.damageUnit(u, 180);
  if (typeof RemoteEntities !== 'undefined') for (const c of RemoteEntities.targets()) {
    if (Math.hypot(c.x - pos.x, c.z - pos.z) < 9.5) RemoteEntities.hit(c.ref, 180);
  }
  if (!Wanted.down) {
    const d = Math.hypot(player.x - pos.x, player.y + 1.0 - pos.y, player.z - pos.z);
    if (d < 6.5) Wanted.damage(Math.max(6, Math.round(36 * (1 - d / 7.6))), 'rocket');
  }
  Destruction.explodeAt(pos);
  Net.fx('boom', pos, null, 2);
};

/* ------------------------- NPC 伤害 ------------------------- */
Combat.damageNpc = function (o, dmg, cause, quietCrime) {
  if (o.alive === false) return;
  if (o.hp === undefined) { const hp = (typeof Characters !== 'undefined' && Characters.studentHp) ? Characters.studentHp() : 45; o.hp = hp; o.maxHp = hp; o.alive = true; }
  o.hp -= dmg;
  if (o.hp > 0) return;
  o.hp = 0; o.alive = false; o.deadAt = Game.time; o.respawnAt = Game.time + 38;
  o.a.shadow.visible = false;
  feHitMarker(true); feSfx('kill');
  Wanted.add(1, cause === 'rocket' ? '炸倒学生' : '击倒学生');
};
Combat.damageGuard = function (dmg) {
  if (watch.dead) return;
  if (watch.hp === undefined) { const hp = (typeof Characters !== 'undefined' && Characters.guardHp) ? Characters.guardHp() : 150; watch.hp = hp; watch.maxHp = hp; }
  watch.hp -= dmg;
  if (watch.hp > 0) return;
  watch.hp = 0; watch.dead = true; watch.deadAt = Game.time; watch.respawnAt = Game.time + 46;
  greeting.hidden = true; feHitMarker(true); feSfx('kill');
  Wanted.add(2, '袭击保安');
};

Combat.update = function (t, dt) {
  _F.time = t; _F.dt = dt;
  if (this.fireCd > 0) this.fireCd -= dt;
  if (this.reloadT > 0) {
    this.reloadT -= dt;
    if (this.reloadT <= 0) {
      this.reloadT = 0;
      if (this.armed === 1) this.ammo[1] = WEAPON_DEF[1].mag;
      else if (this.armed === 2 && this.pendingRocket) { this.ammo[2] = Math.min(WEAPON_DEF[2].mag, this.ammo[2] + 1); this.pendingRocket = false; }
      UI.refreshWeaponUI();
    }
  } else if (this.armed === 1 && this.ammo[1] < WEAPON_DEF[1].mag && !Wanted.down && (!Battle.active || (Battle.state === 'live' && Battle.myAlive))) {
    if (this.ammo[1] <= 0) this.startReload();
  }
  // 火箭弹自动补给（1 发 / 3.4 秒，弹药未满且未在手动换弹）
  if (this.ammo[2] < WEAPON_DEF[2].mag) {
    this.rocketAcc += dt;
    if (this.rocketAcc >= WEAPON_DEF[2].resupply) {
      this.rocketAcc = 0; this.ammo[2]++; feSfx('reload'); UI.refreshWeaponUI();
      if (this.armed === 2 && this.reloadT <= 0) { this.reloadT = WEAPON_DEF[2].reload; this.pendingRocket = false; }
    }
  } else this.rocketAcc = 0;
  const wantFire = keys.has('KeyF') || this.fireBtn || this.mouseFire;
  if (wantFire && this.armed > 0) this.tryFire();
  this.updateRockets(dt);
  WeaponModels.update(t, dt);
  _F.uiAcc += dt;
  if (_F.uiAcc > .12) { _F.uiAcc = 0; UI.refreshWeaponUI(); }
  if (_F.hitMarkerUntil && t > _F.hitMarkerUntil) { _F.hitMarkerUntil = 0; const el = $('hitmarker'); if (el) el.hidden = true; }
};

/* 启动时预热开火/爆炸所需的着色器变体，避免首次开火时编译卡顿
   （由 boot.js 在渲染器参数全部就绪后调用） */
function fePrewarmShaders() {
  if (typeof renderer === 'undefined' || !renderer.compile) return;
  const tmp = [];
  const add = (o, key) => { o.position.set(0, -9999, 0); scene.add(o); tmp.push({ o, key }); };
  const skA = 'sprite|' + _feFlashTex.uuid, skN = 'sprite|' + _feSmokeTex.uuid;
  add(new T.Sprite(fePoolTake(skA, () => new T.SpriteMaterial({ transparent: true, depthWrite: false }), m => { m.map = _feFlashTex; m.blending = T.AdditiveBlending; })), skA);
  add(new T.Sprite(fePoolTake(skN, () => new T.SpriteMaterial({ transparent: true, depthWrite: false }), m => { m.map = _feSmokeTex; m.blending = T.NormalBlending; })), skN);
  add(new T.Mesh(_feRingGeo, fePoolTake('shock', () => new T.MeshBasicMaterial({ transparent: true, opacity: .85, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }), m => { m.color.setHex(0xffcf7a); })), 'shock');
  add(new T.Mesh(geo.plane, fePoolTake('decal', () => new T.MeshBasicMaterial({ map: _feScorchTex, transparent: true, opacity: .82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))), 'decal');
  const lg = new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, 0), new T.Vector3(0, 0, 1)]);
  add(new T.Line(lg, fePoolTake('line', () => new T.LineBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending }))), 'line');
  add(new T.Mesh(geo.box, fePoolTake('debris', () => new T.MeshStandardMaterial({ roughness: .85, metalness: .02 }))), 'debris');
  try { renderer.compile(scene, camera); } catch (e) {}
  for (const { o, key } of tmp) { scene.remove(o); fePoolGive(key, o.material); if (o.geometry && o.geometry !== _feRingGeo && o.geometry !== geo.plane && o.geometry !== geo.box) o.geometry.dispose(); }
}
