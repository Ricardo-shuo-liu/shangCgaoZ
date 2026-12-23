/* =====================================================================
 *  扩展层 01：通用工具 / 音效 / 爆炸与弹道特效
 * ===================================================================== */
const _F = {
  time: 0, dt: 0.016,
  uiAcc: 0,
  tmpV: new T.Vector3(), tmpV2: new T.Vector3(), tmpV3: new T.Vector3(),
  tmpQ: new T.Quaternion(), tmpM: new T.Matrix4(),
  axisZ: new T.Vector3(0, 0, 1),
  hitMarkerUntil: 0
};
let FE_RESTORE_SEC = 60;

function feClamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
function feMix(a, b, f) { return a + (b - a) * f; }
function feRand(a, b) { return a + Math.random() * (b - a); }
function feDamp(cur, target, lambda, dt) { return feMix(cur, target, 1 - Math.exp(-lambda * dt)); }
function feDist(ax, az, bx, bz) { return Math.hypot(ax - bx, az - bz); }
function feRnd(a) { return Math.round(a * 100) / 100; }
function feSetText(el, text) { if (el && el.textContent !== text) el.textContent = text; }

/* ------------------------- 合成音效 ------------------------- */
let _feNoiseBuf = null;
function _feAcReady() { return soundOn && ac && ac.state !== 'closed'; }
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
function feNoiseBurst(dur, gain, f0, f1, type = 'lowpass', delay = 0) {
  if (!_feAcReady()) return;
  try {
    const t0 = ac.currentTime + delay;
    const src = ac.createBufferSource(); src.buffer = _feNoise();
    const flt = ac.createBiquadFilter(); flt.type = type;
    flt.frequency.setValueAtTime(Math.max(40, f0), t0);
    flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(Math.max(.0001, gain), t0);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    src.connect(flt); flt.connect(g); g.connect(vol);
    src.start(t0); src.stop(t0 + dur + .03);
  } catch (e) {}
}
function feTone(f0, f1, dur, gain, type = 'sine', delay = 0) {
  if (!_feAcReady()) return;
  try { chirp(f0, dur, Math.max(.001, gain), type, f1, delay); } catch (e) {}
}
function feSfx(kind) {
  if (!_feAcReady()) return;
  switch (kind) {
    case 'rifle': feNoiseBurst(.075, .26, 2400, 420, 'bandpass'); feTone(240, 80, .07, .12, 'square'); break;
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
  }
}

/* ------------------------- 贴图与临时特效 ------------------------- */
const _feFireTex = tex(canvas(128, 128, (g, w, h) => {
  const grd = g.createRadialGradient(64, 64, 1, 64, 64, 63);
  grd.addColorStop(0, '#fffff4'); grd.addColorStop(.18, '#ffe38a'); grd.addColorStop(.42, '#ff9b30cc');
  grd.addColorStop(.72, '#d8481a66'); grd.addColorStop(1, '#a62d0a00');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
}));
const _feSmokeTex = tex(canvas(128, 128, (g, w, h) => {
  const grd = g.createRadialGradient(64, 64, 2, 64, 64, 63);
  grd.addColorStop(0, '#4b4b4bd0'); grd.addColorStop(.5, '#5b5f645c'); grd.addColorStop(1, '#77777700');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
}));
const _feFlashTex = tex(canvas(128, 128, (g, w, h) => {
  const grd = g.createRadialGradient(64, 64, 1, 64, 64, 63);
  grd.addColorStop(0, '#ffffffff'); grd.addColorStop(.3, '#ffeaa6dd'); grd.addColorStop(.62, '#ffb24a55'); grd.addColorStop(1, '#ff9b3000');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
}));
const _feRingGeo = new T.RingGeometry(.72, 1, 42);

const FE_fxList = [];
const FE_debris = [];
const FE_shockList = [];
/* 开火/爆炸不使用动态 PointLight：避免 NUM_POINT_LIGHTS 变化触发着色器重编译，
   以及每帧光照 uniform 重传；闪光由加色贴图呈现。保留空实现兼容旧调用点。 */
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

