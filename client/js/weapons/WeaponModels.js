/* =====================================================================
 * 武器模型 v3：更圆润、有质感的程序化火箭筒与步枪
 *  - 材质：MeshStandardMaterial + 程序化 Canvas 贴图（木纹、橄榄绿漆面、拉丝金属）
 *    + 程序化环境反射贴图（CubeTexture），配合场景日光/半球光呈现高光与明暗层次
 *  - 造型：加粗倒角管身、环形加强箍/警示环、木护木、喇叭尾喷、红弹头火箭弹、
 *    机械照门；步枪带红点瞄具、护木、弹匣、枪托与青色点缀
 *  - 第一人称：右下角武器 + 带手指/袖口/手表细节的双手，带呼吸、摆动、
 *    冲刺压低、开火后坐、换弹与落地下沉动画；第三人称与远程单位共用同一模型
 * ===================================================================== */
'use strict';
const WeaponModels = {
  mats: {},
  view: { group: null, launcher: null, rifle: null, katana: null, kick: 0, equip: 0, reload: 0, bob: 0, swayX: 0, swayY: 0, shownWp: -1, inited: false, land: 0, wasGrounded: true, swing: 0 },
  heroShownWp: -1,
  TEX: null, ENV: null, _templates: {}, warmed: false,
  glbTemplates: {}, loading: {}
};
window.WeaponModels = WeaponModels;
WeaponModels.Cap = T.CapsuleGeometry || null;
WeaponModels.capGeo = function (r, len, radial) { return this.Cap ? new T.CapsuleGeometry(r, len, 7, radial || 16) : new T.CylinderGeometry(r, r, len + r * 1.4, radial || 16); };

/* ------------------------- 程序化材质贴图 ------------------------- */
WeaponModels._tex = function (draw, rx, ry) {
  const cv = canvas(128, 128, draw);
  const t = new T.CanvasTexture(cv);
  if (T.SRGBColorSpace) t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(rx || 1, ry || 1);
  t.anisotropy = 4;
  return t;
};
WeaponModels.envMap = function () {
  if (this.ENV !== null) return this.ENV || undefined;
  try {
    const faces = [0, 1, 2, 3, 4, 5].map(i => canvas(64, 64, (g, w, h) => {
      if (i === 2) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e4f4ff'); gr.addColorStop(1, '#9cc9ea'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
      else if (i === 3) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8b978a'); gr.addColorStop(1, '#525c55'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
      else {
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#cfe8fa'); gr.addColorStop(.48, '#f7fbff'); gr.addColorStop(.54, '#b9c7a8'); gr.addColorStop(1, '#77856d');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.fillStyle = 'rgba(255,246,214,.95)'; g.beginPath(); g.arc(w * .62, h * .26, w * .14, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(w * .3, h * .2, w * .16, 0, TAU); g.fill();
      }
    }));
    const tex = new T.CubeTexture(faces);
    if (T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
    tex.needsUpdate = true;
    this.ENV = tex;
  } catch (e) { this.ENV = false; }
  return this.ENV || undefined;
};
WeaponModels.textures = function () {
  if (this.TEX) return this.TEX;
  const wood = this._tex((g, w, h) => {
    g.fillStyle = '#b06a36'; g.fillRect(0, 0, w, h);
    let seed = 1234567;
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 46; i++) {
      const y = rnd() * h, amp = 1 + rnd() * 3, lw = .6 + rnd() * 2.4;
      g.strokeStyle = rnd() < .55 ? 'rgba(90,45,20,' + (.10 + rnd() * .24).toFixed(2) + ')' : 'rgba(238,180,110,' + (.08 + rnd() * .2).toFixed(2) + ')';
      g.lineWidth = lw; g.beginPath();
      for (let x = 0; x <= w; x += 8) { const yy = y + Math.sin(x * .06 + i) * amp; x === 0 ? g.moveTo(x, yy) : g.lineTo(x, yy); }
      g.stroke();
    }
    for (const [kx, ky] of [[34, 40], [96, 86]]) {
      const gr = g.createRadialGradient(kx, ky, 1, kx, ky, 9); gr.addColorStop(0, '#5d3016'); gr.addColorStop(1, '#5d301600');
      g.fillStyle = gr; g.beginPath(); g.ellipse(kx, ky, 11, 6, .3, 0, TAU); g.fill();
    }
  }, 1.6, 1);
  const olive = this._tex((g, w, h) => {
    g.fillStyle = '#7f9a58'; g.fillRect(0, 0, w, h);
    let seed = 7654321;
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 260; i++) {
      g.fillStyle = rnd() < .5 ? 'rgba(55,80,35,' + (rnd() * .16).toFixed(2) + ')' : 'rgba(205,225,160,' + (rnd() * .14).toFixed(2) + ')';
      g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 5, 1 + rnd() * 2);
    }
    g.fillStyle = 'rgba(40,58,26,.20)'; g.fillRect(0, 60, w, 2); g.fillRect(0, 64, w, 1);
  }, 2, 1);
  const metal = this._tex((g, w, h) => {
    g.fillStyle = '#69757f'; g.fillRect(0, 0, w, h);
    let seed = 998877;
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 120; i++) {
      g.strokeStyle = rnd() < .5 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.16)'; g.lineWidth = .6 + rnd();
      const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (rnd() - .5) * 3); g.stroke();
    }
  }, 1.5, 1);
  const poly = this._tex((g, w, h) => {
    g.fillStyle = '#5a6875'; g.fillRect(0, 0, w, h);
    let seed = 31415926;
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 420; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.10)'; g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }
  }, 2, 2);
  this.TEX = { wood, olive, metal, poly };
  return this.TEX;
};

