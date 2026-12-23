/* =====================================================================
 * 局部建筑破坏（多阶段）：把每栋楼划分成许多“破坏单元”，火箭单次只影响 1~3 个单元。
 *  - 第 1 级：外墙炸开局部缺口（露筋、碎石、火焰与烟）
 *  - 第 2 级：重复命中同一区域 → 缺口扩大、楼板外翻、更多断梁与碎石
 *  - 第 3 级：完全坍塌 → 大块楼板塌落、碎石堆外溢、明火与浓烟柱
 * 默认 10 秒后逐块自动修复；联机时由服务器权威计算并限制单栋同时受损比例，
 * 升级不刷新修复计时（无法通过连续轰炸“续命”）。
 * ===================================================================== */
'use strict';
const Destruction = {
  cfg: null,
  prepped: false,
  preparedLots: [],
  mats: {},
  lastRemoteToast: -99,
  lastRepairToast: -99
};
Destruction.init = function () {
  const B = window.CAMPUS_BATTLE || {};
  this.cfg = Object.assign({ blastRadius: 8.5, blastMaxCells: 3, maxDamagedRatio: 0.25, minMaxDamagedCells: 2 }, B.roamDestruction || {});
  this.prepared = true;
  this.preparedLots = lots.filter(o => o.w && o.d && o.n);
};
Destruction.cellMeta = function (lot) {
  if (lot._dm) return lot._dm;
  // 与服务端共享同一份网格定义（shared/buildings.json → client/js/config.js）
  const shared = (window.CAMPUS_BUILDINGS || [])[lots.indexOf(lot)];
  const cols = (shared && shared.cols) || clamp(Math.floor(lot.w / 7 + 0.5), 3, 8);
  const rows = (shared && shared.rows) || clamp(Math.floor(lot.d / 9 + 0.5), 1, 3);
  const levels = (shared && shared.levels) || (lot.n >= 4 ? 4 : (lot.n >= 2 ? 2 : 1));
  const H = (shared && shared.H) || Math.max(5.5, lot.n * 3.65 + 0.8);
  const dm = {
    cols, rows, levels, H, cellW: lot.w / cols, cellD: lot.d / rows, cellH: H / levels,
    count: cols * rows * levels, damaged: new Uint8Array(cols * rows * levels), stage: new Uint8Array(cols * rows * levels),
    repairAt: new Float64Array(cols * rows * levels),
    parts: null, visuals: {}, mapped: false
  };
  lot._dm = dm;
  return dm;
};
Destruction.mat = function (c) {
  if (!this.mats[c]) this.mats[c] = new T.MeshLambertMaterial({ color: c });
  return this.mats[c];
};
Destruction.refreshStatic = function () {
  fullScene = false;
  prevCam.set(1e5, 1e5, 1e5); lastYaw = 999; lastPitch = 999;
  renderer.shadowMap.needsUpdate = true;
  if (typeof poolView !== 'undefined') poolView = null;
};

