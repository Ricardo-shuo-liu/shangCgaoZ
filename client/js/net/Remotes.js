/* =====================================================================
 * 远程玩家：角色模型、头顶名牌/血条/战绩、聊天气泡、远程特效
 * ===================================================================== */
'use strict';
const Remotes = {
  map: new Map(),
  colors: [0x2e86c1, 0x27ae7a, 0x8e5bd0, 0xd98a2b, 0x27808f, 0xc2557a, 0x4a7fd6, 0xb4553f],
  tagLayer: null, bubbleLayer: null
};
Remotes.init = function () {
  this.tagLayer = $('tagLayer'); this.bubbleLayer = $('bubbleLayer');
};

Remotes.colorForId = function (id) { return this.colors[Math.abs(id | 0) % this.colors.length]; };

/* 按对端上报的性别(fl 位 16)挂载与局内一致的玩家 GLB，避免联机时显示成通用程序化学生 */
Remotes.applyModel = function (r) {
  if (r && r.match) return;   // 对战模式保留红蓝队服，不换玩家日常模型
  if (typeof BossModels === 'undefined' || !r || !r.rig) return;
  const key = (r.fl & 16) ? 'playerFemale' : 'playerMale';
  if (r._remoteModelKey === key) return;
  r._remoteModelKey = key;
  BossModels.loadGlb(key);
  const tpl = BossModels.templates[key];
  if (tpl) {
    if (r.rig.naiwa) r.rig.clearNaiwa(false);
    r.rig.setNaiwa(tpl.clone(), key);
    r.rig._modelHeight = 1.72;
  } else if (r.rig.naiwa) r.rig.clearNaiwa();
};

