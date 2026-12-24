/* =====================================================================
 * 联机范围共享实体：怪物 / 掉落武器 / 跳舞状态
 *  - 服务端按 135m 半径把一定范围内的实体分发给每个客户端
 *  - 客户端按距离懒加载/卸载模型（<95m 生成，>130m 卸载），手机端省内存
 *  - 命中共享怪物时通过服务端 ehit 转发给实体归属者结算
 * ===================================================================== */
'use strict';
const RemoteEntities = {
  LOAD_R: 95, UNLOAD_R: 130,
  map: new Map(), lastSync: 0, syncEvery: 170,
  roleNames: { zhamsi: '詹姆丝', haihua: '海花', bingbing: '冰冰', shuangshuang: '双双' }
};
window.RemoteEntities = RemoteEntities;

RemoteEntities.apply = function (list) {
  const seen = new Set();
  for (const e of list || []) {
    if (!e || e[0] === undefined) continue;
    const uid = e[0];
    seen.add(uid);
    let r = this.map.get(uid);
    if (!r) {
      r = {
        uid, owner: e[1], role: e[2], x: e[3], y: e[4], z: e[5], yaw: e[6],
        hp: e[7], maxHp: e[8], flags: e[9], vis: null, phase: Math.random() * 6,
        tx: e[3], ty: e[4], tz: e[5], tyaw: e[6]
      };
      this.map.set(uid, r);
    } else {
      r.x = r.tx; r.y = r.ty; r.z = r.tz; r.yaw = r.tyaw;
      r.tx = e[3]; r.ty = e[4]; r.tz = e[5]; r.tyaw = e[6];
      r.hp = e[7]; r.maxHp = e[8]; r.flags = e[9];
      if (r._phase2 !== !!(r.flags & 1) && r.vis && r.vis.rig && r.role === 'bingbing') {
        r._phase2 = !!(r.flags & 1);
        if (r._phase2 && typeof BossModels !== 'undefined' && BossModels.setPhase2Static) {
          BossModels.setPhase2Static(r.vis.rig);
        }
      }
    }
  }
  for (const [uid, r] of this.map) {
    if (!seen.has(uid)) this.remove(uid);
  }
};

RemoteEntities.remove = function (uid) {
  const r = this.map.get(uid);
  if (!r) return;
  if (r.vis && r.vis.root && r.vis.root.parent) scene.remove(r.vis.root);
  this.map.delete(uid);
};

RemoteEntities.clear = function () {
  for (const uid of [...this.map.keys()]) this.remove(uid);
};

/* 按距离懒加载实体外观；离开范围立即释放，降低手机显存/解析开销 */
RemoteEntities._vis = function (r) {
  if (r.vis) return r.vis;
  const role = r.role;
  const root = new T.Group();
  root.position.set(r.x, r.y, r.z);
  const vis = { root };

  if (role === 'drop') {
    let g;
    if (typeof BossModels !== 'undefined' && BossModels.templates && BossModels.templates.dropWeapon) {
      g = BossModels.normalizeGlb(BossModels.templates.dropWeapon.clone(), .95, false);
    } else {
      if (typeof BossModels !== 'undefined' && BossModels.loadGlb) {
        BossModels.loadGlb('dropWeapon').then(tpl => {
          if (!tpl || !vis.g || vis.g !== g || !root.parent) return;
          root.remove(g);
          vis.g = BossModels.normalizeGlb(tpl.clone(), .95, false);
          root.add(vis.g);
        });
      }
      g = new T.Group();
      const body = new T.Mesh(new T.CylinderGeometry(.055, .07, .95, 8),
        new T.MeshStandardMaterial({ color: 0xffd257, emissive: 0x8a4a00, emissiveIntensity: .7, metalness: .75, roughness: .25 }));
      body.rotation.z = PI / 2; g.add(body);
      const blade = new T.Mesh(new T.ConeGeometry(.13, .5, 4),
        new T.MeshStandardMaterial({ color: 0xfff0a8, emissive: 0xff9a2e, emissiveIntensity: .9, metalness: .6, roughness: .2 }));
      blade.rotation.z = -PI / 2; blade.position.x = .68; g.add(blade);
    }
    const halo = new T.Mesh(new T.RingGeometry(.72, .92, 28), new T.MeshBasicMaterial({
      color: 0xffd257, transparent: true, opacity: .72, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending
    }));
    halo.rotation.x = -PI / 2; halo.position.y = .03;
    root.add(g); root.add(halo);
    vis.g = g; vis.halo = halo; vis.drop = true;
    root.position.y = r.y + 1.05;
  } else if (role === 'dance') {
    const ring = new T.Mesh(new T.RingGeometry(.82, 1.05, 32), new T.MeshBasicMaterial({
      color: 0xffd15c, transparent: true, opacity: .68, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending
    }));
    ring.rotation.x = -PI / 2; ring.position.y = .08;
    const ring2 = new T.Mesh(new T.RingGeometry(1.18, 1.28, 32), new T.MeshBasicMaterial({
      color: 0x72e6ff, transparent: true, opacity: .52, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending
    }));
    ring2.rotation.x = -PI / 2; ring2.position.y = .05;
    root.add(ring); root.add(ring2);
    vis.ring = ring; vis.ring2 = ring2; vis.dance = true;
  } else {
    const female = role === 'haihua' || role === 'bingbing';
    const roleKey = ['zhamsi', 'haihua', 'bingbing', 'shuangshuang'].includes(role) ? role : 'zhamsi';
    const rig = (typeof BossModels !== 'undefined' && BossModels.makeRig)
      ? BossModels.makeRig(roleKey, female)
      : student(true, 0x6b3fa0, female);
    const big = !!(r.flags & 2);
    const bm = new T.MeshBasicMaterial({ color: big ? 0xffb84a : 0x2f6bff });
    const beacon = new T.Mesh(geo.ball, bm);
    beacon.scale.setScalar(big ? .24 : .18);
    beacon.position.set(0, (rig._modelHeight || 1.72) + .42, 0);
    rig.root.add(beacon);
    root.add(rig.root);
    vis.rig = rig; vis.beacon = beacon; vis.beaconMat = bm;
    if (r.flags & 1) {
      r._phase2 = true;
      if (typeof BossModels !== 'undefined' && BossModels.setPhase2Static) BossModels.setPhase2Static(rig);
      bm.color.setHex(0x6ce8ff);
    }
    // 远处共享 GLB 仅在靠近时按需请求，避免开局并发下载
    if (typeof BossModels !== 'undefined' && BossModels.templates && !BossModels.templates[roleKey] && !BossModels.loading[roleKey]) {
      BossModels.loadGlb(roleKey);
    }
  }
  scene.add(root);
  r.vis = vis;
  return vis;
};