/* ------------------------- 材质缓存 ------------------------- */
WeaponModels.std = function (key, color, opts) {
  if (!this.mats[key]) {
    const env = this.envMap();
    this.mats[key] = new T.MeshStandardMaterial(Object.assign({ color, roughness: .55, metalness: .05, envMap: env, envMapIntensity: .75 }, opts || {}));
  }
  return this.mats[key];
};
WeaponModels.mat = function (c, opts) { // 兼容旧调用
  const key = 'L' + c + JSON.stringify(opts || {});
  if (!this.mats[key]) this.mats[key] = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .55, metalness: .05, envMap: this.envMap(), envMapIntensity: .7 }, opts || {}));
  return this.mats[key];
};
WeaponModels.palette = function () {
  const X = this.textures();
  return {
    olive: this.std('olive', 0xffffff, { map: X.olive, bumpMap: X.olive, bumpScale: .012, roughness: .56, metalness: .14 }),
    oliveDark: this.std('oliveD', 0x51683c, { roughness: .56, metalness: .2 }),
    oliveLite: this.std('oliveL', 0x9bb573, { roughness: .55, metalness: .1 }),
    wood: this.std('wood', 0xffffff, { map: X.wood, bumpMap: X.wood, bumpScale: .018, roughness: .5, metalness: .02 }),
    woodDark: this.std('woodD', 0x7a4424, { roughness: .58, metalness: .02 }),
    steel: this.std('steel', 0xffffff, { map: X.metal, bumpMap: X.metal, bumpScale: .01, roughness: .28, metalness: .72 }),
    steelDark: this.std('steelD', 0x343c44, { roughness: .38, metalness: .62 }),
    dark: this.std('dark', 0x20262c, { roughness: .55, metalness: .28 }),
    rubber: this.std('rubber', 0x1b1f23, { roughness: .95, metalness: 0 }),
    cream: this.std('cream', 0xf2e6c2, { roughness: .48, metalness: .05 }),
    yellow: this.std('yellow', 0xffc53d, { roughness: .36, metalness: .22 }),
    red: this.std('red', 0xe84a2c, { roughness: .28, metalness: .2 }),
    redDark: this.std('redD', 0xb5321d, { roughness: .4, metalness: .15 }),
    navy: this.std('navy', 0x33475a, { roughness: .42, metalness: .45, map: X.poly, bumpMap: X.poly, bumpScale: .008 }),
    slate: this.std('slate', 0x41586c, { roughness: .36, metalness: .52, map: X.poly }),
    teal: this.std('teal', 0x22b5c9, { roughness: .3, metalness: .28 }),
    tealDark: this.std('tealD', 0x0f7c8d, { roughness: .38, metalness: .3 }),
    sand: this.std('sand', 0xd9c592, { roughness: .55, metalness: .08 }),
    guard: this.std('guard', 0x4b6074, { roughness: .44, metalness: .35, map: X.poly, bumpMap: X.poly, bumpScale: .008 }),
    silver: this.std('silver', 0xb9c5ce, { roughness: .22, metalness: .84 }),
    glass: this.std('glass', 0x62e6ff, { roughness: .12, metalness: .1, emissive: 0x1ba6c9, emissiveIntensity: .75, transparent: true, opacity: .88 }),
    orangeGlow: this.std('orangeG', 0xffb14a, { roughness: .35, emissive: 0xff7a1a, emissiveIntensity: .5 })
  };
};

