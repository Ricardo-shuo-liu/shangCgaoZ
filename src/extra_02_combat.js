/* =====================================================================
 *  扩展层 02：武器、火箭筒、炸毁建筑与复原、NPC 可击杀、五星通缉
 * ===================================================================== */
const WEAPON_DEF = {
  0: { name: '空手' },
  1: { name: '步枪', dmg: 12, rate: .13, mag: 30, reload: 1.6, spread: .009 },
  2: { name: '火箭筒', rate: .95, mag: 5, speed: 40, radius: 8.5, resupply: 3.4 }
};
const Combat = {
  armed: 0, ammo: { 1: 30, 2: 5 }, reloadT: 0, reloadTotal: 1.6, rocketAcc: 0, fireCd: 0, lastFire: -99,
  rockets: [], shake: 0, hp: 100, maxHp: 100, lastHit: -99, down: false, downAt: 0, downUntil: 0,
  wanted: 0, crimeAt: -99, evade: 0, police: [], spawnT: 0, unitSeq: 0, fireBtn: false,
  indoorWarnT: -99, emptyToastT: -99, lastHurtT: -99
};

/* ------------------------- 武器切换与开火 ------------------------- */
function FE_weaponLabel() { return WEAPON_DEF[Combat.armed]?.name || '空手'; }
function FE_selectWeapon(n, silent) {
  if (Match.active) {
    if (n === 0) n = 1;
    if (!Match.myAlive || Match.state === 'ended') return;
  }
  if (n < 0 || n > 2) return;
  if (Combat.armed === n) return;
  Combat.armed = n; Combat.reloadT = 0; Combat.fireCd = Math.max(Combat.fireCd, .18);
  if (n === 0) Combat.fireBtn = false;
  if (!silent && !Match.active) {
    if (n === 2) toast('已装备火箭筒 · 小心别把教学楼拆了（会通缉 +2★）');
    else if (n === 1) toast('已装备步枪 · 按 F 开火，R 换弹');
    else toast('已收起武器');
    feSfx('reload');
  }
  FE_refreshWeaponUI();
}
function FE_cycleWeapon() {
  if (Match.active) { FE_selectWeapon(Combat.armed === 1 ? 2 : 1); return; }
  FE_selectWeapon((Combat.armed + 1) % 3);
}
function FE_refreshWeaponUI() {
  const bar = $('weaponBar'), ch = $('crosshair');
  if (!bar) return;
  const show = Match.active ? (Match.myAlive && Match.state !== 'ended') : (Combat.armed > 0 && !Combat.down && !driving && !airborne);
  bar.hidden = !show;
  ch.hidden = !show;
  ch.classList.toggle('rocket', Combat.armed === 2);
  feSetText($('weaponName'), WEAPON_DEF[Combat.armed]?.name || '空手');
  if (Combat.armed === 1) {
    feSetText($('weaponAmmo'), Combat.reloadT > 0 ? '换弹中…' : (Combat.ammo[1] + ' / ' + WEAPON_DEF[1].mag));
  } else if (Combat.armed === 2) {
    feSetText($('weaponAmmo'), Combat.ammo[2] + ' / ' + WEAPON_DEF[2].mag);
  }
}
function FE_startReload() {
  if (Combat.armed !== 1 || Combat.reloadT > 0 || Combat.ammo[1] >= WEAPON_DEF[1].mag) return;
  if (Match.active && (!Match.myAlive || Match.state !== 'live')) return;
  Combat.reloadT = WEAPON_DEF[1].reload; feSfx('reload'); FE_refreshWeaponUI();
}
function FE_canUseWeapon() {
  if (Combat.down) return false;
  if (Match.active) return Match.state === 'live' && Match.myAlive;
  if (airborne || touring.active || driving || bd.active) return false;
  const act = document.activeElement;
  if (act && act.id === 'chatInput') return false;
  if (ymInside(player.x, player.z)) {
    if (_F.time - Combat.indoorWarnT > 1.5) { Combat.indoorWarnT = _F.time; toast('室内不能使用武器，到室外再开火'); }
    return false;
  }
  return true;
}
/* 当前视角射线（相机位置与方向） */
function FE_aimRay(outDir) {
  camera.updateMatrixWorld();
  camera.getWorldDirection(outDir);
  return camera.position;
}
function FE_playerForward(out) { return out.set(Math.sin(yaw), 0, -Math.cos(yaw)); }
function FE_playerMuzzle(side = .26) {
  const f = FE_playerForward(_F.tmpV2), r = _F.tmpV3.set(Math.cos(yaw), 0, Math.sin(yaw));
  const m = new T.Vector3(player.x, player.y + 1.36, player.z);
  m.addScaledVector(f, .48).addScaledVector(r, side);
  return m;
}
function FE_tryFire() {
  if (Combat.fireCd > 0 || !FE_canUseWeapon()) return;
  const t = _F.time;
  if (Combat.armed === 1) {
    if (Combat.reloadT > 0) return;
    if (Combat.ammo[1] <= 0) { FE_startReload(); return; }
    Combat.ammo[1]--; Combat.fireCd = WEAPON_DEF[1].rate; Combat.lastFire = t;
    const dir = _F.tmpV; FE_aimRay(dir);
    dir.x += feRand(-WEAPON_DEF[1].spread, WEAPON_DEF[1].spread);
    dir.y += feRand(-WEAPON_DEF[1].spread, WEAPON_DEF[1].spread);
    dir.z += feRand(-WEAPON_DEF[1].spread, WEAPON_DEF[1].spread);
    dir.normalize();
    const origin = camera.position.clone();
    let blockDist = 78;
    if (Match.active) {
      blockDist = FE_arenaRayBlock(origin.x - ARENA.x, origin.y - ARENA.y, origin.z - ARENA.z, dir, 78);
    } else {
      // 地面/地图边界截断
      for (let d = 3; d < 78; d += 1.5) {
        const px = origin.x + dir.x * d, py = origin.y + dir.y * d, pz = origin.z + dir.z * d;
        if (py <= floorLevel(px, pz) + .05 || Math.abs(px) > 470 || Math.abs(pz) > 580) { blockDist = d; break; }
      }
    }
    let best = null, bestT = blockDist;
    const testPoint = (cx, cy, cz, radius, kind, ref) => {
      const vx = cx - origin.x, vy = cy - origin.y, vz = cz - origin.z;
      const along = vx * dir.x + vy * dir.y + vz * dir.z;
      if (along < .9 || along > bestT) return;
      const px = origin.x + dir.x * along, py = origin.y + dir.y * along, pz = origin.z + dir.z * along;
      const d2 = (cx - px) * (cx - px) + (cy - py) * (cy - py) + (cz - pz) * (cz - pz);
      const rad = radius + .1;
      if (d2 <= rad * rad) { bestT = along; best = { kind, ref, t: along, x: cx, y: cy, z: cz }; }
    };
    if (Match.active) {
      for (const r of Net.remotes.values()) {
        if (!r.match || !r.alive || r.team === Match.team) continue;
        testPoint(r.x, r.y + 1.15, r.z, .58, 'enemy', r);
      }
    } else {
      for (const o of crowd) {
        if (o.alive === false) continue;
        const p = o.a.root.position, sc = o.a.root.scale.y || 1;
        testPoint(p.x, p.y + 1.08 * sc, p.z, .46 * sc, 'crowd', o);
      }
      if (!watch.dead) testPoint(guardX, 1.05, guardZ, .52, 'guard', null);
      for (const u of Combat.police) if (u.alive) testPoint(u.x, u.y + 1.08, u.z, .5, 'unit', u);
    }
    const muzzle = FE_playerMuzzle();
    const hitPoint = new T.Vector3(origin.x + dir.x * bestT, origin.y + dir.y * bestT, origin.z + dir.z * bestT);
    feFxTracer(muzzle, hitPoint, 0xffec9a, .075);
    feFxMuzzle(muzzle, 1.0);
    feSetShake(.045);
    feSfx('rifle');
    Net.fx('shot', muzzle, dir, 0);
    if (best) {
      if (best.kind === 'enemy') {
        Net.send({ t: 'mhit', tg: best.ref.id, dmg: WEAPON_DEF[1].dmg, w: 'rifle' });
        best.ref.hitFlash = t + .16;
        feHitMarker(false); feSfx('hit');
        feAddSprite(_feFlashTex, new T.Vector3(best.x, best.y, best.z), { size0: .5, size1: 1.3, life: .12, additive: true });
      } else {
        feAddSprite(_feFlashTex, new T.Vector3(best.x, best.y, best.z), { size0: .45, size1: 1.2, life: .14, additive: true, color: 0xffd0a0 });
        feHitMarker(false); feSfx('hit');
        if (best.kind === 'crowd') FE_damageNpc(best.ref, WEAPON_DEF[1].dmg, 'rifle');
        else if (best.kind === 'guard') FE_damageGuard(WEAPON_DEF[1].dmg);
        else if (best.kind === 'unit') FE_damageUnit(best.ref, WEAPON_DEF[1].dmg);
      }
    }
    if (Combat.ammo[1] <= 0) FE_startReload();
    FE_refreshWeaponUI();
  } else if (Combat.armed === 2) {
    if (Combat.ammo[2] <= 0) {
      Combat.fireCd = .4;
      if (t - Combat.emptyToastT > .9) { Combat.emptyToastT = t; toast('火箭弹补给中…约 ' + Math.max(.1, WEAPON_DEF[2].resupply - Combat.rocketAcc).toFixed(1) + ' 秒'); }
      feSfx('empty'); return;
    }
    Combat.ammo[2]--; Combat.fireCd = WEAPON_DEF[2].rate; Combat.lastFire = t;
    const dir = _F.tmpV; FE_aimRay(dir);
    const target = camera.position.clone().addScaledVector(dir, 48);
    const f = FE_playerForward(_F.tmpV2), r = _F.tmpV3.set(Math.cos(yaw), 0, Math.sin(yaw));
    const spawn = new T.Vector3(player.x, player.y + 1.38, player.z).addScaledVector(f, .58).addScaledVector(r, .22);
    const vel = target.clone().sub(spawn);
    if (vel.length() < 2.5) vel.copy(dir);
    vel.normalize().multiplyScalar(WEAPON_DEF[2].speed);
    FE_spawnRocket(spawn, vel);
    feFxMuzzle(spawn, 1.5);
    feSetShake(.16); feSfx('rocket');
    Net.fx('shot', spawn, vel.clone().normalize(), 2);
    FE_refreshWeaponUI();
  }
}
/* 火箭弹 */
const _rocketGeoBody = new T.CylinderGeometry(.07, .07, .56, 8);
const _rocketGeoNose = new T.ConeGeometry(.095, .26, 8);
const _rocketMatBody = new T.MeshLambertMaterial({ color: 0x4c5b3a });
const _rocketMatNose = new T.MeshLambertMaterial({ color: 0xb53a2c });
const _rocketMatFin = new T.MeshLambertMaterial({ color: 0x2b3138 });
function FE_makeRocketMesh() {
  const g = new T.Group();
  const body = new T.Mesh(_rocketGeoBody, _rocketMatBody); body.rotation.x = PI / 2; g.add(body);
  const nose = new T.Mesh(_rocketGeoNose, _rocketMatNose); nose.rotation.x = PI / 2; nose.position.z = .39; g.add(nose);
  for (let i = 0; i < 4; i++) {
    const fin = new T.Mesh(geo.box, _rocketMatFin); fin.scale.set(.015, .16, .16); fin.position.z = -.22;
    fin.rotation.z = i * PI / 2 + PI / 4; fin.position.x = Math.cos(i * PI / 2 + PI / 4) * .085; fin.position.y = Math.sin(i * PI / 2 + PI / 4) * .085; g.add(fin);
  }
  return g;
}
function FE_spawnRocket(pos, vel) {
  const mesh = FE_makeRocketMesh();
  mesh.position.copy(pos);
  mesh.quaternion.setFromUnitVectors(_F.axisZ, _F.tmpV.copy(vel).normalize());
  scene.add(mesh);
  Combat.rockets.push({ mesh, pos: pos.clone(), vel: vel.clone(), age: 0, life: 4.8, smokeT: 0 });
}
function FE_removeRocketAt(i) { const r = Combat.rockets[i]; scene.remove(r.mesh); Combat.rockets.splice(i, 1); }
function FE_clearRockets() { for (const r of Combat.rockets) scene.remove(r.mesh); Combat.rockets.length = 0; }
function FE_updateRockets(dt) {
  const t = _F.time;
  for (let i = Combat.rockets.length - 1; i >= 0; i--) {
    const r = Combat.rockets[i]; r.age += dt;
    if (r.age > r.life) { FE_explode(r.pos.clone(), { match: Match.active }); FE_removeRocketAt(i); continue; }
    const steps = Math.max(1, Math.ceil(r.vel.length() * dt / .32));
    let hit = false;
    for (let s = 0; s < steps && !hit; s++) {
      r.pos.addScaledVector(r.vel, dt / steps);
      if (Match.active) {
        const lx = r.pos.x - ARENA.x, ly = r.pos.y - ARENA.y, lz = r.pos.z - ARENA.z;
        if (ly <= .14 || Math.abs(lx) > ARENA.half - .05 || Math.abs(lz) > ARENA.half - .05 || FE_arenaBlocked(lx, lz, .1, ly)) { hit = true; break; }
        for (const rm of Net.remotes.values()) {
          if (!rm.match || !rm.alive || rm.team === Match.team) continue;
          if (r.pos.distanceToSquared(_F.tmpV.set(rm.x, rm.y + 1.05, rm.z)) < 1.15 * 1.15) { hit = true; break; }
        }
      } else {
        if (r.pos.y <= floorLevel(r.pos.x, r.pos.z) + .14) { hit = true; break; }
        if (Math.abs(r.pos.x) > 480 || Math.abs(r.pos.z) > 600) { hit = true; break; }
        for (const lot of lots) {
          if (lot.gone) continue;
          const height = Math.max(6, (lot.n || 3) * 3.65 + .8);
          if (r.pos.y > lot.y + height) continue;
          const [u, v] = toLocal(lot, r.pos.x, r.pos.z);
          if (Math.abs(u) < lot.w / 2 + .25 && Math.abs(v) < lot.d / 2 + .3) { hit = true; r.hitLot = lot; break; }
        }
      }
    }
    r.mesh.position.copy(r.pos);
    r.mesh.quaternion.setFromUnitVectors(_F.axisZ, _F.tmpV.copy(r.vel).normalize());
    r.smokeT -= dt;
    if (r.smokeT <= 0) {
      r.smokeT = .035;
      feAddSprite(_feSmokeTex, r.pos.clone(), { size0: .45, size1: feRand(1.4, 2.2), life: feRand(.45, .75), opacity: .42, color: 0xb9b4ac, vy: .5 });
    }
    if (hit) {
      const p = r.pos.clone(), hitLot = r.hitLot || null;
      FE_removeRocketAt(i);
      FE_explode(p, { match: Match.active, lot: hitLot });
    }
  }
}
/* 爆炸统一入口 */
function FE_explode(pos, info = {}) {
  const match = info.match || Match.active;
  if (match) {
    feFxExplosion(pos, { scale: .82, floor: ARENA.y, light: false });
    feSfx('boom'); feSetShake(.36);
    let any = false;
    for (const r of Net.remotes.values()) {
      if (!r.match || !r.alive || r.team === Match.team) continue;
      const d = Math.hypot(r.x - pos.x, r.y + 1.0 - pos.y, r.z - pos.z);
      if (d < WEAPON_DEF[2].radius + 1) {
        const dmg = Math.max(16, Math.round(78 * feClamp(1 - (d - 1.2) / 8.6, .2, 1)));
        Net.send({ t: 'mhit', tg: r.id, dmg, w: 'rocket' });
        any = true;
      }
    }
    if (any) { feHitMarker(false); feSfx('hit'); }
    Net.fx('boom', pos, { lot: -1 });
    return;
  }
  feFxExplosion(pos, { scale: 1, floor: null });
  feSfx('boom'); feSetShake(.72);
  // NPC 伤害
  for (const o of crowd) {
    if (o.alive === false) continue;
    const p = o.a.root.position;
    const d = Math.hypot(p.x - pos.x, p.z - pos.z, (p.y + 1.0 - pos.y) * .6);
    if (d < 9.5) FE_damageNpc(o, Math.round(150 * (1 - d / 12) + 45), 'rocket', true);
  }
  if (!watch.dead && Math.hypot(guardX - pos.x, guardZ - pos.z) < 10) FE_damageGuard(220);
  for (const u of Combat.police) if (u.alive && Math.hypot(u.x - pos.x, u.z - pos.z) < 9.5) FE_damageUnit(u, 180);
  // 自伤
  if (!Combat.down) {
    const d = Math.hypot(player.x - pos.x, player.y + 1.0 - pos.y, player.z - pos.z);
    if (d < 6.5) FE_damagePlayer(Math.max(6, Math.round(36 * (1 - d / 7.6))), 'rocket');
  }
  // 建筑摧毁
  let firstLot = null;
  for (const lot of lots) {
    if (lot.gone) continue;
    const near = info.lot === lot || FE_distPointLot(lot, pos.x, pos.z) <= 4.4;
    if (near && FE_destroyLot(lot)) { if (!firstLot) firstLot = lot; }
  }
  Net.fx('boom', pos, { lot: firstLot ? lots.indexOf(firstLot) : -1 });
}
function FE_distPointLot(lot, x, z) {
  const [u, v] = toLocal(lot, x, z);
  const du = Math.max(0, Math.abs(u) - lot.w / 2), dv = Math.max(0, Math.abs(v) - lot.d / 2);
  return Math.hypot(du, dv);
}