RemoteEntities.tick = function (t, dt) {
  if (!Net.connected || Battle.active) {
    if (this.map.size) this.clear();
    return;
  }
  const px = player.x, pz = player.z;
  const k = 1 - Math.exp(-8 * Math.max(dt, .001));
  for (const [uid, r] of this.map) {
    const dist = Math.hypot(r.tx - px, r.tz - pz);
    if (dist > this.UNLOAD_R) {
      if (r.vis) { if (r.vis.root.parent) scene.remove(r.vis.root); r.vis = null; }
      continue;
    }
    if (dist > this.LOAD_R) continue;
    const vis = this._vis(r);
    r.x += (r.tx - r.x) * k; r.y += (r.ty - r.y) * k; r.z += (r.tz - r.z) * k;
    r.yaw += deltaAngle(r.yaw, r.tyaw) * k;
    r.phase += dt * 9;
    if (vis.drop) {
      vis.root.position.set(r.x, r.y + 1.05, r.z);
      vis.g.rotation.y += dt * 2.4;
      vis.g.position.y = Math.sin(t * 3.2) * .16;
      vis.halo.scale.setScalar(1 + .08 * Math.sin(t * 4));
    } else if (vis.dance) {
      vis.root.position.set(r.x, r.y, r.z);
      vis.ring.scale.setScalar(1 + .14 * Math.sin(t * 6.4));
      vis.ring2.scale.setScalar(1 + .2 * Math.sin(t * 6.4 + 1.2));
      vis.ring.rotation.z += dt * 1.6;
      vis.ring2.rotation.z -= dt * 1.1;
    } else if (vis.rig) {
      vis.root.position.set(r.x, r.y, r.z);
      vis.root.rotation.y = -r.yaw;
      pose(vis.rig, t, r.phase, .92, .8);
      if (vis.beaconMat) vis.beaconMat.color.setHex(r.flags & 1 ? 0x6ce8ff : (Math.floor(t * 7 + uid % 11) % 2 ? 0xff2f3f : (r.flags & 2 ? 0xffb84a : 0x2f6bff)));
      if (vis.beacon) vis.beacon.scale.setScalar(((r.flags & 2) ? .24 : .18) + .03 * Math.sin(t * 14 + uid));
      if (vis.rig._bossRing) vis.rig._bossRing.rotation.z += dt * 1.2;
    }
  }
};

/* 步枪/火箭筒可命中的远端共享怪物 */
RemoteEntities.targets = function () {
  const list = [];
  for (const r of this.map.values()) {
    if (r.owner === Net.id) continue;
    if (r.role === 'drop' || r.role === 'dance') continue;
    const dist = Math.hypot(r.tx - player.x, r.tz - player.z);
    if (dist > this.LOAD_R) continue;
    const big = !!(r.flags & 2);
    list.push({ kind: 'remoteUnit', ref: r, x: r.x, y: r.y + (big ? 1.5 : 1.05), z: r.z, r: big ? 1.05 : .52 });
  }
  return list;
};

RemoteEntities.hit = function (r, dmg) {
  if (!r || r.owner === Net.id || !Net.connected) return;
  Net.send({ t: 'ehit', uid: r.uid, d: Math.max(1, Math.round(dmg)) });
};

/* 本地实体上报：仅同步附近区域，减少手机带宽与服务端压力 */
RemoteEntities.syncLocal = function (force) {
  if (!Net.connected || Battle.active || typeof Wanted === 'undefined') return;
  const now = performance.now();
  if (!force && now - this.lastSync < this.syncEvery) return;
  this.lastSync = now;
  const all = Wanted.collectEntities();
  const near = all.filter(e => Math.hypot(e.x - player.x, e.z - player.z) < 145);
  Net.send({ t: 'entsync', e: near });
};