function feAddSprite(texMap, pos, opts = {}) {
  const key = 'sprite|' + (texMap ? texMap.uuid : '');
  const mat = fePoolTake(key, () => new T.SpriteMaterial({ transparent: true, depthWrite: false }), m => {
    m.map = texMap;
    m.blending = opts.additive ? T.AdditiveBlending : T.NormalBlending;
    m.opacity = opts.opacity ?? 1;
    m.color.setHex(opts.color ?? 0xffffff);
  });
  const sp = new T.Sprite(mat);
  sp.position.copy(pos);
  sp.scale.setScalar(opts.size ?? 1);
  scene.add(sp);
  const item = { sp, mat, matKey: key, age: 0, life: opts.life ?? .5, s0: opts.size0 ?? opts.size ?? 1, s1: opts.size1 ?? (opts.size ?? 1) * 2, o0: opts.opacity ?? 1, vy: opts.vy ?? 0, kind: 'sprite', fadeIn: opts.fadeIn ?? 0 };
  FE_fxList.push(item);
  return item;
}
function feAddShock(pos, color = 0xffcf7a, size = 9, life = .42) {
  if (FE_shockList.length > 14) return;
  const mat = fePoolTake('shock', () => new T.MeshBasicMaterial({ transparent: true, opacity: .85, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }), m => { m.color.setHex(color); m.opacity = .85; });
  const m = new T.Mesh(_feRingGeo, mat);
  m.rotation.x = -PI / 2; m.position.set(pos.x, pos.y + .08, pos.z); m.scale.setScalar(.6);
  scene.add(m);
  FE_shockList.push({ m, mat, age: 0, life, size });
}
function feAddDebris(pos, count, colors, opts = {}) {
  const speed = opts.speed ?? 10, up = opts.up ?? 6, size = opts.size ?? .5, life = opts.life ?? 2.2, spread = opts.spread ?? 1;
  count = Math.min(count, 28);
  for (let i = 0; i < count; i++) {
    if (FE_debris.length > 80) break;
    const c = colors[(Math.random() * colors.length) | 0] ?? 0x777777;
    const mat = fePoolTake('debris', () => new T.MeshLambertMaterial({}), m => { m.color.setHex(c); });
    const s = size * feRand(.45, 1.35);
    const m = new T.Mesh(geo.box, mat);
    m.scale.set(s * feRand(.7, 1.6), s * feRand(.5, 1.3), s * feRand(.6, 1.4));
    m.position.set(pos.x + feRand(-.6, .6) * spread, pos.y + feRand(0, .5), pos.z + feRand(-.6, .6) * spread);
    m.rotation.set(feRand(0, 6), feRand(0, 6), feRand(0, 6));
    scene.add(m);
    const a = feRand(0, TAU), h = feRand(.25, 1) * speed;
    FE_debris.push({ m, mat, vx: Math.cos(a) * h, vy: feRand(.35, 1) * up + (opts.upBias ?? 0), vz: Math.sin(a) * h, rx: feRand(-7, 7), ry: feRand(-5, 5), rz: feRand(-7, 7), age: 0, life: life * feRand(.7, 1.25), floor: opts.floor ?? null });
  }
}
/* 爆炸视觉：火球 + 烟 + 冲击波 + 碎片 */
function feFxExplosion(pos, opts = {}) {
  const scale = opts.scale ?? 1;
  const p = pos.clone ? pos.clone() : new T.Vector3(pos.x, pos.y, pos.z);
  feAddSprite(_feFlashTex, p, { size0: 2.6 * scale, size1: 9.5 * scale, life: .32, opacity: 1, additive: true, fadeIn: 0 });
  feAddSprite(_feFireTex, p.clone().add(new T.Vector3(feRand(-.4, .4), feRand(.2, .7), feRand(-.4, .4))), { size0: 2.2 * scale, size1: 8 * scale, life: .55, opacity: .95, additive: true, vy: 1.6 });
  feAddSprite(_feFireTex, p.clone().add(new T.Vector3(feRand(-.8, .8), feRand(.6, 1.3), feRand(-.8, .8))), { size0: 1.6 * scale, size1: 6 * scale, life: .5, opacity: .85, additive: true, vy: 2.4, color: 0xffd6a0 });
  for (let i = 0; i < 4; i++) {
    feAddSprite(_feSmokeTex, p.clone().add(new T.Vector3(feRand(-1.3, 1.3) * scale, feRand(.8, 2.4) * scale, feRand(-1.3, 1.3) * scale)), { size0: 1.8 * scale, size1: feRand(5.5, 8.5) * scale, life: feRand(1.1, 1.7), opacity: .62, vy: feRand(1.2, 2.6), color: 0x555a60 });
  }
  feAddShock(p, 0xffc56e, 8.5 * scale, .42);
  feAddDebris(p.clone().add(new T.Vector3(0, .4, 0)), opts.debris ?? 10, opts.colors ?? [0x8a7a6a, 0x6f6a64, 0x9b8a74, 0x54504c], { speed: 9 * scale, up: 6 * scale, size: .42 * scale, floor: opts.floor ?? null, spread: scale });
  // 闪光照明（加色光晕贴图，无动态灯光）
  if (opts.light !== false && FE_fxList.length < 60) feAddSprite(_feFlashTex, p.clone().add(new T.Vector3(0, .5, 0)), { size0: 4 * scale, size1: 13 * scale, life: .28, opacity: .65, additive: true, color: 0xffb35a });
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
function feFxTracer(from, to, color = 0xffe08a, life = .09, width = 1) {
  if (FE_fxList.length > 70) return;
  const g = feTakeTraceGeo(from, to);
  const mat = fePoolTake('line', () => new T.LineBasicMaterial({ transparent: true, opacity: .92, depthWrite: false, blending: T.AdditiveBlending }), m => { m.color.setHex(color); m.opacity = .92; });
  const m = new T.Line(g, mat);
  scene.add(m);
  FE_fxList.push({ kind: 'line', line: m, mat, age: 0, life, width });
}
function feFxMuzzle(pos, size = .9) {
  feAddSprite(_feFlashTex, pos.clone(), { size0: size * .9, size1: size * 1.5, life: .07, opacity: 1, additive: true });
}
function feUpdateFx(dt) {
  for (let i = FE_fxList.length - 1; i >= 0; i--) {
    const f = FE_fxList[i]; f.age += dt;
    const k = f.age / f.life;
    if (k >= 1) {
      if (f.kind === 'sprite') { scene.remove(f.sp); fePoolGive(f.matKey, f.mat); }
      else if (f.kind === 'line') { scene.remove(f.line); fePoolGive('traceGeo', f.line.geometry); fePoolGive('line', f.mat); }
      FE_fxList.splice(i, 1); continue;
    }
    if (f.kind === 'sprite') {
      const s = feMix(f.s0, f.s1, 1 - Math.pow(1 - k, 2.2));
      f.sp.scale.setScalar(s);
      f.sp.position.y += f.vy * dt;
      f.mat.opacity = f.o0 * (k < .12 ? k / .12 : Math.pow(1 - k, 1.15));
    } else if (f.kind === 'line') {
      f.line.material.opacity = .92 * (1 - k);
    }
  }
  for (let i = FE_debris.length - 1; i >= 0; i--) {
    const d = FE_debris[i]; d.age += dt;
    if (d.age >= d.life) { scene.remove(d.m); fePoolGive('debris', d.mat); FE_debris.splice(i, 1); continue; }
    d.vy -= 17 * dt;
    d.m.position.x += d.vx * dt; d.m.position.y += d.vy * dt; d.m.position.z += d.vz * dt;
    const fl = d.floor !== null && d.floor !== undefined ? d.floor : floorLevel(d.m.position.x, d.m.position.z);
    if (d.m.position.y < fl + .1) {
      d.m.position.y = fl + .1;
      if (Math.abs(d.vy) > 1.6) { d.vy = -d.vy * .34; d.vx *= .62; d.vz *= .62; d.rx *= .5; d.ry *= .5; d.rz *= .5; }
      else { d.vx *= .82; d.vz *= .82; d.vy = 0; d.rx = d.ry = d.rz = 0; }
    }
    d.m.rotation.x += d.rx * dt; d.m.rotation.y += d.ry * dt; d.m.rotation.z += d.rz * dt;
    if (d.age > d.life - .45) { const s = Math.max(.02, (d.life - d.age) / .45); d.m.scale.multiplyScalar(Math.pow(s, .35 * dt * 6)); }
  }
  for (let i = FE_shockList.length - 1; i >= 0; i--) {
    const s = FE_shockList[i]; s.age += dt;
    const k = s.age / s.life;
    if (k >= 1) { scene.remove(s.m); fePoolGive('shock', s.mat); FE_shockList.splice(i, 1); continue; }
    s.m.scale.setScalar(feMix(.7, s.size, 1 - Math.pow(1 - k, 2.4)));
    s.mat.opacity = .85 * (1 - k) * (1 - k);
  }
}
function feClearFx() {
  for (const f of FE_fxList) {
    if (f.kind === 'sprite') { scene.remove(f.sp); fePoolGive(f.matKey, f.mat); }
    else if (f.kind === 'line') { scene.remove(f.line); f.line.geometry.dispose(); fePoolGive('line', f.mat); }
  }
  FE_fxList.length = 0;
  for (const d of FE_debris) { scene.remove(d.m); fePoolGive('debris', d.mat); }
  FE_debris.length = 0;
  for (const s of FE_shockList) { scene.remove(s.m); fePoolGive('shock', s.mat); }
  FE_shockList.length = 0;
}
/* 受击/命中提示 */
function feHitMarker(kill = false) {
  _F.hitMarkerUntil = _F.time + (kill ? .42 : .13);
  const el = $('hitmarker');
  if (!el) return;
  el.hidden = false;
  el.classList.toggle('kill', !!kill);
  el.style.transform = 'scale(' + (kill ? 1.35 : 1) + ')';
}
function feDamageFlash() {
  const el = $('damageFlash');
  if (!el) return;
  el.classList.add('show');
  clearTimeout(feDamageFlash._t);
  feDamageFlash._t = setTimeout(() => el.classList.remove('show'), 120);
}
function feSetShake(v) { Combat.shake = Math.max(Combat.shake || 0, v); }

/* 启动时预热开火/爆炸着色器变体，避免首次开火时编译卡顿 */
(function fePrewarmShaders() {
  if (typeof renderer === 'undefined' || !renderer.compile) return;
  const tmp = [];
  const add = (o, key) => { o.position.set(0, -9999, 0); scene.add(o); tmp.push({ o, key }); };
  const skA = 'sprite|' + _feFlashTex.uuid, skN = 'sprite|' + _feSmokeTex.uuid;
  add(new T.Sprite(fePoolTake(skA, () => new T.SpriteMaterial({ transparent: true, depthWrite: false }), m => { m.map = _feFlashTex; m.blending = T.AdditiveBlending; })), skA);
  add(new T.Sprite(fePoolTake(skN, () => new T.SpriteMaterial({ transparent: true, depthWrite: false }), m => { m.map = _feSmokeTex; m.blending = T.NormalBlending; })), skN);
  add(new T.Mesh(_feRingGeo, fePoolTake('shock', () => new T.MeshBasicMaterial({ transparent: true, opacity: .85, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }))), 'shock');
  const lg = new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, 0), new T.Vector3(0, 0, 1)]);
  add(new T.Line(lg, fePoolTake('line', () => new T.LineBasicMaterial({ transparent: true, opacity: .92, depthWrite: false, blending: T.AdditiveBlending }))), 'line');
  add(new T.Mesh(geo.box, fePoolTake('debris', () => new T.MeshLambertMaterial({}))), 'debris');
  try { renderer.compile(scene, camera); } catch (e) {}
  for (const { o, key } of tmp) { scene.remove(o); fePoolGive(key, o.material); if (o.geometry && o.geometry !== _feRingGeo && o.geometry !== geo.box) o.geometry.dispose(); }
})();