/* ------------------------- NPC 伤害与击杀 ------------------------- */
function FE_damageNpc(o, dmg, cause, quietCrime) {
  if (o.alive === false) return;
  if (o.hp === undefined) { o.hp = 45; o.maxHp = 45; o.alive = true; }
  o.hp -= dmg;
  if (o.hp > 0) return;
  o.hp = 0; o.alive = false; o.deadAt = _F.time; o.respawnAt = _F.time + 38;
  o.a.shadow.visible = false;
  feHitMarker(true); feSfx('kill');
  FE_addWanted(1, cause === 'rocket' ? '炸倒学生' : '击倒学生');
}
function FE_damageGuard(dmg) {
  if (watch.dead) return;
  if (watch.hp === undefined) { watch.hp = 150; watch.maxHp = 150; }
  watch.hp -= dmg;
  if (watch.hp > 0) return;
  watch.hp = 0; watch.dead = true; watch.deadAt = _F.time; watch.respawnAt = _F.time + 46;
  greeting.hidden = true; feHitMarker(true); feSfx('kill');
  FE_addWanted(2, '袭击保安');
}
function FE_damageUnit(u, dmg) {
  if (!u.alive) return;
  u.hp -= dmg;
  if (u.hp > 0) { feHitMarker(false); feSfx('hit'); return; }
  u.hp = 0; u.alive = false; u.deadAt = _F.time; u.beacon.visible = false;
  feHitMarker(true); feSfx('kill');
  FE_addWanted(1, '击倒' + u.kind);
}