/* 为地块的每个实例计算它覆盖的破坏单元（单单元小件 / 跨单元结构大件） */
Destruction.buildMap = function (lot) {
  const dm = this.cellMeta(lot);
  if (dm.mapped) return;
  dm.mapped = true; dm.parts = [];
  const cw = dm.cellW, cd = dm.cellD, ch = dm.cellH;
  for (const p of lot.parts || []) {
    let kind = null, mesh = null, sec = null, orig = null;
    const s = sectors.find(o => o.o === p.mesh);
    if (s) { kind = 'sector'; sec = s; mesh = s.o; orig = s.source.slice(p.start * 16, p.end * 16); }
    else if (p.mesh && p.mesh.instanceMatrix) { kind = 'direct'; mesh = p.mesh; orig = p.mesh.instanceMatrix.array.slice(p.start * 16, p.end * 16); }
    else continue;
    const n = (orig.length / 16) | 0;
    if (n <= 0) continue;
    const geo = mesh.geometry;
    if (!geo.boundingBox) geo.computeBoundingBox();
    const bb = geo.boundingBox;
    const bx = (bb.max.x - bb.min.x) / 2, by = (bb.max.y - bb.min.y) / 2, bz = (bb.max.z - bb.min.z) / 2;
    const mx = (bb.max.x + bb.min.x) / 2, my = (bb.max.y + bb.min.y) / 2, mz = (bb.max.z + bb.min.z) / 2;
    const part = { kind, mesh, sec, start: p.start, end: p.end, orig, entries: [], dirty: false };
    for (let i = 0; i < n; i++) {
      const o = i * 16;
      const wx = orig[o + 12] + orig[o] * mx + orig[o + 4] * my + orig[o + 8] * mz;
      const wy = orig[o + 13] + orig[o + 1] * mx + orig[o + 5] * my + orig[o + 9] * mz;
      const wz = orig[o + 14] + orig[o + 2] * mx + orig[o + 6] * my + orig[o + 10] * mz;
      const r = Math.max(.05,
        Math.hypot(orig[o] * bx, orig[o + 1] * bx, orig[o + 2] * bx) +
        Math.hypot(orig[o + 4] * by, orig[o + 5] * by, orig[o + 6] * by) +
        Math.hypot(orig[o + 8] * bz, orig[o + 9] * bz, orig[o + 10] * bz));
      const [u, v] = toLocal(lot, wx, wz);
      const h = wy - lot.y;
      const range = (val, size, cnt) => {
        let a = clamp(Math.floor((val - r + size / 2) / size), 0, cnt - 1);
        let b = clamp(Math.floor((val + r + size / 2) / size), 0, cnt - 1);
        return [a, b];
      };
      const [c0, c1] = range(u, cw, dm.cols), [r0, r1] = range(v, cd, dm.rows), [l0, l1] = range(h, ch, dm.levels);
      const entry = { i, hidden: false };
      if (c0 === c1 && r0 === r1 && l0 === l1) entry.single = (l0 * dm.rows + r0) * dm.cols + c0;
      else {
        const cells = [];
        for (let l = l0; l <= l1; l++) for (let rr = r0; rr <= r1; rr++) for (let c = c0; c <= c1; c++) cells.push((l * dm.rows + rr) * dm.cols + c);
        entry.cover = cells;
        entry.need = Math.max(1, Math.ceil(cells.length * 0.6));
      }
      part.entries.push(entry);
    }
    dm.parts.push(part);
  }
};
Destruction.entryCovered = function (dm, e) {
  if (e.single !== undefined) return dm.damaged[e.single] === 1;
  let n = 0; for (const c of e.cover) if (dm.damaged[c]) n++;
  return n >= e.need;
};
Destruction.recomputeLot = function (lot) {
  const dm = lot._dm; if (!dm || !dm.parts) return;
  let changed = false;
  for (const part of dm.parts) {
    let partDirty = false;
    const target = part.kind === 'sector' ? part.sec.source : part.mesh.instanceMatrix.array;
    for (const e of part.entries) {
      const hide = this.entryCovered(dm, e);
      if (hide === e.hidden) continue;
      e.hidden = hide; partDirty = true;
      const off = (part.start + e.i) * 16;
      if (hide) { for (let k = 0; k < 16; k++) target[off + k] = 0; }
      else { for (let k = 0; k < 16; k++) target[off + k] = part.orig[e.i * 16 + k]; }
    }
    if (partDirty) { part.dirty = true; changed = true; part.mesh.instanceMatrix.needsUpdate = true; }
  }
  if (changed) this.refreshStatic();
  return changed;
};