Remotes.make = function (p, opts) {
  opts = opts || {};
  this.remove(p.id);
  const isMatch = !!opts.match;
  const shirt = isMatch ? ((opts.team === 0) ? 0xd9382f : 0x2f6bd0) : this.colorForId(p.id);
  const rig = student(true, shirt, Math.random() < .22);
  rig.root.scale.setScalar(isMatch ? 1.03 : 1.0);
  const el = document.createElement('div');
  el.className = 'rtag' + (isMatch ? (' match ' + (opts.team === Battle.team ? 'mate' : 'foe')) : '');
  const nm = document.createElement('span'); nm.className = 'rname'; nm.textContent = p.name || '同学';
  const ti = p.ti || '';
  const ttl = document.createElement('span'); ttl.className = 'rtitle'; ttl.textContent = ti; if (!ti) ttl.style.display = 'none';
  const sub = document.createElement('span'); sub.className = 'rsub';
  const hp = document.createElement('i'); hp.className = 'rhp'; const hpb = document.createElement('b'); hp.appendChild(hpb);
  const kda = document.createElement('span'); kda.className = 'rkda';
  el.appendChild(nm); el.appendChild(ttl); el.appendChild(kda); el.appendChild(hp); el.appendChild(sub);
  el.style.display = 'none';
  this.tagLayer.appendChild(el);
  const bl = document.createElement('div'); bl.className = 'cbubble'; bl.style.display = 'none';
  this.bubbleLayer.appendChild(bl);
  const x = p.x ?? 0, y = p.y ?? 0, z = p.z ?? 0, yw = p.yaw ?? 0;
  const r = {
    id: p.id, name: p.name || '同学', title: ti, titleEl: ttl, rig, x, y, z, yaw: yw, tx: x, ty: y, tz: z, tyaw: yw,
    fl: p.fl || 0, w: p.w || 0, wp: p.wp || 0, shownWp: -1, weaponProp: null,
    match: isMatch, team: opts.team ?? -1, slot: opts.slot ?? 0, hp: opts.hp ?? 100, alive: opts.alive !== false, kills: 0, deaths: 0,
    phase: Math.random() * 6, amt: 0, run: 0, bubble: '', bubbleUntil: 0, labelEl: el, nameEl: nm, subEl: sub, hpBarEl: hpb, kdaEl: kda, bubbleEl: bl,
    hitFlash: 0, lastSeen: Date.now(), stepT: 0
  };
  rig.root.position.set(x, y, z); rig.root.rotation.y = -yw;
  this.map.set(p.id, r);
  if (isMatch && !r.alive) rig.root.visible = false;
  this.applyModel(r);
  this.syncWeapon(r);
  return r;
};
Remotes.syncWeapon = function (r) {
  const wp = (r.fl & 4) || r.match ? Math.max(0, r.wp | 0) : (r.wp | 0);
  if (r.shownWp === wp || typeof WeaponModels === 'undefined') return;
  r.shownWp = wp;
  if (r.weaponProp) { r.rig.body.remove(r.weaponProp); r.weaponProp = null; }
  if (wp > 0) r.weaponProp = WeaponModels.attachRemote(r.rig, wp);
};
Remotes.remove = function (id) {
  const r = this.map.get(id);
  if (!r) return;
  scene.remove(r.rig.root);
  if (r.labelEl && r.labelEl.parentNode) r.labelEl.parentNode.removeChild(r.labelEl);
  if (r.bubbleEl && r.bubbleEl.parentNode) r.bubbleEl.parentNode.removeChild(r.bubbleEl);
  this.map.delete(id);
  if (!r.match && !Battle.active) this.recountOnline();
};
Remotes.clear = function (kind) {
  for (const [id, r] of [...this.map.entries()]) {
    if (kind === undefined) this.remove(id);
    else if (kind === true && r.match) this.remove(id);
    else if (kind === false && !r.match) this.remove(id);
  }
};
Remotes.recountOnline = function () {
  if (Battle.active || !Net.connected) return;
  let n = 1;
  for (const r of this.map.values()) if (!r.match) n++;
  Net.online = n;
};
Remotes.addWorldPlayer = function (p) {
  if (!p || p.id === Net.id) return;
  if (Battle.active) return;
  let r = this.map.get(p.id);
  if (r && r.match) { this.remove(p.id); r = null; }
  if (!r) r = this.make(p, {});
  else {
    if (p.name) { r.name = p.name; r.nameEl.textContent = p.name; }
    if (p.ti !== undefined) { r.title = p.ti; r.titleEl.textContent = p.ti; r.titleEl.style.display = p.ti ? '' : 'none'; }
    if (p.x !== undefined) { r.tx = p.x; r.ty = p.y; r.tz = p.z; r.tyaw = p.yaw; }
    r.fl = p.fl || 0; r.w = p.w || 0; r.wp = p.wp || 0; r.lastSeen = Date.now();
    this.applyModel(r);
  }
  this.recountOnline();
};
Remotes.updateWorldSnapshot = function (p) {
  if (!p || p[0] === Net.id || Battle.active) return;
  let r = this.map.get(p[0]);
  if (!r) r = this.make({ id: p[0], name: '同学' + p[0], x: p[1], y: p[2], z: p[3], yaw: p[4], fl: p[5], w: p[6], wp: p[7] }, {});
  r.tx = p[1]; r.ty = p[2]; r.tz = p[3]; r.tyaw = p[4]; r.fl = p[5]; r.w = p[6]; r.wp = p[7]; r.lastSeen = Date.now();
  this.applyModel(r);
};
Remotes.showBubble = function (id, text, dur) {
  const r = this.map.get(id);
  if (!r) return;
  r.bubble = text; r.bubbleUntil = Game.time + (dur || 4.6);
  r.bubbleEl.textContent = text;
};