/* ------------------------- 几何小工具 ------------------------- */
WeaponModels.add = function (parent, g, mat, pos, rot, scl) {
  const m = new T.Mesh(g, mat);
  if (pos) m.position.set(pos[0], pos[1], pos[2]);
  if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
  if (scl !== undefined) { if (typeof scl === 'number') m.scale.setScalar(scl); else m.scale.set(scl[0], scl[1], scl[2]); }
  parent.add(m); return m;
};
WeaponModels.bar = function (r, len, seg) { return new T.CylinderGeometry(r, r, len, seg || 30); };
WeaponModels.ring = function (r, tube, seg) { return new T.TorusGeometry(r, tube, 14, seg || 40); };
WeaponModels.ball = function (r) { return new T.SphereGeometry(r, 28, 20); };
WeaponModels.limb = function (from, to, radius, mat, parent) {
  const a = new T.Vector3(from[0], from[1], from[2]), b = new T.Vector3(to[0], to[1], to[2]);
  const d = b.clone().sub(a), len = d.length();
  const m = new T.Mesh(new T.CylinderGeometry(radius * .92, radius, len, 14), mat);
  m.position.copy(a).addScaledVector(d, .5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
  parent.add(m);
  const s1 = new T.Mesh(new T.SphereGeometry(radius, 14, 10), mat); s1.position.copy(a); parent.add(s1);
  const s2 = new T.Mesh(new T.SphereGeometry(radius * .94, 14, 10), mat); s2.position.copy(b); parent.add(s2);
  return m;
};

/* =====================================================================
 * 火箭筒（RPG 风格，指向 -Z，原点在握把/管身中部）
 * ===================================================================== */
WeaponModels.makeLauncher = function () {
  if (this.glbTemplates[2]) return this.glbTemplates[2].clone(true);
  const P = this.palette();
  const g = new T.Group();
  const R = .086;
  // 主管身（橄榄绿漆面）
  this.add(g, this.bar(R, 1.12, 22), P.olive, [0, 0, -.02], [PI / 2, 0, 0]);
  // 前口加强环 + 黄色警示环
  this.add(g, this.ring(R + .004, .018), P.steel, [0, 0, -.60], [0, 0, 0]);
  this.add(g, this.bar(R + .012, .1, 22), P.steel, [0, 0, -.66], [PI / 2, 0, 0]);
  this.add(g, this.ring(R + .014, .012), P.steelDark, [0, 0, -.71], [0, 0, 0]);
  this.add(g, this.bar(R + .011, .07, 22), P.yellow, [0, 0, -.46], [PI / 2, 0, 0]);
  this.add(g, this.ring(R + .013, .008), P.oliveDark, [0, 0, -.425], [0, 0, 0]);
  this.add(g, this.ring(R + .013, .008), P.oliveDark, [0, 0, -.495], [0, 0, 0]);
  // 中段钢箍
  this.add(g, this.bar(R + .01, .06, 22), P.steel, [0, 0, .27], [PI / 2, 0, 0]);
  this.add(g, this.ring(R + .012, .009), P.steelDark, [0, 0, .30], [0, 0, 0]);
  // 尾部喇叭喷口（带唇边与深色内腔）
  this.add(g, new T.CylinderGeometry(.134, R + .002, .2, 22), P.oliveDark, [0, 0, .66], [PI / 2, 0, 0]);
  this.add(g, this.ring(.134, .02), P.steel, [0, 0, .76], [0, 0, 0]);
  this.add(g, new T.CylinderGeometry(.116, .116, .02, 22), P.dark, [0, 0, .765], [PI / 2, 0, 0]);
  this.add(g, this.ring(R + .004, .016), P.rubber, [0, 0, .55], [0, 0, 0]);
  // 木护木（隔热木套 + 三道凸筋 + 两道钢箍）
  this.add(g, this.bar(R + .014, .34, 22), P.wood, [0, 0, .04], [PI / 2, 0, 0]);
  for (const z of [-.08, .04, .16]) this.add(g, this.ring(R + .016, .012), P.woodDark, [0, 0, z], [0, 0, 0]);
  this.add(g, this.bar(R + .019, .03, 22), P.steel, [0, 0, -.205], [PI / 2, 0, 0]);
  this.add(g, this.bar(R + .019, .03, 22), P.steel, [0, 0, .22], [PI / 2, 0, 0]);
  // 已装填火箭弹：卡其弹体 + 橙红弹头 + 米色风帽 + 尾翼
  this.add(g, this.bar(.06, .44, 18), P.cream, [0, 0, -.88], [PI / 2, 0, 0]);
  this.add(g, this.ring(.062, .014), P.red, [0, 0, -.70], [0, 0, 0]);
  this.add(g, this.ring(.062, .012), P.oliveDark, [0, 0, -.98], [0, 0, 0]);
  this.add(g, new T.ConeGeometry(.076, .26, 20), P.red, [0, 0, -1.21], [-PI / 2, 0, 0]);
  this.add(g, this.ball(.076 * .62), P.redDark, [0, 0, -1.09]);
  this.add(g, new T.ConeGeometry(.026, .11, 14), P.cream, [0, 0, -1.375], [-PI / 2, 0, 0]);
  for (let i = 0; i < 4; i++) {
    const a = i * PI / 2 + PI / 4;
    const fin = this.add(g, new T.BoxGeometry(.016, .15, .16), P.redDark, [Math.cos(a) * .078, Math.sin(a) * .078, -.705]);
    fin.rotation.z = a + PI / 2;
  }
  // 机械瞄具（前准星带护圈 + 后照门）
  this.add(g, new T.BoxGeometry(.04, .05, .09), P.steelDark, [0, R + .035, .2]);
  this.add(g, this.ring(.036, .009, 20), P.dark, [0, R + .095, .2]);
  this.add(g, new T.BoxGeometry(.012, .07, .014), P.steelDark, [0, R + .088, .2]);
  this.add(g, new T.BoxGeometry(.03, .06, .05), P.steelDark, [0, R + .05, -.5]);
  this.add(g, this.ring(.03, .008, 18), P.dark, [0, R + .105, -.5]);
  this.add(g, new T.BoxGeometry(.01, .062, .012), P.silver, [0, R + .098, -.5]);
  // 握把 / 扳机 / 护圈 / 前握把
  this.add(g, this.capGeo(.04, .15, 14), P.woodDark, [0, -.165, .215], [-.26, 0, 0]);
  this.add(g, this.ring(.036, .011, 18), P.yellow, [0, -.125, .24], [0, 0, 0], [1, .8, 1]);
  this.add(g, this.ring(.05, .011, 20), P.steelDark, [0, -.075, .12], [0, PI / 2, 0], [1, 1.25, 1]);
  this.add(g, new T.BoxGeometry(.014, .045, .016), P.steel, [0, -.055, .145], [-.3, 0, 0]);
  this.add(g, this.capGeo(.036, .13, 12), P.woodDark, [0, -.155, -.22], [.22, 0, 0]);
  this.add(g, this.bar(.044, .04, 14), P.steel, [0, -.215, -.235], [.22, 0, 0]);
  // 肩托与橡胶垫
  this.add(g, this.bar(.1, .22, 20), P.rubber, [0, -.1, .52], [PI / 2, 0, 0]);
  this.add(g, this.ball(.108), P.rubber, [0, -.1, .63], null, [1, 1, .42]);
  this.add(g, new T.BoxGeometry(.13, .1, .12), P.woodDark, [0, -.075, .43]);
  // 侧面装饰：米色铭牌 + 黄色警示条 + 绑带
  this.add(g, new T.BoxGeometry(.008, .05, .15), P.cream, [R + .004, .012, -.2]);
  this.add(g, new T.BoxGeometry(.01, .018, .11), P.steelDark, [R + .008, .025, -.2]);
  this.add(g, this.ring(R + .016, .01), P.sand, [0, 0, .36], [0, 0, 0]);
  // 精细细节：箍环铆钉、炮口散热槽、背带环、弹头接缝
  for (let i = 0; i < 8; i++) { const a = i * PI / 4; this.add(g, this.ball(.012), P.steelDark, [Math.sin(a) * (R + .017), Math.cos(a) * (R + .017), .27]); }
  for (const z of [-.56, -.6]) for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; this.add(g, new T.BoxGeometry(.016, .026, .06), P.dark, [Math.sin(a) * (R + .013), Math.cos(a) * (R + .013), z]); }
  this.add(g, this.ring(.028, .008, 18), P.steelDark, [R + .028, -.03, .4], [PI / 2, 0, 0]);
  this.add(g, this.ring(.028, .008, 18), P.steelDark, [-R - .028, -.03, -.35], [PI / 2, 0, 0]);
  this.add(g, this.ring(.071, .007, 24), P.steelDark, [0, 0, -1.17], [0, 0, 0]);
  for (let i = 0; i < 6; i++) { const a = i * PI / 3; this.add(g, this.ball(.011), P.steel, [Math.sin(a) * (R + .02), Math.cos(a) * (R + .02), -.66]); }
  return g;
};