/* ------------------------- 五星通缉与追捕 ------------------------- */
function FE_addWanted(n, reason) {
  if (Match.active || Combat.down) return;
  const old = Combat.wanted;
  Combat.wanted = feClamp(Combat.wanted + n, 0, 5);
  Combat.crimeAt = _F.time; Combat.evade = 0;
  const w = Combat.wanted;
  if (w > old || w === 5) {
    toast('通缉等级 ' + '★'.repeat(w) + '☆'.repeat(5 - w) + ' · ' + reason);
    feSfx('siren');
    const box = $('wantedBox'); if (box) { box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash'); }
  }
  if (Combat.spawnT < _F.time) Combat.spawnT = _F.time + .35;
}
function FE_losBlocked(ax, az, bx, bz) {
  const aIn = ymInside(ax, az), bIn = ymInside(bx, bz);
  if (aIn !== bIn) return true;
  for (let i = 1; i <= 5; i++) {
    const k = i / 6, x = feMix(ax, bx, k), z = feMix(az, bz, k);
    if (hit(x, z, .12)) return true;
  }
  return false;
}
const FE_POLICE_SPAWNS = [[-22, 34], [22, 34], [0, 118], [0, 224], [-34, 62], [30, 62], [-80, -32], [70, -14], [0, -152], [48, 96], [-58, 112], [4, -226]];
const FE_unitMats = {};
function FE_policeMat(hex) { return FE_unitMats[hex] || (FE_unitMats[hex] = new T.MeshLambertMaterial({ color: hex })); }
function FE_spawnUnit(targetCount) {
  const wanted = Combat.wanted;
  const idx = Combat.unitSeq++;
  let kind, color, hp, dmg, interval, speed;
  if (wanted >= 5 && idx % 2 === 0) { kind = '特勤'; color = 0x14171d; hp = 130; dmg = 9; interval = .82; speed = 6.2; }
  else if (wanted >= 3) { kind = '校警'; color = 0x152d4d; hp = 95; dmg = 7; interval = 1.05; speed = 5.6; }
  else { kind = '保安'; color = 0x1c3250; hp = 68; dmg = 5; interval = 1.4; speed = 5.0; }
  // 选一个离玩家 26~105 米且不在建筑里的出生点
  let cands = FE_POLICE_SPAWNS.filter(p => { const d = feDist(p[0], p[1], player.x, player.z); return d > 26 && d < 108 && !hit(p[0], p[1], .55) && !ymInside(p[0], p[1]); });
  if (!cands.length) cands = FE_POLICE_SPAWNS.filter(p => !hit(p[0], p[1], .55));
  let pick;
  if (cands.length) pick = cands[(Math.random() * cands.length) | 0];
  else { pick = FE_POLICE_SPAWNS.slice().sort((a, b) => feDist(b[0], b[1], player.x, player.z) - feDist(a[0], a[1], player.x, player.z))[0]; }
  if (Math.hypot(pick[0] - player.x, pick[1] - player.z) < 8) { pick = [pick[0] + 14, pick[1] + 10]; }
  const rig = student(true, color, false);
  rig.root.scale.setScalar(1.04);
  const bm = new T.MeshBasicMaterial({ color: 0xff2f3f });
  const beacon = new T.Mesh(geo.ball, bm); beacon.scale.setScalar(.3); beacon.position.set(0, 2.18, 0); rig.root.add(beacon);
  const y = floorLevel(pick[0], pick[1]);
  rig.root.position.set(pick[0], y, pick[1]);
  const u = { id: idx, kind, rig, beacon, beaconMat: bm, x: pick[0], y, z: pick[1], yaw: 0, hp, maxHp: hp, dmg, interval, speed, alive: true, deadAt: 0, fireT: _F.time + feRand(.9, 1.6), phase: Math.random() * 6, lastNameToast: 0 };
  Combat.police.push(u);
  toast('🚨 ' + kind + '正在赶来追捕你！');
  feSfx('siren');
  return u;
}
function FE_syncPolice() {
  if (Match.active || Combat.down) { if (Combat.police.length) FE_clearPolice(); return; }
  if (Combat.wanted <= 0) { if (Combat.police.some(u => u.alive)) FE_clearPolice(); return; }
  const target = [0, 1, 2, 3, 4, 6][Combat.wanted];
  let active = 0; for (const u of Combat.police) if (u.alive) active++;
  if (active < target && Combat.spawnT < _F.time) Combat.spawnT = _F.time + .3;
}
function FE_clearPolice() {
  for (const u of Combat.police) {
    scene.remove(u.rig.root);
    if (u.beaconMat) u.beaconMat.dispose();
    // rig 内部材质是共享的，不释放
  }
  Combat.police.length = 0;
}
function FE_updatePolice(t, dt) {
  if (Match.active) { if (Combat.police.length) FE_clearPolice(); return; }
  if (Combat.down) return;
  // 通缉衰减：一段时间不在追捕者视线内就降一星
  if (Combat.wanted > 0) {
    let seen = false;
    for (const u of Combat.police) {
      if (!u.alive) continue;
      if (feDist(u.x, u.z, player.x, player.z) < 48 && !FE_losBlocked(u.x, u.z, player.x, player.z)) { seen = true; break; }
    }
    if (seen) Combat.evade = 0;
    else {
      Combat.evade += dt;
      const need = 8.5 + Combat.wanted * .6;
      if (Combat.evade > need) {
        Combat.wanted--; Combat.evade = 0; feSfx('wantedDown');
        if (Combat.wanted > 0) {
          toast('通缉等级下降 ' + '★'.repeat(Combat.wanted) + '☆'.repeat(5 - Combat.wanted));
          // 撤走多余的追捕单位
          let active = Combat.police.filter(u => u.alive);
          const target = [0, 1, 2, 3, 4, 6][Combat.wanted];
          if (active.length > target) { const u = active[0]; scene.remove(u.rig.root); Combat.police.splice(Combat.police.indexOf(u), 1); }
        } else {
          toast('已摆脱追捕，通缉解除'); FE_clearPolice();
        }
      }
    }
    // 生成追捕单位
    const target = [0, 1, 2, 3, 4, 6][Combat.wanted];
    let active = 0; for (const u of Combat.police) if (u.alive) active++;
    if (active < target && t >= Combat.spawnT) { FE_spawnUnit(target); Combat.spawnT = t + feRand(.6, 1.1); }
  }
  for (let i = Combat.police.length - 1; i >= 0; i--) {
    const u = Combat.police[i];
    if (!u.alive) {
      const dd = t - u.deadAt, fall = feClamp(dd * 4, 0, 1);
      u.rig.root.rotation.z = -1.48 * fall;
      u.rig.root.position.y = u.y + .14 * fall;
      if (dd > 8) {
        scene.remove(u.rig.root); if (u.beaconMat) u.beaconMat.dispose();
        Combat.police.splice(i, 1);
      }
      continue;
    }
    const dx = player.x - u.x, dz = player.z - u.z, dist = Math.hypot(dx, dz);
    let moving = false;
    if (Combat.wanted > 0 && dist > 1.55) {
      const sp = u.speed * (Combat.wanted >= 4 ? 1.08 : 1);
      const base = Math.atan2(dx, dz);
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
    u.rig.shadow.visible = true;
    const flash = (Math.floor(t * 7 + u.id * .7) % 2) === 0;
    u.beaconMat.color.setHex(flash ? 0xff2f3f : 0x2f6bff);
    u.beacon.scale.setScalar(.3 + .06 * Math.sin(t * 14 + u.id));
    // 开枪
    if (!Combat.down && Combat.wanted > 0 && dist < 30 && !ymInside(player.x, player.z) && !FE_losBlocked(u.x, u.z, player.x, player.z)) {
      u.fireT -= dt;
      if (u.fireT <= 0) {
        u.fireT = u.interval * feRand(.8, 1.25);
        const from = new T.Vector3(u.x, u.y + 1.36, u.z);
        const to = new T.Vector3(player.x, player.y + 1.1, player.z);
        const chance = feClamp(.8 - dist * .018 - (sprinting ? .12 : 0), .22, .82);
        const willHit = Math.random() < chance;
        if (!willHit) { to.x += feRand(-1.5, 1.5); to.z += feRand(-1.5, 1.5); to.y += feRand(-.2, .8); }
        feFxTracer(from, to, 0xff7b5e, .1); feFxMuzzle(from, .7); feSfx('rifle');
        if (willHit) FE_damagePlayer(u.dmg, 'police');
      }
    }
  }
}

/* ------------------------- 玩家生命与倒地 ------------------------- */
function FE_damagePlayer(dmg, src) {
  if (Match.active || Combat.down) return;
  Combat.hp = Math.max(0, Combat.hp - dmg); Combat.lastHit = _F.time;
  feDamageFlash(); feSetShake(.22);
  if (_F.time - Combat.lastHurtT > .12) { Combat.lastHurtT = _F.time; feSfx('hurt'); }
  if (Combat.hp <= 0) FE_playerDown();
}
function FE_playerDown() {
  if (Combat.down) return;
  Combat.down = true; Combat.downAt = _F.time; Combat.downUntil = _F.time + 3.2; Combat.fireBtn = false;
  if (driving) unseat();
  ymCancel(); if (bd.active) birthdayClose();
  Combat.armed = 0; Combat.wanted = 0; Combat.evade = 0; FE_clearPolice(); FE_clearRockets();
  const ov = $('downOverlay'); if (ov) ov.hidden = false;
  document.body.classList.add('down');
  feSfx('boom');
  FE_refreshWeaponUI();
}
function FE_updateDown(t) {
  if (!Combat.down) return;
  if (t >= Combat.downUntil) {
    Combat.down = false; Combat.hp = Combat.maxHp; Combat.lastHit = t;
    const ov = $('downOverlay'); if (ov) ov.hidden = true;
    document.body.classList.remove('down');
    go(0);
    toast('你被送回了校门，通缉已解除，重新出发吧');
  }
}

/* ------------------------- 建筑摧毁 / 复原 / 废墟 ------------------------- */
function FE_lotSector(lot) {
  if (!lot.dparts) {
    lot.dparts = [];
    for (const p of lot.parts || []) {
      const sec = sectors.find(s => s.o === p.mesh);
      if (sec) {
        p.orig = sec.source.slice(p.start * 16, p.end * 16);
        lot.dparts.push({ sec, mesh: sec.o, start: p.start, end: p.end, orig: p.orig, direct: false });
      } else if (p.mesh && p.mesh.instanceMatrix) {
        // 实例数少于 19 的小批次不参与视锥裁剪，直接改它的实例矩阵
        const arr = p.mesh.instanceMatrix.array;
        p.orig = arr.slice(p.start * 16, p.end * 16);
        lot.dparts.push({ mesh: p.mesh, start: p.start, end: p.end, orig: p.orig, direct: true });
      }
    }
  }
  return lot.dparts;
}
function FE_refreshStatic() {
  fullScene = false; prevCam.set(1e5, 1e5, 1e5); lastYaw = 999; lastPitch = 999;
  renderer.shadowMap.needsUpdate = true;
  if (typeof poolView !== 'undefined') poolView = null;
}
function FE_hideLotMeshes(lot, hide) {
  for (const d of FE_lotSector(lot)) {
    if (d.direct) {
      const arc = d.mesh.instanceMatrix.array;
      if (hide) arc.fill(0, d.start * 16, d.end * 16);
      else arc.set(d.orig, d.start * 16);
      d.mesh.instanceMatrix.needsUpdate = true;
      d.mesh.visible = !hide || d.mesh.count > (d.end - d.start);
    } else {
      const a = d.sec.source, arc = d.sec.o.instanceMatrix.array;
      if (hide) { a.fill(0, d.start * 16, d.end * 16); arc.fill(0, d.start * 16, d.end * 16); }
      else { a.set(d.orig, d.start * 16); }
      d.sec.o.instanceMatrix.needsUpdate = true;
    }
  }
  FE_refreshStatic();
}
const FE_rubbleMats = {};
function FE_rubbleMat(c) { return FE_rubbleMats[c] || (FE_rubbleMats[c] = new T.MeshLambertMaterial({ color: c })); }
function FE_addRubble(lot) {
  if (lot.rubble) return;
  const g = group(scene, lot.x, lot.y + .02, lot.z); g.rotation.y = lot.rot || 0;
  const cols = [0x6b665f, 0x80776b, 0x5a5652, 0x968b7c, 0x4a4744, 0x7a6f63, 0x8d5e4a];
  const w = Math.min(Math.max(lot.w * .78, 7), 36), d = Math.min(Math.max(lot.d * .8, 5.5), 22);
  for (let i = 0; i < 16; i++) {
    const m = new T.Mesh(geo.box, FE_rubbleMat(cols[i % cols.length]));
    const sx = feRand(1.3, Math.max(1.9, Math.min(w * .25, 4.8))), sy = feRand(.45, 1.75), sz = feRand(1.2, Math.max(1.8, Math.min(d * .28, 4.2)));
    m.scale.set(sx, sy, sz);
    m.position.set(feRand(-w * .42, w * .42), sy * .42 + feRand(0, .28), feRand(-d * .42, d * .42));
    m.rotation.set(feRand(-.25, .25), feRand(0, 6), feRand(-.25, .25));
    g.add(m);
  }
  for (let i = 0; i < 9; i++) {
    const m = new T.Mesh(geo.cyl, FE_rubbleMat(i % 2 ? 0x3d3a38 : 0x8a5a3c));
    m.scale.set(.14, feRand(2.2, 5.6), .14);
    m.position.set(feRand(-w * .33, w * .33), feRand(.8, 1.65), feRand(-d * .33, d * .33));
    m.rotation.set(feRand(-1.1, 1.1), 0, feRand(-1.1, 1.1));
    g.add(m);
  }
  lot.rubble = g; lot.rubbleFx = [];
  const n = Math.max(2, Math.min(4, Math.round(w / 15) + 1));
  for (let i = 0; i < n; i++) {
    const fx = feRand(-w * .24, w * .24), fz = feRand(-d * .24, d * .24);
    const fs = new T.Sprite(new T.SpriteMaterial({ map: _feFireTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .88 }));
    fs.position.set(fx, 1.0, fz); fs.scale.setScalar(feRand(2.4, 3.8)); g.add(fs);
    const ss = new T.Sprite(new T.SpriteMaterial({ map: _feSmokeTex, transparent: true, depthWrite: false, opacity: .5 }));
    ss.position.set(fx + feRand(-1, 1), 3.6, fz + feRand(-1, 1)); ss.scale.setScalar(feRand(3.6, 5.8)); g.add(ss);
    lot.rubbleFx.push({ fs, ss, fx, fz, ph: feRand(0, 6) });
  }
}
function FE_removeRubble(lot) {
  if (!lot.rubble) return;
  lot.rubble.traverse(o => { if (o.isSprite && o.material) o.material.dispose(); });
  scene.remove(lot.rubble); lot.rubble = null; lot.rubbleFx = null;
}
function FE_evacuateTwinIfInside(lot) {
  if (ym.siteLot !== lot || Match.active || !ym.siteLot) return;
  // 圆梦楼被毁时若玩家在楼里（教室/走廊/楼梯间）：强制撤到楼前广场并受一点气浪伤害
  const [uu, vv] = ymLocal(player.x, player.z);
  if (Math.abs(uu) < 43.6 && vv > -5.7 && vv < 9.9) {
    if (bd.active) birthdayClose();
    const [sx, sz] = ymWorld(0, 17.5);
    ymReset(''); player.set(sx, floorLevel(sx, sz), sz); yaw = faceDir = 0; pitch = .1; mode = 0; grounded = true; velY = 0;
    hero.root.position.copy(player); hero.root.rotation.set(0, 0, 0);
    FE_damagePlayer(26, 'collapse');
    toast('圆梦楼坍塌的气浪把你掀到了楼前！');
  }
}
function FE_destroyLot(lot) {
  if (!lot || lot.gone || Match.active) return false;
  const t = _F.time;
  lot.gone = true; lot.restoreAt = t + FE_RESTORE_SEC;
  FE_hideLotMeshes(lot, true);
  FE_addRubble(lot);
  FE_evacuateTwinIfInside(lot);
  FE_addWanted(2, '炸毁' + lot.name);
  feSfx('boom');
  toast('💥 ' + lot.name + ' 被炸毁了！约 ' + Math.round(FE_RESTORE_SEC) + ' 秒后自动复原');
  FE_updateDestroyList(true);
  Net.send({ t: 'destroy', lot: lots.indexOf(lot) });
  return true;
}
function FE_restoreLot(lot, silent) {
  if (!lot || !lot.gone) return;
  lot.gone = false; lot.restoreAt = 0;
  FE_hideLotMeshes(lot, false);
  FE_removeRubble(lot);
  if (!silent) toast('🏗️ ' + lot.name + ' 已修复，恢复原样');
  FE_updateDestroyList(true);
}
/* 服务器下发的摧毁状态：本地先预测，收到广播后以服务器计时为准 */
function FE_applyServerDestroy(lotIndex, leftMs, by, initial) {
  const lot = lots[lotIndex];
  if (!lot) return;
  const t = _F.time;
  if (!lot.gone) {
    lot.gone = true;
    FE_hideLotMeshes(lot, true);
    FE_addRubble(lot);
    FE_evacuateTwinIfInside(lot);
    if (by && by !== Net.name) toast('💥 ' + (by || '其他玩家') + ' 炸毁了' + lot.name + '，约 ' + Math.ceil(leftMs / 1000) + ' 秒后复原');
  }
  lot.restoreAt = t + Math.max(0, leftMs) / 1000;
  if (!initial) {
    // 若自己是被毁建筑附近的玩家且没有触发通缉（例如队友炸的），不影响本地通缉
  }
  FE_updateDestroyList(true);
}
let _feDestroyText = null;
function FE_updateDestroyList(force) {
  const el = $('destroyList'); if (!el) return;
  let html = '', any = false;
  for (const lot of lots) {
    if (!lot.gone) continue;
    any = true;
    const rem = Math.max(0, Math.ceil((lot.restoreAt || 0) - _F.time));
    html += '<div class="ditem"><i>💥</i><b>' + lot.name + '</b><span>' + rem + ' 秒后复原</span></div>';
  }
  el.hidden = !any;
  if (force || html !== _feDestroyText) { _feDestroyText = html; el.innerHTML = html; }
}
function FE_syncDestroyedFromServer(list) {
  const nowSet = new Set();
  for (const d of list || []) { nowSet.add(d.lot); FE_applyServerDestroy(d.lot, d.left, null, true); }
  for (let i = 0; i < lots.length; i++) if (!nowSet.has(i) && lots[i].gone) FE_restoreLot(lots[i], true);
  FE_updateDestroyList(true);
}
function FE_rubbleAnim(t) {
  for (const lot of lots) {
    if (!lot.gone || !lot.rubbleFx) continue;
    for (const f of lot.rubbleFx) {
      const k = .86 + .16 * Math.sin(t * 13 + f.ph) + .08 * Math.sin(t * 21.7 + f.ph * 2);
      f.fs.scale.setScalar(feMix(2.2, 3.7, .5 + .5 * Math.sin(t * 3 + f.ph)) * k);
      f.fs.material.opacity = .7 + .2 * Math.sin(t * 17 + f.ph);
      f.ss.position.y = 3.2 + ((t * .9 + f.ph) % 3.2);
      f.ss.material.opacity = .5 * (1 - ((t * .9 + f.ph) % 3.2) / 3.2) * k;
      f.ss.scale.setScalar(feMix(5.8, 3.2, ((t * .9 + f.ph) % 3.2) / 3.2));
    }
  }
}
function FE_updateDestroyTimers(t) {
  for (const lot of lots) {
    if (!lot.gone) continue;
    const grace = Net.connected ? 2.6 : 0;
    if (lot.restoreAt && t >= lot.restoreAt + grace) FE_restoreLot(lot);
  }
}

/* ------------------------- 每帧战斗更新 ------------------------- */
function FE_updateCombat(t, dt) {
  // 冷却与换弹/补给
  if (Combat.fireCd > 0) Combat.fireCd -= dt;
  if (Combat.armed === 1) {
    if (Combat.reloadT > 0) {
      Combat.reloadT -= dt;
      if (Combat.reloadT <= 0) { Combat.reloadT = 0; Combat.ammo[1] = WEAPON_DEF[1].mag; FE_refreshWeaponUI(); }
    } else if (Combat.ammo[1] < WEAPON_DEF[1].mag && t - Combat.lastFire > 1.5 && !Combat.down && (!Match.active || Match.state === 'live' && Match.myAlive)) {
      FE_startReload();
    }
  }
  if (Combat.ammo[2] < WEAPON_DEF[2].mag) {
    Combat.rocketAcc += dt;
    if (Combat.rocketAcc >= WEAPON_DEF[2].resupply) { Combat.rocketAcc -= WEAPON_DEF[2].resupply; Combat.ammo[2]++; FE_refreshWeaponUI(); }
  } else Combat.rocketAcc = 0;
  // 开火
  const wantFire = keys.has('KeyF') || Combat.fireBtn;
  if (wantFire && Combat.armed > 0) FE_tryFire();
  // 火箭弹
  FE_updateRockets(dt);
  // 玩家回血 & 倒地
  if (!Match.active && !Combat.down && Combat.hp < Combat.maxHp && t - Combat.lastHit > 6) {
    Combat.hp = Math.min(Combat.maxHp, Combat.hp + dt * 6);
  }
  FE_updateDown(t);
  // 通缉追捕
  FE_updatePolice(t, dt);
  // 武器 UI 节流刷新
  _F.uiAcc += dt;
  if (_F.uiAcc > .12) { _F.uiAcc = 0; FE_refreshWeaponUI(); }
  // 命中标记隐藏
  if (_F.hitMarkerUntil && t > _F.hitMarkerUntil) { _F.hitMarkerUntil = 0; const el = $('hitmarker'); if (el) el.hidden = true; }
}