/* ------------------------- 受损单元的分级 3D 表现 ------------------------- */
Destruction.makeVisual = function (lot, dm, cell) {
  const col = cell % dm.cols, row = Math.floor(cell / dm.cols) % dm.rows, lev = Math.floor(cell / (dm.cols * dm.rows));
  const stage = clamp(dm.stage[cell] || 1, 1, 3);
  const uc = -lot.w / 2 + (col + .5) * dm.cellW, vc = -lot.d / 2 + (row + .5) * dm.cellD, hc = (lev + .5) * dm.cellH;
  const [wx, wz] = fromLocal(lot, uc, vc);
  const root = group(scene, wx, lot.y, wz); root.rotation.y = lot.rot || 0;
  const g = group(root, 0, hc, 0);
  const cw = dm.cellW, ch = dm.cellH;
  const dep = Math.min(lot.d + .7, dm.cellD + (stage >= 3 ? 1.9 : stage === 2 ? 1.1 : .6));
  const openW = cw * (stage >= 3 ? 1.03 : stage === 2 ? .94 : .84);
  const openH = ch * (stage >= 3 ? .98 : stage === 2 ? .88 : .74);
  // 破损单元内部的黑暗空腔
  const cav = new T.Mesh(geo.box, this.mat(stage >= 3 ? 0x120e0c : 0x1a1310));
  cav.scale.set(openW, openH, dep); g.add(cav);
  // 随机数（固定种子）
  const rnd = (function (seed) { return function () { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; })(cell * 7919 + lot.x * 131 + 17 + stage * 1013);
  const rndR = (a, b) => a + rnd() * (b - a);
  // 破损混凝土边缘
  const edge = this.mat(0x8d8579), edgeD = this.mat(0x6c655d), slabM = this.mat(0x9a9184), slabD = this.mat(0x7d766c), rebarM = this.mat(0x4a3a32);
  const rim = [[openW * .97, openH * .11, dep + .12, 0, openH * .51, 0, edge], [openW * .95, openH * .1, dep + .1, 0, -openH * .51, 0, edgeD],
    [openW * .075, openH * .84, dep + .14, -openW * .49, 0, 0, edge], [openW * .075, openH * .84, dep + .14, openW * .49, 0, 0, edgeD]];
  for (const [sx, sy, sz, px, py, pz, c] of rim) {
    const m = new T.Mesh(geo.box, c); m.scale.set(sx, sy, sz); m.position.set(px, py, pz); m.rotation.z = rndR(-.05, .05); g.add(m);
  }
  // 第 2/3 级：缺口边缘出现参差不齐的断口混凝土块
  const jag = stage === 1 ? 0 : stage === 2 ? 5 : 9;
  for (let i = 0; i < jag; i++) {
    const top = rnd() < .55;
    const jw = rndR(cw * .16, cw * .34), jh = rndR(ch * .08, ch * .19);
    const m = new T.Mesh(geo.box, this.mat(rnd() < .5 ? 0x8d8579 : 0x7a736a));
    m.scale.set(jw, jh, dep * rndR(.55, .95));
    m.position.set(rndR(-openW * .4, openW * .4), (top ? 1 : -1) * openH * .5 + (top ? -jh * .2 : jh * .2), rndR(-.2, .2));
    m.rotation.set(rndR(-.15, .15), 0, rndR(-.45, .45)); g.add(m);
  }
  // 外露楼板与断梁
  const slabCount = 2 + stage;
  for (let i = 0; i < slabCount; i++) {
    const slab = new T.Mesh(geo.box, i % 2 ? slabM : slabD);
    const sw = cw * rndR(.5, .92), sd = rndR(1.2, 2.8) * (stage >= 3 ? 1.25 : 1);
    slab.scale.set(sw, .2, sd);
    slab.position.set(rndR(-cw * .24, cw * .24), -ch * .05 + rndR(-.22, .22), rndR(-.35, .35) * dep);
    slab.rotation.set(rndR(-.28, .28) + (stage >= 3 ? rndR(-.3, .3) : 0), rndR(-.22, .22), rndR(-.32, .32) + (rnd() < .5 ? .16 : -.16) * stage);
    g.add(slab);
  }
  // 第 3 级 / 部分第 2 级：向外倾斜、快要塌落的大块楼板
  const falling = stage === 1 ? 0 : stage === 2 ? 1 : 3;
  for (let i = 0; i < falling; i++) {
    const fs = new T.Mesh(geo.box, i % 2 ? slabM : slabD);
    const sw = cw * rndR(.42, .7), sd = rndR(2.0, 3.6);
    fs.scale.set(sw, .24, sd);
    const side = (i % 2 ? 1 : -1) * (row === 0 ? -1 : 1);
    fs.position.set(rndR(-cw * .2, cw * .2), -openH * .28 + rndR(-.1, .25), side * (dep * .28 + rndR(0, .5)));
    fs.rotation.set(side * rndR(.32, .72) * (stage >= 3 ? 1 : .65), rndR(-.2, .2), rndR(-.28, .28));
    g.add(fs);
  }
  // 钢筋：等级越高越多越弯
  const bars = 3 + stage * 2 + (stage >= 3 ? 2 : 0);
  for (let i = 0; i < bars; i++) {
    const bar = new T.Mesh(geo.cyl, rebarM);
    const bl = rndR(1.2, 2.6) * (stage >= 3 ? 1.25 : 1);
    bar.scale.set(.085, bl, .085);
    bar.position.set(rndR(-cw * .36, cw * .36), rndR(-ch * .28, ch * .28), (rnd() < .5 ? -1 : 1) * (dep / 2 + rndR(.3, .8)));
    bar.rotation.set(rndR(1.0, 2.0) * (rnd() < .5 ? -1 : 1), 0, rndR(-.55, .55));
    g.add(bar);
  }
  // 地面碎石堆（等级越高越多、越向外溢出）
  const outerSide = row === 0 ? -1 : 1;
  const rub = group(root, 0, .03, 0);
  const rubCols = [0x7b746a, 0x8c8377, 0x655f58, 0x9a8f80, 0x59463c, 0xa39884];
  const rubN = 6 + stage * 4;
  for (let i = 0; i < rubN; i++) {
    const m = new T.Mesh(geo.box, this.mat(rubCols[i % rubCols.length]));
    const big = stage >= 3 && i < 3;
    const w = big ? rndR(1.1, 1.9) : rndR(.42, 1.2), h = big ? rndR(.32, .52) : rndR(.16, .48) * (lev === 0 ? 1.3 : .8), d = big ? rndR(1.0, 1.8) : rndR(.42, 1.05);
    m.scale.set(w, h, d);
    const reach = (stage === 1 ? rndR(-.2, .7) : stage === 2 ? rndR(-.1, 1.35) : rndR(.1, 2.3));
    m.position.set(rndR(-cw * .46, cw * .46), h * .5 + .02, outerSide * (lot.d / 2 + reach) + rndR(-.35, .35));
    m.rotation.set(rndR(-.25, .25), rndR(0, 6), rndR(-.25, .25)); rub.add(m);
  }
  if (stage >= 3) {
    // 坍塌等级：两根歪倒的梁柱压在碎石堆上
    for (let i = 0; i < 2; i++) {
      const beam = new T.Mesh(geo.box, this.mat(i ? 0x6c655d : 0x8d8579));
      beam.scale.set(rndR(.3, .45), rndR(.3, .45), rndR(2.4, 3.8));
      beam.position.set(rndR(-cw * .34, cw * .34), rndR(.25, .5), outerSide * (lot.d / 2 + rndR(.6, 1.5)));
      beam.rotation.set(outerSide * rndR(-.28, .12), rndR(-.5, .5), rndR(-.4, .4)); rub.add(beam);
    }
  }
  // 火焰与烟：只在朝外面喷出；等级越高火越多越大、烟柱越高
  const sprites = [];
  for (const side of [-1, 1]) {
    if (dm.rows > 1) {
      if (row === 0 && side === 1) continue;
      if (row === dm.rows - 1 && side === -1) continue;
    }
    const fz = side * (dep / 2 + .3);
    const fx0 = rndR(-cw * .2, cw * .2), fy0 = lev === 0 ? -hc + .85 : rndR(-ch * .2, ch * .12);
    const fireN = stage === 1 ? 2 : stage === 2 ? 3 : 4;
    for (let k = 0; k < fireN; k++) {
      const fs = new T.Sprite(new T.SpriteMaterial({ map: _feFireTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .9 }));
      const spread = k ? rndR(-cw * .32, cw * .32) : 0;
      fs.position.set(fx0 + spread, fy0 + (k ? rndR(-.25, .6) : 0), fz + k * .1 + (k ? rndR(-.1, .1) : 0));
      const baseSz = (lev === 0 ? 2.25 : 1.65) * (stage === 1 ? 1 : stage === 2 ? 1.2 : 1.45);
      fs.scale.setScalar(baseSz * (k ? rndR(.6, .9) : 1)); g.add(fs);
      sprites.push({ fs, ph: rndR(0, 6), baseY: fs.position.y, x0: fs.position.x, y0: fs.position.y, sz: baseSz * (k ? .8 : 1.05) });
    }
    const smokeN = stage === 1 ? 1 : stage === 2 ? 2 : 3;
    for (let k = 0; k < smokeN; k++) {
      const ss = new T.Sprite(new T.SpriteMaterial({ map: _feSmokeTex, transparent: true, depthWrite: false, opacity: stage >= 3 ? .62 : .5, color: stage >= 3 ? 0x4b4741 : 0x8f8a82 }));
      ss.position.set(fx0 + rndR(-.5, .5), fy0 + 1.5 + k * 1.1, fz + .18 + k * .1);
      const ssz = (lev === 0 ? 3.1 : 2.4) * (stage === 1 ? 1 : stage === 2 ? 1.2 : 1.55);
      ss.scale.setScalar(ssz); g.add(ss);
      sprites.push({ ss, ph: rndR(0, 6), baseY: ss.position.y, x0: ss.position.x, y0: ss.position.y, sz: ssz, rise: stage >= 3 ? 4.2 : 3.0 });
    }
  }
  dm.visuals[cell] = { root, sprites, stage };
};
Destruction.removeVisual = function (dm, cell) {
  const v = dm.visuals[cell]; if (!v) return;
  for (const s of v.sprites) { if (s.fs && s.fs.material) s.fs.material.dispose(); if (s.ss && s.ss.material) s.ss.material.dispose(); }
  scene.remove(v.root); delete dm.visuals[cell];
};
Destruction.damageCell = function (lot, cell, repairAt, opts) {
  opts = opts || {};
  const dm = this.cellMeta(lot);
  if (cell < 0 || cell >= dm.count) return false;
  if (dm.damaged[cell]) { if (repairAt) dm.repairAt[cell] = repairAt; return false; }
  dm.damaged[cell] = 1; dm.repairAt[cell] = repairAt || 0;
  dm.stage[cell] = clamp(opts.stage || 1, 1, 3);
  this.buildMap(lot); this.recomputeLot(lot);
  if (!opts.noVisual) this.makeVisual(lot, dm, cell);
  return true;
};
/* 已受损单元再次被命中：升级破坏等级（2 级 / 3 级坍塌），重建该单元视觉 */
Destruction.upgradeCell = function (lot, cell, stage) {
  const dm = lot._dm; if (!dm || cell < 0 || cell >= dm.count || !dm.damaged[cell]) return false;
  stage = clamp(stage | 0, 1, 3);
  const cur = dm.stage[cell] || 1;
  if (stage <= cur) return false;
  dm.stage[cell] = stage;
  this.removeVisual(dm, cell);
  this.makeVisual(lot, dm, cell);
  return true;
};
Destruction.repairCell = function (lot, cell, silent) {
  const dm = lot._dm; if (!dm || cell < 0 || cell >= dm.count) return false;
  if (!dm.damaged[cell]) return false;
  dm.damaged[cell] = 0; dm.repairAt[cell] = 0; dm.stage[cell] = 0;
  this.removeVisual(dm, cell); this.recomputeLot(lot);
  if (!silent) {
    const t = Game.time;
    if (t - this.lastRepairToast > 1.2) { this.lastRepairToast = t; toast('🏗️ ' + lot.name + ' 的受损部位已自动修复'); }
  }
  return true;
};
Destruction.damagedCount = function (lot) {
  const dm = lot._dm; if (!dm) return 0;
  let n = 0; for (let i = 0; i < dm.count; i++) if (dm.damaged[i]) n++; return n;
};

/* ------------------------- 服务端事件 ------------------------- */
Destruction.onServerDamage = function (m) {
  const lot = lots[m.lot | 0]; if (!lot) return;
  const dm = this.cellMeta(lot);
  const ms = m.repairMs || Net.repairMs || 10000;
  const repairAt = Game.time + ms / 1000;
  let added = 0, upgraded = 0, maxStage = 0;
  for (const c of m.cells || []) if (this.damageCell(lot, c | 0, repairAt, { stage: 1 })) added++;
  for (const u of m.ups || []) {
    if (Array.isArray(u)) {
      const st = u[1] | 0;
      if (this.upgradeCell(lot, u[0] | 0, st)) { upgraded++; if (st > maxStage) maxStage = st; }
    }
  }
  if (!added && !upgraded) return;
  const secs = Math.round(ms / 1000);
  if (m.by === Net.id) {
    if (added) {
      Wanted.add(2, '炸坏' + lot.name + '墙体');
      toast('💥 命中' + lot.name + '，炸开 ' + added + ' 处墙体（约 ' + secs + ' 秒后自动修复）');
    }
    if (upgraded) {
      if (!added) Wanted.add(2, '重创' + lot.name + '墙体');
      toast('💥 ' + lot.name + (maxStage >= 3 ? ' 墙体坍塌了一大片！' : ' 墙体被进一步炸开（破坏 ' + maxStage + ' 级）') + '（' + secs + ' 秒后修复）');
    }
  } else {
    const t = Game.time;
    if (t - this.lastRemoteToast > 1.5) {
      this.lastRemoteToast = t;
      toast(upgraded && !added ? ('💥 ' + (m.name || '其他玩家') + ' 让' + lot.name + '坍塌得更严重了') : ('💥 ' + (m.name || '其他玩家') + ' 炸坏了' + lot.name + '一角'));
    }
  }
};
Destruction.onServerRepair = function (m) {
  const lot = lots[m.lot | 0]; if (!lot || !lot._dm) return;
  for (const c of m.cells || []) this.repairCell(lot, c | 0, true);
  const t = Game.time;
  if (t - this.lastRepairToast > 1.2) { this.lastRepairToast = t; toast('🏗️ ' + lot.name + ' 的受损部位已自动修复'); }
};
Destruction.applyServerSnapshot = function (list) {
  for (const lot of lots) {
    const dm = lot._dm; if (!dm) continue;
    for (let c = 0; c < dm.count; c++) if (dm.damaged[c]) { dm.damaged[c] = 0; dm.repairAt[c] = 0; dm.stage[c] = 0; this.removeVisual(dm, c); }
    if (dm.parts) this.recomputeLot(lot);
  }
  for (const d of list || []) {
    const lot = lots[d.lot | 0]; if (!lot) continue;
    this.damageCell(lot, d.cell | 0, Game.time + (d.left || 0) / 1000, { noVisual: false, stage: d.stage || 1 });
  }
};

/* ------------------------- 离线/本地爆炸计算（与服务端同一套算法） ------------------------- */
Destruction.localBlast = function (x, y, z) {
  const cfg = this.cfg;
  for (let li = 0; li < lots.length; li++) {
    const lot = lots[li]; const dm = this.cellMeta(lot);
    const dx = x - lot.x, dz = z - lot.z, co = Math.cos(lot.rot || 0), si = Math.sin(lot.rot || 0);
    const u = co * dx - si * dz, v = si * dx + co * dz, h = y - lot.y;
    const cand = [];
    for (let lev = 0; lev < dm.levels; lev++) for (let row = 0; row < dm.rows; row++) for (let col = 0; col < dm.cols; col++) {
      const uc = -lot.w / 2 + (col + .5) * dm.cellW, vc = -lot.d / 2 + (row + .5) * dm.cellD, hc = (lev + .5) * dm.cellH;
      const du = Math.max(0, Math.abs(u - uc) - dm.cellW / 2), dv = Math.max(0, Math.abs(v - vc) - dm.cellD / 2), dh = Math.max(0, Math.abs(h - hc) - dm.cellH / 2);
      const dist = Math.hypot(du, dv, dh);
      if (dist <= cfg.blastRadius) cand.push([dist, (lev * dm.rows + row) * dm.cols + col]);
    }
    if (!cand.length) continue;
    cand.sort((a, b) => a[0] - b[0]);
    const cap = Math.max(cfg.minMaxDamagedCells, Math.ceil(dm.count * cfg.maxDamagedRatio));
    let allowed = Math.max(0, cap - this.damagedCount(lot)), added = 0, upgraded = 0, maxStage = 0;
    const repairAt = Game.time + Net.repairMs / 1000;
    for (const [, cell] of cand) {
      if (dm.damaged[cell]) {
        const next = Math.min(3, (dm.stage[cell] || 1) + 1);
        if (upgraded < 2 && next > (dm.stage[cell] || 1) && this.upgradeCell(lot, cell, next)) { upgraded++; if (next > maxStage) maxStage = next; }
        continue;
      }
      if (added >= cfg.blastMaxCells || allowed <= 0) continue;
      if (this.damageCell(lot, cell, repairAt, { stage: 1 })) { added++; allowed--; }
    }
    if (added) {
      Wanted.add(2, '炸坏' + lot.name + '墙体');
      toast('💥 命中' + lot.name + '，炸开 ' + added + ' 处墙体（约 ' + Math.round(Net.repairMs / 1000) + ' 秒后自动修复）');
    } else if (upgraded) {
      Wanted.add(2, '重创' + lot.name + '墙体');
      toast('💥 ' + lot.name + (maxStage >= 3 ? ' 墙体坍塌了一大片！' : ' 墙体被进一步炸开（破坏 ' + maxStage + ' 级）') + '（' + Math.round(Net.repairMs / 1000) + ' 秒后修复）');
    }
  }
};
Destruction.explodeAt = function (pos) {
  if (Net.connected) Net.send({ t: 'blast', x: feRnd(pos.x), y: feRnd(pos.y), z: feRnd(pos.z) });
  else this.localBlast(pos.x, pos.y, pos.z);
};

/* ------------------------- 每帧更新：离线修复计时、火焰动画、HUD 列表 ------------------------- */
Destruction.lastListHtml = '';
Destruction.tick = function (t, dt) {
  for (const lot of lots) {
    const dm = lot._dm; if (!dm) continue;
    let any = false, changed = false;
    for (let c = 0; c < dm.count; c++) {
      if (!dm.damaged[c]) continue;
      any = true;
      const grace = Net.connected ? 2.8 : 0;
      if (dm.repairAt[c] && t >= dm.repairAt[c] + grace) { this.repairCell(lot, c, true); changed = true; }
    }
    if (any) {
      for (const key in dm.visuals) {
        const v = dm.visuals[key];
        for (const s of v.sprites) {
          const k = .85 + .15 * Math.sin(t * 13 + s.ph) + .07 * Math.sin(t * 21.3 + s.ph * 2);
          if (s.fs) {
            s.fs.scale.setScalar(feMix(s.sz * .72, s.sz * 1.16, .5 + .5 * Math.sin(t * 3 + s.ph)) * k);
            s.fs.material.opacity = .68 + .22 * Math.sin(t * 17 + s.ph);
            s.fs.position.x = s.x0 + Math.sin(t * 7 + s.ph) * .14;
          } else if (s.ss) {
            const rise = (t * .8 + s.ph) % (s.rise || 3.0);
            s.ss.position.y = s.baseY + rise;
            s.ss.material.opacity = (v.stage >= 3 ? .64 : .5) * (1 - rise / (s.rise || 3.0)) * k;
            s.ss.scale.setScalar(feMix(s.sz * 1.35, s.sz * .78, rise / (s.rise || 3.0)));
          }
        }
      }
    }
    if (changed) { /* HUD 会通过列表刷新 */ }
  }
};
Destruction.listHtml = function () {
  const t = Game.time; let html = '';
  for (const lot of lots) {
    const dm = lot._dm; if (!dm) continue;
    let n = 0, maxLeft = 0, collapsed = 0;
    for (let c = 0; c < dm.count; c++) if (dm.damaged[c]) { n++; if ((dm.stage[c] || 1) >= 3) collapsed++; if (dm.repairAt[c]) maxLeft = Math.max(maxLeft, dm.repairAt[c] - t); }
    if (!n) continue;
    html += '<div class="ditem"><i>🧱</i><b>' + lot.name + '</b><span>受损 ' + n + ' 处' + (collapsed ? '（' + collapsed + ' 处坍塌）' : '') + ' · ' + Math.max(0, Math.ceil(maxLeft)) + ' 秒后修复</span></div>';
  }
  return html;
};