/* =====================================================================
 * 步枪（现代紧凑卡宾，指向 -Z）
 * ===================================================================== */
WeaponModels.makeRifle = function () {
  if (this.glbTemplates[1]) return this.glbTemplates[1].clone(true);
  const P = this.palette();
  const g = new T.Group();
  // 上机匣（主盒 + 顶部胶囊圆角）
  this.add(g, new T.BoxGeometry(.082, .1, .34), P.slate, [0, .03, .04]);
  this.add(g, this.capGeo(.03, .3, 12), P.navy, [0, .085, .04], [PI / 2, 0, 0], [1.25, 1, .82]);
  // 顶部导轨齿槽
  for (let i = 0; i < 7; i++) this.add(g, new T.BoxGeometry(.036, .018, .026), P.dark, [0, .123, -.08 + i * .045]);
  // 下机匣 / 弹匣井 / 扳机
  this.add(g, new T.BoxGeometry(.076, .085, .25), P.navy, [0, -.045, .09]);
  this.add(g, new T.BoxGeometry(.07, .11, .1), P.dark, [0, -.095, .0]);
  this.add(g, this.ring(.048, .011, 20), P.dark, [0, -.093, .165], [0, PI / 2, 0], [1, 1.2, 1]);
  this.add(g, new T.BoxGeometry(.014, .042, .016), P.teal, [0, -.07, .18], [-.3, 0, 0]);
  // 枪管 / 护木 / 枪口制退器
  this.add(g, this.bar(.021, .36, 14), P.steel, [0, .03, -.36], [PI / 2, 0, 0]);
  this.add(g, new T.CylinderGeometry(.056, .058, .3, 8), P.guard, [0, .03, -.255], [PI / 2 + PI / 8, 0, 0]);
  for (const z of [-.15, -.27, -.38]) this.add(g, this.ring(.059, .011, 8), P.sand, [0, .03, z], [0, 0, 0]);
  this.add(g, this.bar(.05, .05, 14), P.teal, [0, .03, -.415], [PI / 2, 0, 0]);
  this.add(g, new T.CylinderGeometry(.036, .032, .14, 14), P.dark, [0, .03, -.5], [PI / 2, 0, 0]);
  for (const z of [-.47, -.51]) this.add(g, this.ring(.037, .008, 16), P.steel, [0, .03, z], [0, 0, 0]);
  this.add(g, this.ring(.022, .008, 14), P.orangeGlow, [0, .03, -.573], [0, 0, 0]);
  // 顶部小型红点瞄具
  this.add(g, new T.BoxGeometry(.04, .03, .1), P.dark, [0, .138, .04]);
  this.add(g, this.bar(.033, .12, 18), P.navy, [0, .18, .04], [PI / 2, 0, 0]);
  this.add(g, this.ring(.035, .009, 22), P.teal, [0, .18, -.012], [0, 0, 0]);
  this.add(g, this.ring(.035, .009, 22), P.teal, [0, .18, .092], [0, 0, 0]);
  this.add(g, this.bar(.026, .006, 18), P.glass, [0, .18, -.014], [PI / 2, 0, 0]);
  // 前握把（斜向）
  this.add(g, this.capGeo(.031, .11, 12), P.dark, [0, -.055, -.27], [-.32, 0, 0]);
  this.add(g, this.ring(.033, .008, 14), P.teal, [0, -.105, -.255], [0, 0, 0]);
  // 弧形弹匣（两段 + 青色环）
  this.add(g, new T.BoxGeometry(.05, .17, .09), P.dark, [0, -.175, -.005], [.18, 0, 0]);
  this.add(g, new T.BoxGeometry(.048, .09, .084), P.steelDark, [0, -.275, -.03], [.42, 0, 0]);
  this.add(g, new T.BoxGeometry(.054, .026, .094), P.teal, [0, -.225, -.012], [.18, 0, 0]);
  // 握把 + 扳机护圈
  this.add(g, this.capGeo(.034, .14, 12), P.dark, [0, -.15, .165], [-.3, 0, 0]);
  this.add(g, this.ring(.034, .008, 14), P.tealDark, [0, -.115, .18], [0, 0, 0], [1.15, .7, 1]);
  this.add(g, this.ring(.046, .01, 20), P.steelDark, [0, -.1, .1], [0, PI / 2, 0], [1, 1.2, 1]);
  // 枪托（伸缩托杆 + 托体 + 青色饰条 + 橡胶托底）
  this.add(g, this.bar(.022, .2, 12), P.steel, [0, .03, .3], [PI / 2, 0, 0]);
  this.add(g, new T.BoxGeometry(.058, .105, .19), P.navy, [0, .005, .42]);
  this.add(g, this.capGeo(.028, .17, 12), P.slate, [0, .058, .42], [PI / 2, 0, 0], [1, 1, .8]);
  this.add(g, new T.BoxGeometry(.064, .024, .1), P.teal, [0, .01, .42]);
  this.add(g, new T.BoxGeometry(.066, .13, .036), P.rubber, [0, -.005, .53]);
  // 抛壳窗 / 拉机柄 / 侧面铭牌
  this.add(g, new T.BoxGeometry(.008, .028, .07), P.dark, [.043, .045, .0]);
  this.add(g, new T.BoxGeometry(.008, .028, .07), P.teal, [-.043, .045, .0]);
  this.add(g, new T.BoxGeometry(.05, .018, .028), P.silver, [.05, .06, .07]);
  // 精细细节：护木散热槽、战术灯、弹匣加强筋、导轨螺栓、快慢机
  for (const z of [-.15, -.2, -.25, -.33, -.38]) {
    this.add(g, new T.BoxGeometry(.018, .022, .034), P.dark, [.058, .03, z]);
    this.add(g, new T.BoxGeometry(.018, .022, .034), P.dark, [-.058, .03, z]);
  }
  this.add(g, this.bar(.024, .13, 16), P.dark, [.064, -.012, -.3], [PI / 2, 0, 0]);
  this.add(g, this.bar(.028, .028, 18), P.teal, [.064, -.012, -.368], [PI / 2, 0, 0]);
  this.add(g, this.bar(.021, .012, 18), P.glass, [.064, -.012, -.384], [PI / 2, 0, 0]);
  this.add(g, new T.BoxGeometry(.054, .014, .094), P.slate, [0, -.125, -.004], [.18, 0, 0]);
  this.add(g, new T.BoxGeometry(.052, .014, .09), P.slate, [0, -.2, -.02], [.18, 0, 0]);
  for (const z of [-.08, -.02, .04, .1, .16]) this.add(g, this.bar(.009, .014, 10), P.silver, [.043, .02, z], [0, 0, PI / 2]);
  this.add(g, this.bar(.016, .02, 14), P.silver, [-.047, -.02, .11], [0, 0, PI / 2]);
  this.add(g, new T.BoxGeometry(.05, .016, .06), P.teal, [-.045, .02, .0]);
  return g;
};

