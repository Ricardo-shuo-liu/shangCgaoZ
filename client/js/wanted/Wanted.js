/* =====================================================================
 * GTA 式五星通缉 + 玩家生命：犯罪升星、保安/校警/特勤追捕、脱离视线降星、
 * 被击倒后送回校门。所有数值与追捕均为本地漫游玩法（对战内血量由服务端管）。
 * ===================================================================== */
'use strict';
const Wanted = {
  level: 0, crimeAt: -99, evade: 0, police: [], spawnT: 0, unitSeq: 0,
  hp: 100, maxHp: 100, lastHit: -99, lastHurtT: -99,
  down: false, downAt: 0, downUntil: 0, unitMats: {}
};
const FE_POLICE_SPAWNS = [[-22, 34], [22, 34], [0, 118], [0, 224], [-34, 62], [30, 62], [-80, -32], [70, -14], [0, -152], [48, 96], [-58, 112], [4, -226]];

Wanted.add = function (n, reason) {
  if (Battle.active || this.down) return;
  const old = this.level;
  this.level = feClamp(this.level + n, 0, 5);
  this.crimeAt = Game.time; this.evade = 0;
  const w = this.level;
  if (w > old || w === 5) {
    toast('通缉等级 ' + '★'.repeat(w) + '☆'.repeat(5 - w) + ' · ' + reason);
    feSfx('siren');
    const box = $('wantedBox'); if (box) { box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash'); }
  }
  if (this.spawnT < Game.time) this.spawnT = Game.time + .35;
};
Wanted.losBlocked = function (ax, az, bx, bz) {
  const aIn = ymInside(ax, az), bIn = ymInside(bx, bz);
  if (aIn !== bIn) return true;
  for (let i = 1; i <= 5; i++) {
    const k = i / 6, x = feMix(ax, bx, k), z = feMix(az, bz, k);
    if (hit(x, z, .12)) return true;
  }
  return false;
};
Wanted.spawnUnit = function () {
  const wanted = this.level, idx = this.unitSeq++;
  // 追捕单位类型顺序：5 星时交替特勤/校警；3 星起校警；否则保安
  const roleKey = (wanted >= 5 && idx % 2 === 0) ? '特勤' : (wanted >= 3 ? '校警' : '保安');
  const def = (typeof Characters !== 'undefined' && Characters.policeDef)
    ? Characters.policeDef(roleKey)
    : { key: roleKey, names: [roleKey], hp: roleKey === '特勤' ? 130 : roleKey === '校警' ? 95 : 68, damage: roleKey === '特勤' ? 9 : roleKey === '校警' ? 7 : 5, interval: roleKey === '特勤' ? .82 : roleKey === '校警' ? 1.05 : 1.4, speed: roleKey === '特勤' ? 6.2 : roleKey === '校警' ? 5.6 : 5.0, color: '#1c3250' };
  const kind = def.key || roleKey;
  const name = (typeof Characters !== 'undefined' && Characters.policeName) ? Characters.policeName(def, idx) : kind;
  const hp = def.hp || 70, dmg = def.damage || 5, interval = def.interval || 1.4, speed = def.speed || 5.0;
  const color = typeof def.color === 'string' ? (parseInt(def.color.replace('#', ''), 16) || 0x1c3250) : (def.color || 0x1c3250);
  let cands = FE_POLICE_SPAWNS.filter(p => { const d = feDist(p[0], p[1], player.x, player.z); return d > 26 && d < 108 && !hit(p[0], p[1], .55) && !ymInside(p[0], p[1]); });
  if (!cands.length) cands = FE_POLICE_SPAWNS.filter(p => !hit(p[0], p[1], .55));
  let pick = cands.length ? cands[(Math.random() * cands.length) | 0] : FE_POLICE_SPAWNS.slice().sort((a, b) => feDist(b[0], b[1], player.x, player.z) - feDist(a[0], a[1], player.x, player.z))[0];
  if (Math.hypot(pick[0] - player.x, pick[1] - player.z) < 8) pick = [pick[0] + 14, pick[1] + 10];
  const rig = student(true, color, false);
  rig.root.scale.setScalar(1.04);
  const bm = new T.MeshBasicMaterial({ color: 0xff2f3f });
  const beacon = new T.Mesh(geo.ball, bm); beacon.scale.setScalar(.3); beacon.position.set(0, 2.18, 0); rig.root.add(beacon);
  const y = floorLevel(pick[0], pick[1]);
  rig.root.position.set(pick[0], y, pick[1]);
  const u = { id: idx, kind, name, rig, beacon, beaconMat: bm, x: pick[0], y, z: pick[1], yaw: 0, hp, maxHp: hp, dmg, interval, speed, alive: true, deadAt: 0, fireT: Game.time + feRand(.9, 1.6), phase: Math.random() * 6 };
  this.police.push(u);
  toast('🚨 ' + name + ' 正在赶来追捕你！');
  feSfx('siren');
  return u;
};
Wanted.clearPolice = function () {
  for (const u of this.police) { scene.remove(u.rig.root); if (u.beaconMat) u.beaconMat.dispose(); }
  this.police.length = 0;
};
Wanted.damageUnit = function (u, dmg) {
  if (!u.alive) return;
  u.hp -= dmg;
  if (u.hp > 0) { feHitMarker(false); feSfx('hit'); return; }
  u.hp = 0; u.alive = false; u.deadAt = Game.time; u.beacon.visible = false;
  feHitMarker(true); feSfx('kill');
  this.add(1, '击倒' + (u.name || u.kind));
};
Wanted.damage = function (dmg, src) {
  if (Battle.active || this.down) return;
  this.hp = Math.max(0, this.hp - dmg); this.lastHit = Game.time;
  feDamageFlash(); feSetShake(.22);
  if (Game.time - this.lastHurtT > .12) { this.lastHurtT = Game.time; feSfx('hurt'); }
  if (this.hp <= 0) this.playerDown();
};
Wanted.playerDown = function () {
  if (this.down) return;
  this.down = true; this.downAt = Game.time; this.downUntil = Game.time + 3.2; Combat.fireBtn = false;
  if (driving) unseat();
  ymCancel(); if (bd.active) birthdayClose();
  Combat.armed = 0; this.level = 0; this.evade = 0; this.clearPolice(); Combat.clearRockets();
  const ov = $('downOverlay'); if (ov) ov.hidden = false;
  document.body.classList.add('down');
  feSfx('boom'); UI.refreshWeaponUI();
};
Wanted.updateDown = function (t) {
  if (!this.down) return;
  if (t >= this.downUntil) {
    this.down = false; this.hp = this.maxHp; this.lastHit = t;
    const ov = $('downOverlay'); if (ov) ov.hidden = true;
    document.body.classList.remove('down');
    go(0);
    toast('你被送回了校门，通缉已解除，重新出发吧');
  }
};
Wanted.tick = function (t, dt) {
  if (Battle.active) { if (this.police.length) this.clearPolice(); return; }
  this.updateDown(t);
  if (this.down) return;
  // 生命恢复
  if (this.hp < this.maxHp && t - this.lastHit > 6) this.hp = Math.min(this.maxHp, this.hp + dt * 6);
  // 追捕与降星
  if (this.level > 0) {
    let seen = false;
    for (const u of this.police) {
      if (!u.alive) continue;
      if (feDist(u.x, u.z, player.x, player.z) < 48 && !this.losBlocked(u.x, u.z, player.x, player.z)) { seen = true; break; }
    }
    if (seen) this.evade = 0;
    else {
      this.evade += dt;
      const need = 8.5 + this.level * .6;
      if (this.evade > need) {
        this.level--; this.evade = 0; feSfx('wantedDown');
        if (this.level > 0) {
          toast('通缉等级下降 ' + '★'.repeat(this.level) + '☆'.repeat(5 - this.level));
          const active = this.police.filter(u => u.alive), target = [0, 1, 2, 3, 4, 6][this.level];
          if (active.length > target) { const u = active[0]; scene.remove(u.rig.root); if (u.beaconMat) u.beaconMat.dispose(); this.police.splice(this.police.indexOf(u), 1); }
        } else { toast('已摆脱追捕，通缉解除'); this.clearPolice(); }
      }
    }
    const target = [0, 1, 2, 3, 4, 6][this.level];
    let active = 0; for (const u of this.police) if (u.alive) active++;
    if (active < target && t >= this.spawnT) { this.spawnUnit(); this.spawnT = t + feRand(.6, 1.1); }
  }
  for (let i = this.police.length - 1; i >= 0; i--) {
    const u = this.police[i];
    if (!u.alive) {
      const dd = t - u.deadAt, fall = feClamp(dd * 4, 0, 1);
      u.rig.root.rotation.z = -1.48 * fall; u.rig.root.position.y = u.y + .14 * fall;
      if (dd > 8) { scene.remove(u.rig.root); if (u.beaconMat) u.beaconMat.dispose(); this.police.splice(i, 1); }
      continue;
    }
    const dx = player.x - u.x, dz = player.z - u.z, dist = Math.hypot(dx, dz);
    let moving = false;
    if (this.level > 0 && dist > 1.55) {
      const sp = u.speed * (this.level >= 4 ? 1.08 : 1), base = Math.atan2(dx, dz);
      for (const off of [0, .55, -.55, 1.05, -1.05, 1.65, -1.65]) {
        const a = base + off, nx = u.x + Math.sin(a) * sp * dt, nz = u.z + Math.cos(a) * sp * dt;
        if (!hit(nx, nz, .34)) { u.x = nx; u.z = nz; moving = true; break; }
      }
    }
    u.y = floorLevel(u.x, u.z);
    u.yaw += deltaAngle(u.yaw, Math.atan2(dx, -dz)) * (1 - Math.exp(-10 * dt));
    u.phase += dt * (moving ? 11 : 2);
    u.rig.root.position.set(u.x, u.y, u.z);
    u.rig.root.rotation.z = 0; u.rig.root.rotation.y = -u.yaw;
    pose(u.rig, t, u.phase, moving ? 1 : .12, moving ? .85 : 0);
    // 持枪姿势（追捕单位手持步枪）
    if (!u.rig._weaponProp) { u.rig._weaponProp = WeaponModels.attachRemote(u.rig, 1); }
    if (u.rig._weaponProp) WeaponModels.poseHoldArms(u.rig, 1);
    u.rig.shadow.visible = true;
    const flash = (Math.floor(t * 7 + u.id * .7) % 2) === 0;
    u.beaconMat.color.setHex(flash ? 0xff2f3f : 0x2f6bff);
    u.beacon.scale.setScalar(.3 + .06 * Math.sin(t * 14 + u.id));
    if (!this.down && this.level > 0 && dist < 30 && !ymInside(player.x, player.z) && !this.losBlocked(u.x, u.z, player.x, player.z)) {
      u.fireT -= dt;
      if (u.fireT <= 0) {
        u.fireT = u.interval * feRand(.8, 1.25);
        const from = new T.Vector3(u.x, u.y + 1.36, u.z);
        const to = new T.Vector3(player.x, player.y + 1.1, player.z);
        const chance = feClamp(.8 - dist * .018 - (sprinting ? .12 : 0), .22, .82);
        const willHit = Math.random() < chance;
        if (!willHit) { to.x += feRand(-1.5, 1.5); to.z += feRand(-1.5, 1.5); to.y += feRand(-.2, .8); }
        feFxTracer(from, to, 0xff7b5e, .1); feFxMuzzle(from, .7); feSfx('rifle');
        if (willHit) this.damage(u.dmg, 'police');
      }
    }
  }
};