Remotes.update = function (t, dt) {
  if (!this.map.size) return;
  const hr = $('hud').getBoundingClientRect();
  const cp = camera.position;
  for (const r of this.map.values()) {
    const hidden = (r.match && !Battle.active) || (!r.match && Battle.active) || (r.match && !r.alive);
    if (hidden) {
      r.rig.root.visible = false;
      if (r.labelEl) r.labelEl.style.display = 'none';
      if (r.bubbleEl) r.bubbleEl.style.display = 'none';
      continue;
    }
    const dx = r.tx - r.x, dz = r.tz - r.z;
    const speed = Math.hypot(dx, dz) / Math.max(dt, .001);
    const k = 1 - Math.exp(-(r.match ? 18 : 10) * dt);
    r.x = feMix(r.x, r.tx, k); r.y = feMix(r.y, r.ty, k); r.z = feMix(r.z, r.tz, k);
    r.yaw += deltaAngle(r.yaw, r.tyaw) * (1 - Math.exp(-13 * dt));
    this.syncWeapon(r);
    const d2 = cp.distanceToSquared(_F.tmpV.set(r.x, r.y, r.z));
    const vis = d2 < 150 * 150 && !airborne;
    r.rig.root.visible = vis;
    if (!vis) {
      if (r.labelEl) r.labelEl.style.display = 'none';
      if (r.bubbleEl) r.bubbleEl.style.display = 'none';
      continue;
    }
    r.rig.root.position.set(r.x, r.y, r.z);
    r.rig.root.rotation.y = -r.yaw;
    if (r.match) {
      r.amt = feDamp(r.amt, speed > .7 ? feClamp(speed / 6.5, 0, 1) : 0, 12, dt);
      r.run = feDamp(r.run, feClamp(speed / 9.5, 0, 1), 8, dt);
      r.phase += dt * (8 + 5 * r.run) * r.amt;
      r.rig.root.rotation.z = 0;
      pose(r.rig, t, r.phase, r.amt, r.run);
    } else {
      if (r.fl & 1) r.amt = feDamp(r.amt, 0, 10, dt);
      else { r.amt = feDamp(r.amt, speed > .5 ? feClamp(speed / 5, 0, 1) : 0, 10, dt); r.run = feDamp(r.run, feClamp(speed / 8.5, 0, 1), 8, dt); }
      r.phase += dt * (8 + 4 * r.run) * r.amt;
      pose(r.rig, t, r.phase, r.amt, r.run);
      if (r.fl & 8) r.rig.root.rotation.z = feDamp(r.rig.root.rotation.z, -1.45, 6, dt);
      else r.rig.root.rotation.z = 0;
    }
    if (r.weaponProp) WeaponModels.poseRemoteArms(r);
    // 名牌
    const pv = _F.tmpV.set(r.x, r.y + (r.match ? 2.12 : 2.04), r.z).project(camera);
    const sx = (pv.x + 1) * .5 * window.innerWidth - hr.left;
    const sy = (1 - pv.y) * .5 * window.innerHeight - hr.top;
    const on = pv.z < 1 && pv.z > -1 && sx > -90 && sx < hr.width + 90 && sy > -40 && sy < hr.height + 80;
    if (r.labelEl) {
      if (on) {
        r.labelEl.style.display = 'flex';
        r.labelEl.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0) translate(-50%,-100%)';
        if (r.match) {
          const pct = feClamp((r.hp || 0) / 100, 0, 1);
          r.hpBarEl.style.transform = 'scaleX(' + pct + ')';
          feSetText(r.kdaEl, '击倒 ' + (r.kills | 0) + ' · 倒地 ' + (r.deaths | 0));
          const teamTxt = r.team === Battle.team ? '队友' : '对手';
          const wpTxt = r.wp === 2 ? ' · 火箭筒' : '';
          feSetText(r.subEl, teamTxt + wpTxt);
        } else {
          let sub = '';
          if (r.fl & 1) sub = '驾驶中';
          if (r.w > 0) sub += (sub ? ' · ' : '') + '★'.repeat(r.w);
          feSetText(r.subEl, sub);
        }
      } else r.labelEl.style.display = 'none';
    }
    if (r.bubble && t < r.bubbleUntil && on) {
      const bp = _F.tmpV2.set(r.x, r.y + 2.68, r.z).project(camera);
      const bx = (bp.x + 1) * .5 * window.innerWidth - hr.left, by = (1 - bp.y) * .5 * window.innerHeight - hr.top;
      r.bubbleEl.style.display = 'block';
      r.bubbleEl.style.transform = 'translate3d(' + bx.toFixed(1) + 'px,' + by.toFixed(1) + 'px,0) translate(-50%,-100%)';
    } else if (r.bubbleEl && r.bubbleEl.style.display !== 'none') r.bubbleEl.style.display = 'none';
  }
};

Remotes.onRemoteFx = function (m) {
  const pos = new T.Vector3(+m.x || 0, +m.y || 0, +m.z || 0);
  const dist = camera.position.distanceTo(pos);
  if (m.k === 'shot' || m.k === 'muzzle') {
    if (m.k === 'muzzle') { feFxMuzzle(pos, m.w === 2 ? 1.5 : 1.0); if (dist < 45) feSfx(m.w === 2 ? 'rocket' : 'rifle'); return; }
    const dir = new T.Vector3(+m.dx || 0, +m.dy || 0, +m.dz || 0);
    if (dir.lengthSq() < 1e-6) return;
    dir.normalize();
    const rocket = m.w === 2;
    feFxTracer(pos, pos.clone().addScaledVector(dir, rocket ? 40 : 28), rocket ? 0xffb45c : 0xffec9a, rocket ? .12 : .08, rocket ? 2.4 : 1);
    feFxMuzzle(pos, rocket ? 1.5 : 1.0);
    if (dist < 60) feSfx(rocket ? 'rocket' : 'rifle');
  } else if (m.k === 'boom') {
    feFxExplosion(pos, { scale: .95, floor: null, light: dist < 80 });
    if (dist < 120) feSfx('remoteBoom');
    if (dist < 50) feSetShake(.28 * (1 - dist / 50));
  }
};