/* =====================================================================
 * 第一人称双手（手掌 + 四指 + 拇指 + 袖口 + 袖子 + 手表）
 * ===================================================================== */
WeaponModels.makeHand = function (parent, skin, sleeve, cuff, opts) {
  const G = new T.Group();
  this.add(G, this.ball(.05), skin, [0, 0, 0], null, [1.05, 1.15, .95]);
  for (let i = 0; i < 4; i++) {
    const y = .034 - i * .024;
    this.add(G, this.capGeo(.0145, .042, 8), skin, [-.008, y, -.038 - Math.abs(i - 1.5) * .003], [.5, .15, 0]);
    this.add(G, this.ball(.0155), skin, [-.008, y - .012, -.062]);
  }
  this.add(G, this.capGeo(.018, .04, 8), skin, [.034, .022, -.022], [.35, 0, -.55]);
  if (opts && opts.wrist === false) { parent.add(G); return G; }
  const wc = opts && opts.wrist || [0, -.045, .06];
  const ed = (opts && opts.dir) || [0, 0, 0];
  parent.add(G);
  this.limb([wc[0], wc[1], wc[2]], [0, 0, .025], .043, cuff, parent);
  this.limb([wc[0] + ed[0], wc[1] - .3, wc[2] + .2 + ed[2]], [wc[0], wc[1], wc[2]], .066, sleeve, parent);
  if (opts && opts.watch) {
    this.add(parent, new T.BoxGeometry(.062, .03, .062), this.std('watch', 0x2a3340, { roughness: .4, metalness: .5 }), [wc[0] + .012, wc[1] + .012, wc[2] - .055], [.2, 0, 0]);
    this.add(parent, new T.BoxGeometry(.04, .008, .042), this.std('watchFace', 0x58e0ff, { emissive: 0x2bb8e0, emissiveIntensity: .7, roughness: .2 }), [wc[0] + .014, wc[1] + .03, wc[2] - .062], [.2, 0, 0]);
  }
  return G;
};

WeaponModels.makeFirstPerson = function () {
  const skin = this.std('skin', 0xf3b98d, { roughness: .62, metalness: 0, envMapIntensity: .35 });
  const sleeve = this.std('sleeve', 0x3863c4, { roughness: .72, metalness: 0 });
  const cuff = this.std('cuff', 0x22458f, { roughness: .7, metalness: 0 });
  const root = new T.Group();
  // ---------- 火箭筒第一人称 ----------
  const L = new T.Group();
  const lScale = .66, lPos = [.07, .03, -.02];
  const launcher = this.makeLauncher();
  launcher.name = 'fpWeapon';
  launcher.scale.setScalar(lScale); launcher.position.set(lPos[0], lPos[1], lPos[2]); launcher.rotation.set(.02, -.05, .025);
  L.add(launcher);
  // 右手从右侧握住后握把（手本地：手指朝 -Z，旋转 y=+1.2 后手指向左包住握把，手腕向右下方延伸）
  const rg = new T.Group();
  rg.position.set(lPos[0] + .055, lPos[1] - .165 * lScale, lPos[2] + .215 * lScale + .01);
  rg.rotation.set(.15, 1.15, -.25);
  this.makeHand(rg, skin, sleeve, cuff, { wrist: [0, -.04, .06], watch: true });
  L.add(rg);
  // 左手从下方托住前握把（旋转 y=-1.2 后手指向右上方包住握把）
  const lg = new T.Group();
  lg.position.set(lPos[0] - .045, lPos[1] - .155 * lScale - .01, lPos[2] - .22 * lScale);
  lg.rotation.set(.1, -1.15, .2);
  this.makeHand(lg, skin, sleeve, cuff, { wrist: [-.01, -.04, .06] });
  L.add(lg);
  L.userData = { basePos: new T.Vector3(.3, -.195, -.93), baseRot: new T.Euler(.02, -.035, .035) };
  root.add(L);
  // ---------- 步枪第一人称 ----------
  const R = new T.Group();
  const rScale = .88, rPos = [0, .015, -.03];
  const rifle = this.makeRifle();
  rifle.name = 'fpWeapon';
  rifle.scale.setScalar(rScale); rifle.position.set(rPos[0], rPos[1], rPos[2]); rifle.rotation.set(.012, -.03, 0);
  R.add(rifle);
  const rg2 = new T.Group();
  rg2.position.set(rPos[0] + .052, rPos[1] - .15 * rScale, rPos[2] + .165 * rScale + .01);
  rg2.rotation.set(.16, 1.15, -.28);
  this.makeHand(rg2, skin, sleeve, cuff, { wrist: [0, -.04, .06], watch: true });
  R.add(rg2);
  const lg2 = new T.Group();
  lg2.position.set(rPos[0] - .04, rPos[1] - .06 * rScale - .012, rPos[2] - .27 * rScale);
  lg2.rotation.set(.12, -1.15, .22);
  this.makeHand(lg2, skin, sleeve, cuff, { wrist: [-.01, -.04, .06] });
  R.add(lg2);
  R.userData = { basePos: new T.Vector3(.21, -.14, -.77), baseRot: new T.Euler(.015, -.05, .02) };
  root.add(R);
  // ---------- 3 号武器：双星裁决（太刀）第一人称 ----------
  const K = new T.Group();
  const blade3 = this.spawn(3);
  blade3.name = 'fpWeapon';
  blade3.scale.setScalar(.58); blade3.position.set(.02, -.02, -.02); blade3.rotation.set(-.3, 0, .12);
  K.add(blade3);
  const rg3 = new T.Group();
  rg3.position.set(.045, -.075, .06); rg3.rotation.set(.16, 1.15, -.28);
  this.makeHand(rg3, skin, sleeve, cuff, { wrist: [0, -.04, .06], watch: true });
  K.add(rg3);
  const lg3 = new T.Group();
  lg3.position.set(-.025, -.095, .14); lg3.rotation.set(.12, -1.15, .2);
  this.makeHand(lg3, skin, sleeve, cuff, { wrist: [-.01, -.04, .06] });
  K.add(lg3);
  K.userData = { basePos: new T.Vector3(.26, -.26, -.56), baseRot: new T.Euler(.02, -.06, .1) };
  root.add(K);
  root.visible = false;
  camera.add(root);
  this.view.group = root; this.view.launcher = L; this.view.rifle = R; this.view.katana = K;
  this.view.shownWp = -1;
};

WeaponModels.init = function () {
  if (this.view.inited) return;
  if (!camera.parent) scene.add(camera);
  this.textures();
  this.makeFirstPerson();
  this.view.inited = true;
  // 预热：一次性编译第一人称武器着色器并缓存几何模板，避免每次取出火箭筒卡顿
  setTimeout(() => this.warmup(), 260);
  this.loadGlb(1); this.loadGlb(2);
  if (typeof BossModels !== 'undefined' && BossModels.loadGlb) BossModels.loadGlb('dropWeapon');
};
/* 复用同一份几何/材质，切枪只做 clone，不再每次重建几十个 BufferGeometry */
WeaponModels.template = function (wp) {
  if (wp === 3) {
    if (!this._templates.katana) {
      const g = new T.Group();
      const src = (typeof BossModels !== 'undefined' && BossModels.templates && BossModels.templates.dropWeapon);
      if (src) {
        const blade = src.clone(true);
        blade.scale.setScalar(1.18);
        // 原模型刀柄在 +Y≈0.85、刀尖在 Y=0：先把刀柄中心移到枢轴原点，再整体翻转，
        // 使刀柄朝下后握在手里、刀尖朝前上方（-Z +Y）
        blade.position.y = -.85;
        blade.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
        const pivot = new T.Group();
        pivot.rotation.set(PI - .45, 0, .12);
        pivot.add(blade);
        g.add(pivot);
      } else {
        const blade = new T.Mesh(new T.BoxGeometry(.045, .055, 1.05), this.std('bossBlade', 0xffd76a, { emissive: 0xc06a00, emissiveIntensity: .6, metalness: .8, roughness: .22 }));
        blade.position.set(0, 0, -.45); g.add(blade);
        const hilt = new T.Mesh(new T.CylinderGeometry(.035, .035, .28, 8), this.std('bossHilt', 0x3a2218, { roughness: .8 }));
        hilt.rotation.x = PI / 2; hilt.position.set(0, 0, .16); g.add(hilt);
      }
      this._templates.katana = g;
    }
    return this._templates.katana;
  }
  const k = wp === 2 ? 'launcher' : 'rifle';
  if (!this._templates[k]) this._templates[k] = wp === 2 ? this.makeLauncher() : this.makeRifle();
  return this._templates[k];
};
WeaponModels.spawn = function (wp) { return this.template(wp).clone(); };
WeaponModels.warmup = function () {
  if (this.warmed || !this.view.inited) return;
  this.warmed = true;
  // 两个模板先建好，后续 attachRemote / 第三人称道具都走 clone
  this.template(1); this.template(2); this.template(3);
  const g = this.view.group;
  if (!g) return;
  const was = g.visible, l = this.view.launcher.visible, r = this.view.rifle.visible, k = this.view.katana && this.view.katana.visible;
  g.visible = true; this.view.launcher.visible = true; this.view.rifle.visible = true;
  if (this.view.katana) this.view.katana.visible = true;
  try { renderer.compile(scene, camera); } catch (e) {}
  g.visible = was; this.view.launcher.visible = l; this.view.rifle.visible = r;
  if (this.view.katana) this.view.katana.visible = k;
};

/* ------------------------- 第三人称 / 远程玩家：武器对齐右手掌心 ------------------------- */
WeaponModels.attachRemote = function (rig, wp) {
  if (rig._weaponProp) { rig.body.remove(rig._weaponProp); rig._weaponProp = null; }
  if (!wp) return null;
  const g = this.spawn(wp);
  g.scale.setScalar(wp === 2 ? .88 : .95);
  g.position.set(.24, .56, -.44);
  g.rotation.set(.02, .05, -.03);
  rig.body.add(g);
  rig._weaponProp = g;
  return g;
};
/* 每帧按右手实际手掌骨骼位置对齐，避免枪 / 火箭筒固定在身体坐标悬空 */
WeaponModels.alignToHand = function (rig, wp) {
  const g = rig && rig._weaponProp;
  if (!g || !rig.body) return;
  // 整体 GLB 角色没有可见程序化手臂：武器固定在胸前握持位，跟随整体起伏，不悬空
  if (rig.naiwa) {
    const bob = rig.naiwa.position.y || 0;
    g.position.set(.22, .22 + bob, wp === 2 ? -.42 : -.34);
    g.rotation.set(wp === 2 ? -.02 : -.04, .04, .02 + (rig.naiwa.rotation.z || 0));
    return;
  }
  if (!rig.arms || !rig.arms.length) return;
  const right = rig.arms.find(a => a.s > 0) || rig.arms[0];
  rig.root.updateMatrixWorld(true);
  const hand = right.elbow.localToWorld(new T.Vector3(0, -.30, 0));
  const local = rig.body.worldToLocal(hand.clone());
  g.position.set(local.x + .015, local.y + .02, local.z - (wp === 2 ? .34 : .26));
  const qRoot = new T.Quaternion(), qBody = new T.Quaternion();
  rig.root.getWorldQuaternion(qRoot); rig.body.getWorldQuaternion(qBody);
  g.quaternion.copy(qBody.invert().multiply(qRoot));
  g.rotation.x += wp === 2 ? .04 : -.02;
  g.rotation.y += .04;
};
WeaponModels.poseHoldArms = function (rig, wp) {
  if (!rig || !rig.arms) return;
  for (const { arm, elbow, s } of rig.arms) {
    if (wp === 2) {
      if (s > 0) { arm.rotation.set(.92, 0, -.22); elbow.rotation.set(.48, 0, .08); }
      else { arm.rotation.set(1.24, 0, .50); elbow.rotation.set(.16, 0, -.15); }
    } else if (wp === 1) {
      if (s > 0) { arm.rotation.set(.95, 0, -.18); elbow.rotation.set(.42, 0, .06); }
      else { arm.rotation.set(1.12, 0, .42); elbow.rotation.set(.28, 0, -.12); }
    } else if (wp === 3) {
      if (s > 0) { arm.rotation.set(.78, 0, -.32); elbow.rotation.set(.55, 0, .1); }
      else { arm.rotation.set(.95, 0, .28); elbow.rotation.set(.38, 0, -.12); }
    }
  }
  if (wp > 0) this.alignToHand(rig, wp);
};
WeaponModels.poseRemoteArms = function (r) { if (r && r.weaponProp) this.poseHoldArms(r.rig, r.wp); };
WeaponModels.poseHeroArms = function (rig, wp) { if (wp > 0) this.poseHoldArms(rig, wp); };

/* ------------------------- 每帧：第三人称同步 + 第一人称视图模型动画 ------------------------- */
WeaponModels.update = function (t, dt) {
  if (!this.view.inited) return;
  const wp = Combat.armed | 0;
  const wantHero = wp > 0 && mode !== 2;
  if (this.heroShownWp !== wp) {
    this.heroShownWp = wp;
    if (hero._weaponProp) { hero.body.remove(hero._weaponProp); hero._weaponProp = null; }
    if (wp > 0) {
      const g = this.attachRemote(hero, wp);
      if (g) this.alignToHand(hero, wp);
    }
  }
  if (hero._weaponProp) hero._weaponProp.visible = wantHero;
  if (wp > 0 && mode !== 2 && !driving) this.poseHeroArms(hero, wp);
  const v = this.view;
  v.swing *= Math.exp(-dt * 8);
  if (hero._weaponProp && wp === 3 && v.swing > .01) {
    const sw3 = Math.sin((1 - v.swing) * PI);
    hero._weaponProp.rotation.z += sw3 * 1.35;
    hero._weaponProp.rotation.x += sw3 * .35;
  }
  const deadInMatch = typeof Battle !== 'undefined' && Battle.active && !Battle.myAlive;
  const showFP = wp > 0 && mode === 2 && !driving && !airborne && !Wanted.down && !deadInMatch;
  if (!showFP) { if (v.group.visible) v.group.visible = false; v.shownWp = -1; return; }
  v.group.visible = true;
  if (v.shownWp !== wp) {
    v.shownWp = wp; v.equip = 1;
    v.launcher.visible = wp === 2; v.rifle.visible = wp === 1;
    if (v.katana) v.katana.visible = wp === 3;
  }
  const cur = wp === 2 ? v.launcher : (wp === 3 && v.katana ? v.katana : v.rifle);
  const base = cur.userData.basePos, rot0 = cur.userData.baseRot;
  // 落地下沉
  if (grounded && !v.wasGrounded) v.land = 1;
  v.wasGrounded = grounded;
  v.land *= Math.exp(-dt * 9);
  // 后坐 / 装备收放
  v.kick *= Math.exp(-dt * 10.5);
  v.equip *= Math.exp(-dt * 8.5);
  const bob = amount * (1 - (run || 0) * .25);
  const bx = Math.sin(phase * 2) * .011 * bob, by = Math.abs(Math.cos(phase * 2)) * .009 * bob;
  const breathe = Math.sin(t * 1.7) * .0035 * (1 - bob);
  const sprint = feClamp(((run || 0) - .35) / .6, 0, 1) * amount;
  // 枪口上跳（视觉后坐）
  const kickY = v.kick * (wp === 2 ? .1 : .04), kickZ = v.kick * (wp === 2 ? .17 : .07), kickRot = v.kick * (wp === 2 ? .085 : .035);
  const equipDrop = v.equip * (wp === 2 ? .24 : .18);
  // 换弹：步枪压枪换匣，火箭筒侧倾装填
  let reloadRot = 0, reloadY = 0, reloadZ = 0;
  if (Combat.reloadT > 0 && wp === 1) {
    const k = 1 - Combat.reloadT / WEAPON_DEF[1].reload, s = Math.sin(Math.min(1, k * 1.15) * PI);
    reloadRot = s * .55; reloadY = -s * .14; reloadZ = s * .03;
  } else if (Combat.reloadT > 0 && wp === 2) {
    const k = 1 - Combat.reloadT / WEAPON_DEF[2].reload, s = Math.sin(Math.min(1, k) * PI);
    reloadRot = s * .34; reloadY = -s * .11; reloadZ = s * .02;
  }
  const lower = sprint * (wp === 2 ? .085 : .06) + equipDrop * .6 + v.land * .035;
  const tilt = sprint * (wp === 2 ? .17 : .24);
  const sw = wp === 3 && v.swing > .01 ? Math.sin((1 - v.swing) * PI) : 0;
  cur.position.set(
    base.x + bx + v.land * .01 - sw * .38,
    base.y + by + breathe - lower + reloadY - kickY * .35 + sw * .16,
    base.z + reloadZ + kickZ - sw * .24
  );
  cur.rotation.set(
    rot0.x + kickRot + reloadRot + by * .28 - lower * 1.1 + v.land * .06 - sw * .75,
    rot0.y - bx * 1.4 + tilt * .4 - sw * .4,
    rot0.z + bx * 1.5 + tilt + sw * 1.8
  );
};
WeaponModels.onFireKick = function (wp) { this.view.kick = Math.min(1.7, this.view.kick + (wp === 2 ? 1.3 : .52)); };
WeaponModels.onSwordSwing = function () { this.view.swing = 1; };

/* ------------------------- 真实武器 GLB 懒加载（AKM / 火箭筒） ------------------------- */
WeaponModels.loadGlb = function (wp) {
  if (this.glbTemplates[wp] || this.loading[wp]) return Promise.resolve(this.glbTemplates[wp] || null);
  const file = wp === 2 ? 'rocket_launcher.glb' : 'rifle.glb';
  this.loading[wp] = true;
  const manifest = (typeof BossModels !== 'undefined' && BossModels.fetchManifest)
    ? BossModels.fetchManifest() : Promise.resolve(null);
  return manifest.then(list => {
    if (list && !list.has(file)) throw Error('slot empty');
    return fetch('assets/roles/' + file, { cache: 'no-store' }).then(r => {
      if (!r.ok) throw Error('no glb'); return r.arrayBuffer();
    });
  }).then(buf => {
    if (typeof NaiwaModels === 'undefined') throw Error('no parser');
    const parsed = NaiwaModels.parse(buf);
    return Promise.all(parsed.imageTasks).then(() => {
      const g = parsed.root;
      // 与程序化武器同尺度：步枪长 1.12m，火箭筒长 2.10m，均沿 -Z 指向
      const box = new T.Box3().setFromObject(g);
      const sz = box.getSize(new T.Vector3());
      const scale = (wp === 2 ? 2.10 : 1.12) / Math.max(.001, Math.max(sz.x, sz.y, sz.z));
      g.scale.multiplyScalar(scale);
      g.rotation.y = 0;
      g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
      this.glbTemplates[wp] = g;
      this._onGlbLoaded(wp);
      return g;
    });
  }).catch(() => null).then(g => { this.loading[wp] = false; return g; });
};

WeaponModels._onGlbLoaded = function (wp) {
  this._templates = {};
  const slot = wp === 2 ? this.view.launcher : this.view.rifle;
  if (slot) {
    const old = slot.getObjectByName('fpWeapon');
    if (old) {
      const ng = this.glbTemplates[wp].clone(true);
      ng.name = 'fpWeapon';
      ng.position.copy(old.position); ng.rotation.copy(old.rotation); ng.scale.copy(old.scale);
      slot.remove(old); slot.add(ng);
    }
  }
  // 刷新已装备的第三人称武器
  if (typeof hero !== 'undefined' && hero && hero._weaponProp) {
    hero.body.remove(hero._weaponProp); hero._weaponProp = null;
    hero._weaponProp = this.attachRemote(hero, Combat.armed);
  }
  if (typeof Remotes !== 'undefined' && Remotes.map) {
    for (const r of Remotes.map.values()) if (r.weaponProp) { r.shownWp = -1; Remotes.syncWeapon(r); }
  }
};

/* 太刀 GLB 模板就绪后刷新 3 号武器的第一人称与第三人称显示 */
WeaponModels.onKatanaLoaded = function () {
  delete this._templates.katana;
  const K = this.view.katana;
  if (K) {
    const old = K.getObjectByName('fpWeapon');
    if (old) {
      const ng = this.spawn(3);
      ng.name = 'fpWeapon';
      ng.position.copy(old.position); ng.rotation.copy(old.rotation); ng.scale.copy(old.scale);
      K.remove(old); K.add(ng);
    }
  }
  if (typeof hero !== 'undefined' && hero && Combat.armed === 3) {
    this.attachRemote(hero, 3);
    this.alignToHand(hero, 3);
  }
};
