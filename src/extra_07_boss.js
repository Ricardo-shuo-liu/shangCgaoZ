/* =====================================================================
 *  扩展层 07：五星打怪系统（本地离线版）+ 指定区域跳舞
 *  1~2★ 詹姆丝 | 3★ 海花 | 4★ 小boss 冰冰（二阶段光头强化）| 5★ 大boss 双双
 *  击倒双双掉落「双星裁决」，走近拾取后按 3 切换；篮球场/体育馆/操场按 B 跳舞
 *  离线 file:// 无法拉取外部 GLB，使用零下载的程序化骨骼造型，与联机版数值一致
 * ===================================================================== */
'use strict';

/* ------------------------- 造型与二阶段光头 ------------------------- */
const FE_ROLE_PAL = {
  zhamsi: { shirt: 0x6b3fa0, navy: 0x2d1b47, navyDark: 0x1d1130, hair: 0x1b1326, skin: 0xf0be9a, accent: 0xb478ff, aura: 0x9b5cff },
  haihua: { shirt: 0x1c9fb5, navy: 0x0d4559, navyDark: 0x092e3d, hair: 0x123b52, skin: 0xf3c6a8, accent: 0x4ee2ec, aura: 0x2fd9e8 },
  bingbing: { shirt: 0x8fd8ff, navy: 0x2c6b9c, navyDark: 0x183f66, hair: 0xe6f6ff, skin: 0xf7d5c2, accent: 0xa8ecff, aura: 0x7fd6ff },
  shuangshuang: { shirt: 0xd83b3b, navy: 0x36121e, navyDark: 0x200a12, hair: 0x1a1014, skin: 0xf4c5a3, accent: 0xffc84a, aura: 0xff7a3c }
};
const FE_BossModels = {
  drops: [], _t: 0,
  recolor(rig, pal) {
    if (!rig || !rig.skinMeshes || !pal) return;
    rig._pal = pal;
    const map = [
      [0xe93332, pal.shirt], [0xd13b32, pal.shirt], [0xcd352c, pal.shirt], [0xb62824, pal.shirt],
      [0x1c304b, pal.navy], [0x15263d, pal.navyDark], [0x142941, pal.navyDark],
      [0x28222a, pal.hair], [0x3d2c27, pal.hair],
      [0xf3bc96, pal.skin], [0xf4b78d, pal.skin], [0xe5a57f, pal.skinShade || pal.skin]
    ].map(([src, dst]) => [new T.Color(src), new T.Color(dst)]);
    for (const m of rig.skinMeshes) {
      const a = m.geometry && m.geometry.attributes && m.geometry.attributes.color;
      if (!a) continue;
      for (let i = 0; i < a.count; i++) {
        const r = a.getX(i), g = a.getY(i), b = a.getZ(i);
        let best = null, bd = .012;
        for (const [s, d] of map) {
          const q = (r - s.r) ** 2 + (g - s.g) ** 2 + (b - s.b) ** 2;
          if (q < bd) { bd = q; best = d; }
        }
        if (best) a.setXYZ(i, best.r, best.g, best.b);
      }
      a.needsUpdate = true;
    }
  },
  setBald(rig, pal) {
    if (!rig || !rig.skinMeshes || !pal) return;
    const hair = new T.Color(pal.hair || 0x28222a), skin = new T.Color(pal.skin || 0xf3bc96), c = new T.Color();
    for (const m of rig.skinMeshes) {
      const a = m.geometry && m.geometry.attributes && m.geometry.attributes.color;
      if (!a) continue;
      for (let i = 0; i < a.count; i++) {
        c.setRGB(a.getX(i), a.getY(i), a.getZ(i));
        if (Math.abs(c.r - hair.r) + Math.abs(c.g - hair.g) + Math.abs(c.b - hair.b) < .16) a.setXYZ(i, skin.r, skin.g, skin.b);
      }
      a.needsUpdate = true;
    }
  },
  decorate(rig, pal, key) {
    const aura = new T.Group();
    const ring = new T.Mesh(new T.RingGeometry(.72, .95, 28), new T.MeshBasicMaterial({ color: pal.aura, transparent: true, opacity: .58, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
    ring.rotation.x = -PI / 2; ring.position.y = .06; aura.add(ring);
    const crown = new T.Mesh(new T.SphereGeometry(.085, 10, 8), new T.MeshBasicMaterial({ color: pal.accent, transparent: true, opacity: .9, depthWrite: false }));
    crown.position.set(0, 1.86, 0); aura.add(crown);
    rig.root.add(aura);
    rig._bossAura = aura; rig._bossRing = ring; rig._bossCrown = crown;
    rig._modelHeight = 1.72;
    rig.root.scale.setScalar(1);
    return aura;
  },
  makeRig(key) {
    const pal = FE_ROLE_PAL[key] || {};
    const rig = student(true, pal.shirt || 0xe93332, false);
    // 离线版 student() 不返回 skinMeshes，这里按带顶点色的烘焙网格收集
    const skinMeshes = [];
    rig.root.traverse(o => { if (o.isMesh && o !== rig.shadow && o.geometry?.attributes?.color) skinMeshes.push(o); });
    rig.skinMeshes = skinMeshes;
    this.recolor(rig, pal);
    this.decorate(rig, pal, key);
    return rig;
  },
  setPhase2(u) {
    if (!u || u.phase2) return;
    u.phase2 = true;
    const rig = u.rig, pal = FE_ROLE_PAL.bingbing;
    if (rig) {
      this.setBald(rig, rig._pal || pal);
      if (rig._bossRing) { rig._bossRing.material.color.setHex(0x6ce8ff); rig._bossRing.material.opacity = .9; rig._bossRing.scale.setScalar(1.35); }
      if (rig._bossCrown) { rig._bossCrown.material.color.setHex(0xffffff); rig._bossCrown.position.y = 1.86; }
      rig.root.scale.setScalar(1);
    }
    if (u.beaconMat) u.beaconMat.color.setHex(0x6ce8ff);
    u.speed *= 1.32; u.dmg = Math.round(u.dmg * 1.45); u.interval *= .62;
    toast('❄️ 冰冰进入二阶段：光头形态，能力大幅强化！');
    feSfx('siren');
  },
  makeDropWeapon(x, y, z) {
    const g = new T.Group();
    const body = new T.Mesh(new T.CylinderGeometry(.055, .07, .95, 8), new T.MeshStandardMaterial({ color: 0xffd257, emissive: 0x8a4a00, emissiveIntensity: .7, metalness: .75, roughness: .25 }));
    body.rotation.z = PI / 2; g.add(body);
    const blade = new T.Mesh(new T.ConeGeometry(.13, .5, 4), new T.MeshStandardMaterial({ color: 0xfff0a8, emissive: 0xff9a2e, emissiveIntensity: .9, metalness: .6, roughness: .2 }));
    blade.rotation.z = -PI / 2; blade.position.x = .68; g.add(blade);
    const core = new T.Mesh(new T.OctahedronGeometry(.14), new T.MeshBasicMaterial({ color: 0xffe07a }));
    core.position.set(-.52, 0, 0); g.add(core);
    const halo = new T.Mesh(new T.RingGeometry(.75, .95, 28), new T.MeshBasicMaterial({ color: 0xffd257, transparent: true, opacity: .72, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
    halo.rotation.x = -PI / 2; halo.position.y = .08;
    const root = new T.Group(); root.add(g); root.add(halo);
    root.position.set(x, y + 1.05, z); scene.add(root);
    const item = { root, g, halo, x, y, z, taken: false };
    this.drops.push(item);
    return item;
  },
  tick(t, dt) {
    this._t = t;
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      if (d.taken) { scene.remove(d.root); this.drops.splice(i, 1); continue; }
      d.g.rotation.y += dt * 2.4;
      d.g.position.y = Math.sin(t * 3.2) * .16;
      d.halo.scale.setScalar(1 + .08 * Math.sin(t * 4));
      if (Math.hypot(player.x - d.x, player.z - d.z) < 2.4 && Math.abs(player.y - d.y) < 3.2) {
        d.taken = true;
        Combat.bossWeapon = true;
        FE_selectWeapon(3);
        toast('🔥 拾取大boss掉落武器：双星裁决（按 3 切换）');
        feSfx('reload');
      }
    }
  },
  clearDrops() { for (const d of this.drops) scene.remove(d.root); this.drops.length = 0; }
};

/* ------------------------- 高难五星通缉与刷怪 ------------------------- */
const FE_HEAT = [0, 24, 68, 140, 250, 400];
const FE_HEAT_UNIT = 8;
const FE_ROLE_DEF = {
  '詹姆丝': { hp: 90, damage: 7, interval: 1.12, speed: 6.4, color: '#6b3fa0', score: 2, role: 'zhamsi', shotColor: 0xb478ff },
  '海花': { hp: 150, damage: 10, interval: 1.0, speed: 6.0, color: '#1c9fb5', score: 3, role: 'haihua', shotColor: 0x6ef0ff },
  '冰冰': { hp: 460, damage: 14, interval: .95, speed: 5.6, color: '#8fd8ff', score: 6, role: 'bingbing', boss: true, shotColor: 0x9ce6ff },
  '双双': { hp: 1050, damage: 20, interval: .82, speed: 6.1, color: '#d83b3b', score: 12, role: 'shuangshuang', boss: true, shotColor: 0xffa64a }
};
const FE_STAR_PLAN = {
  1: { target: 2, pool: [['詹姆丝', 1]] },
  2: { target: 3, pool: [['詹姆丝', 1]] },
  3: { target: 4, pool: [['海花', 3], ['詹姆丝', 1]] },
  4: { target: 3, pool: [['冰冰', 1], ['海花', 2]], unique: ['冰冰'] },
  5: { target: 2, pool: [['双双', 1], ['冰冰', 1]], unique: ['双双', '冰冰'] }
};
Combat.heat = 0;
Combat.bossWeapon = false;

FE_addWanted = function (n, reason) {
  if (Match.active || Combat.down) return;
  const old = Combat.wanted;
  Combat.heat = Math.min(FE_HEAT[5] + 120, Combat.heat + (n || 1) * FE_HEAT_UNIT);
  Combat.crimeAt = _F.time; Combat.evade = 0;
  let w = Combat.wanted;
  if (w < 5 && Combat.heat >= FE_HEAT[w + 1]) w++;
  Combat.wanted = w;
  if (w > old || w === 5) {
    toast('通缉等级 ' + '★'.repeat(w) + '☆'.repeat(5 - w) + ' · ' + reason);
    feSfx('siren');
    const box = $('wantedBox'); if (box) { box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash'); }
  }
  if (Combat.spawnT < _F.time) Combat.spawnT = _F.time + .35;
};
FE_pickRole = function () {
  const plan = FE_STAR_PLAN[Combat.wanted] || FE_STAR_PLAN[1];
  if (plan.unique) for (const u of plan.unique) if (!Combat.police.some(p => p.alive && p.role === u)) return u;
  let total = 0; for (const e of plan.pool) total += e[1];
  let r = Math.random() * total;
  for (const e of plan.pool) { r -= e[1]; if (r <= 0) return e[0]; }
  return plan.pool[0][0];
};
FE_spawnUnit = function (forceRole) {
  const wanted = Combat.wanted, idx = Combat.unitSeq++;
  const roleName = forceRole || FE_pickRole();
  const d0 = FE_ROLE_DEF[roleName] || FE_ROLE_DEF['詹姆丝'];
  const color = parseInt((d0.color || '#1c3250').replace('#', ''), 16) || 0x1c3250;
  let pick;
  if (d0.boss) {
    const a = Math.random() * 6.283, d = 16 + Math.random() * 8;
    pick = [player.x + Math.cos(a) * d, player.z + Math.sin(a) * d];
    if (hit(pick[0], pick[1], .6)) pick = FE_POLICE_SPAWNS[(Math.random() * FE_POLICE_SPAWNS.length) | 0];
  } else {
    let cands = FE_POLICE_SPAWNS.filter(p => { const d = feDist(p[0], p[1], player.x, player.z); return d > 26 && d < 108 && !hit(p[0], p[1], .55) && !ymInside(p[0], p[1]); });
    if (!cands.length) cands = FE_POLICE_SPAWNS.filter(p => !hit(p[0], p[1], .55));
    pick = cands.length ? cands[(Math.random() * cands.length) | 0] : FE_POLICE_SPAWNS.slice().sort((a, b) => feDist(b[0], b[1], player.x, player.z) - feDist(a[0], a[1], player.x, player.z))[0];
    if (Math.hypot(pick[0] - player.x, pick[1] - player.z) < 8) pick = [pick[0] + 14, pick[1] + 10];
  }
  const rig = d0.role ? FE_BossModels.makeRig(d0.role, roleName === '海花' || roleName === '冰冰') : student(true, color, false);
  const bm = new T.MeshBasicMaterial({ color: d0.boss ? (FE_ROLE_PAL[d0.role]?.aura || 0xff2f3f) : 0xff2f3f });
  const beacon = new T.Mesh(geo.ball, bm);
  beacon.scale.setScalar(d0.boss ? .24 : .18);
  beacon.position.set(0, 2.14, 0); rig.root.add(beacon);
  const y = floorLevel(pick[0], pick[1]);
  rig.root.position.set(pick[0], y, pick[1]);
  const u = {
    id: idx, role: roleName, kind: roleName, boss: !!d0.boss, phase2: false, name: roleName,
    rig, beacon, beaconMat: bm, x: pick[0], y, z: pick[1], yaw: 0,
    hp: d0.hp, maxHp: d0.hp, dmg: d0.damage, interval: d0.interval, speed: d0.speed,
    score: d0.score || 2, shotColor: d0.shotColor || 0xff7b5e, radius: d0.boss ? 1.05 : .52,
    alive: true, deadAt: 0, fireT: _F.time + feRand(.9, 1.6), summonT: _F.time + 6,
    phase: Math.random() * 6, lastNameToast: 0
  };
  Combat.police.push(u);
  toast((d0.boss ? '👑 ' : '🚨 ') + roleName + (d0.boss ? ' 现身！' : ' 正在赶来追捕你！'));
  feSfx('siren');
  return u;
};
FE_clearPolice = function () {
  for (const u of Combat.police) { scene.remove(u.rig.root); if (u.beaconMat) u.beaconMat.dispose(); }
  Combat.police.length = 0;
  FE_BossModels.clearDrops();
};
FE_damageUnit = function (u, dmg) {
  if (!u.alive) return;
  u.hp -= dmg;
  if (u.hp > 0) {
    feHitMarker(false); feSfx('hit');
    if (u.role === '冰冰' && !u.phase2 && u.hp <= u.maxHp * .5) FE_BossModels.setPhase2(u);
    return;
  }
  u.hp = 0; u.alive = false; u.deadAt = _F.time; u.beacon.visible = false;
  feHitMarker(true); feSfx('kill');
  if (u.role === '双双') {
    FE_BossModels.makeDropWeapon(u.x, u.y, u.z);
    toast('🏆 击倒大boss 双双！武器「双星裁决」已掉落，走近拾取');
    Combat.evade = 999;
  } else {
    FE_addWanted(u.score || 2, '击倒' + (u.name || u.kind));
  }
};
FE_syncPolice = function () {
  if (Match.active || Combat.down) { if (Combat.police.length) FE_clearPolice(); return; }
  if (Combat.wanted <= 0) { if (Combat.police.some(u => u.alive)) FE_clearPolice(); return; }
  const plan = FE_STAR_PLAN[Combat.wanted] || FE_STAR_PLAN[1];
  let active = 0; for (const u of Combat.police) if (u.alive) active++;
  if (active < plan.target && Combat.spawnT < _F.time) Combat.spawnT = _F.time + .3;
};
function FE_updateBossBar() {
  let bar = $('bossBar');
  const boss = Combat.police.find(u => u.alive && u.boss);
  if (!bar) {
    const host = $('statusBar'); if (!host) return;
    bar = document.createElement('div'); bar.id = 'bossBar';
    bar.innerHTML = '<span id="bossName"></span><i id="bossTrack"><b id="bossFill"></b></i>';
    host.appendChild(bar);
  }
  if (!boss) { bar.hidden = true; return; }
  bar.hidden = false;
  const nm = $('bossName'), fl = $('bossFill');
  if (nm) nm.textContent = boss.role + (boss.phase2 ? ' · 二阶段' : '');
  if (fl) fl.style.transform = 'scaleX(' + feClamp(boss.hp / boss.maxHp, 0, 1) + ')';
}
FE_updatePolice = function (t, dt) {
  FE_BossModels.tick(t, dt);
  if (Match.active) { if (Combat.police.length) FE_clearPolice(); FE_updateBossBar(); return; }
  if (Combat.down) { FE_updateBossBar(); return; }
  if (Combat.hp < Combat.maxHp && t - Combat.lastHit > 6) Combat.hp = Math.min(Combat.maxHp, Combat.hp + dt * 6);
  if (Combat.wanted > 0) {
    let seen = false;
    for (const u of Combat.police) {
      if (!u.alive) continue;
      if (feDist(u.x, u.z, player.x, player.z) < (u.boss ? 62 : 48) && !FE_losBlocked(u.x, u.z, player.x, player.z)) { seen = true; break; }
    }
    const bigBossAlive = Combat.police.some(u => u.alive && u.role === '双双');
    if (seen && Combat.evade < 900) Combat.evade = 0;
    else {
      Combat.evade += dt;
      Combat.heat = Math.max(FE_HEAT[Math.max(0, Combat.wanted - 1)], Combat.heat - dt * 2.2);
      const need = 10 + Combat.wanted * 1.6;
      if (!(Combat.wanted === 5 && bigBossAlive) && Combat.evade > need) {
        Combat.wanted--; Combat.evade = 0; feSfx('wantedDown');
        if (Combat.wanted > 0) {
          Combat.heat = Math.min(Combat.heat, FE_HEAT[Combat.wanted] - 1);
          toast('通缉等级下降 ' + '★'.repeat(Combat.wanted) + '☆'.repeat(5 - Combat.wanted));
          const active = Combat.police.filter(u => u.alive), plan = FE_STAR_PLAN[Combat.wanted] || FE_STAR_PLAN[1];
          if (active.length > plan.target) {
            const u = active.find(x => !x.boss) || active[0];
            scene.remove(u.rig.root); if (u.beaconMat) u.beaconMat.dispose();
            Combat.police.splice(Combat.police.indexOf(u), 1);
          }
        } else { toast('已摆脱追捕，通缉解除'); Combat.heat = 0; FE_clearPolice(); }
      }
    }
    const plan = FE_STAR_PLAN[Combat.wanted] || FE_STAR_PLAN[1];
    let active = 0; for (const u of Combat.police) if (u.alive) active++;
    if (active < plan.target && t >= Combat.spawnT) {
      const role = FE_pickRole();
      const already = plan.unique && plan.unique.includes(role) && Combat.police.some(u => u.alive && u.role === role);
      if (!already) { FE_spawnUnit(); Combat.spawnT = t + feRand(.8, 1.5); }
    }
  }
  for (let i = Combat.police.length - 1; i >= 0; i--) {
    const u = Combat.police[i];
    if (!u.alive) {
      const dd = t - u.deadAt, fall = feClamp(dd * 4, 0, 1);
      u.rig.root.rotation.z = -1.48 * fall; u.rig.root.position.y = u.y + .14 * fall;
      if (dd > 8) { scene.remove(u.rig.root); if (u.beaconMat) u.beaconMat.dispose(); Combat.police.splice(i, 1); }
      continue;
    }
    const dx = player.x - u.x, dz = player.z - u.z, dist = Math.hypot(dx, dz);
    let moving = false;
    if (Combat.wanted > 0 && dist > (u.boss ? 2.1 : 1.55)) {
      const sp = u.speed * (Combat.wanted >= 4 ? 1.06 : 1), base = Math.atan2(dx, dz);
      for (const off of [0, .55, -.55, 1.05, -1.05, 1.65, -1.65]) {
        const a = base + off, nx = u.x + Math.sin(a) * sp * dt, nz = u.z + Math.cos(a) * sp * dt;
        if (!hit(nx, nz, u.boss ? .62 : .34)) { u.x = nx; u.z = nz; moving = true; break; }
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
    u.beaconMat.color.setHex(u.phase2 ? 0x6ce8ff : (flash ? 0xff2f3f : (u.boss ? 0xffb84a : 0x2f6bff)));
    u.beacon.scale.setScalar((u.boss ? .24 : .18) + .03 * Math.sin(t * 14 + u.id));
    if (u.rig._bossRing) u.rig._bossRing.rotation.z += dt * 1.2;
    if (u.role === '双双' && t >= u.summonT && Combat.police.filter(p => p.alive).length < 6) {
      u.summonT = t + 7; FE_spawnUnit('詹姆丝'); toast('🔥 双双召唤了詹姆丝！');
    }
    if (!Combat.down && Combat.wanted > 0 && dist < (u.boss ? 40 : 30) && !ymInside(player.x, player.z) && !FE_losBlocked(u.x, u.z, player.x, player.z)) {
      u.fireT -= dt;
      if (u.fireT <= 0) {
        u.fireT = u.interval * feRand(.82, 1.18);
        const from = new T.Vector3(u.x, u.y + (u.boss ? 1.85 : 1.36), u.z);
        const to = new T.Vector3(player.x, player.y + 1.1, player.z);
        const shots = u.role === '双双' ? 3 : (u.phase2 ? 2 : 1);
        const chance = feClamp(.78 - dist * .014 - (sprinting ? .12 : 0), .24, .86);
        for (let s = 0; s < shots; s++) {
          const willHit = Math.random() < chance, dst = to.clone();
          if (!willHit || s > 0) { dst.x += feRand(-1.8, 1.8); dst.z += feRand(-1.8, 1.8); dst.y += feRand(-.2, .8); }
          feFxTracer(from, dst, u.shotColor, .11); feFxMuzzle(from, u.boss ? 1.05 : .7);
          if (willHit && s === 0) FE_damagePlayer(u.dmg, 'police');
        }
        feSfx('rifle');
      }
    }
  }
  FE_updateBossBar();
};

/* ------------------------- 大boss掉落武器（3 号位） ------------------------- */
WEAPON_DEF[3] = { name: '双星裁决', dmg: 42, rate: .09, mag: Infinity, reload: 0, spread: .004 };
const _FE_baseSelectWeapon = FE_selectWeapon;
FE_selectWeapon = function (n, silent) {
  if (n === 3 && !Combat.bossWeapon) return;
  if (n === 3 && !Match.active) {
    if (Combat.armed === 3) return;
    Combat.armed = 3; Combat.reloadT = 0; Combat.fireCd = Math.max(Combat.fireCd, .18);
    toast('已装备「双星裁决」· 大boss遗留武器（按 F 开火）');
    feSfx('reload'); FE_refreshWeaponUI(); return;
  }
  return _FE_baseSelectWeapon(n, silent);
};
const _FE_baseCycleWeapon = FE_cycleWeapon;
FE_cycleWeapon = function () {
  if (!Match.active && Combat.bossWeapon && Combat.armed === 2) { FE_selectWeapon(3); return; }
  if (!Match.active && Combat.bossWeapon && Combat.armed === 3) { FE_selectWeapon(0); return; }
  return _FE_baseCycleWeapon();
};
const _FE_baseRefreshWeaponUI = FE_refreshWeaponUI;
FE_refreshWeaponUI = function () {
  _FE_baseRefreshWeaponUI();
  if (Combat.armed === 3) {
    const bar = $('weaponBar'); if (bar) bar.hidden = false;
    const ch = $('crosshair'); if (ch) ch.hidden = false;
    feSetText($('weaponName'), '双星裁决');
    feSetText($('weaponAmmo'), '∞ · 大boss遗留武器');
  }
};
const _FE_baseTryFire = FE_tryFire;
FE_tryFire = function () {
  if (Combat.armed !== 3) return _FE_baseTryFire();
  const dmg0 = WEAPON_DEF[1].dmg, rate0 = WEAPON_DEF[1].rate, ammo0 = Combat.ammo[1], armed0 = Combat.armed;
  WEAPON_DEF[1].dmg = WEAPON_DEF[3].dmg; WEAPON_DEF[1].rate = WEAPON_DEF[3].rate;
  WEAPON_DEF[1].spread = WEAPON_DEF[3].spread; Combat.ammo[1] = 999; Combat.armed = 1;
  try { _FE_baseTryFire(); } finally {
    WEAPON_DEF[1].dmg = dmg0; WEAPON_DEF[1].rate = rate0; WEAPON_DEF[1].spread = .009;
    Combat.ammo[1] = ammo0; Combat.armed = armed0;
  }
};
const _FE_basePlayerDown = FE_playerDown;
FE_playerDown = function () {
  if (Combat.down) return;
  _FE_basePlayerDown();
  Combat.heat = 0; FE_BossModels.clearDrops();
};

/* ------------------------- 指定区域跳舞 ------------------------- */
const FE_Dance = {
  active: false, zone: '', t: 0, beat: -1, hintAt: -99, fx: null, ring: null, ring2: null, notes: [],
  zoneAt(x, z) {
    if (typeof sportsCourts !== 'undefined') for (const c of sportsCourts) {
      const [u, v] = toLocal(c, x, z);
      if (Math.abs(u) < 9.8 && Math.abs(v) < 16.8) return '篮球场';
    }
    if (Math.abs(x + 67.4) < 24 && z > -258 && z < -238) return '体育馆';
    if (typeof fieldPlans !== 'undefined') for (const f of fieldPlans) {
      const [u, v] = toLocal(f, x, z);
      if (Math.abs(u) < 46 && Math.abs(v) < 88) return f.name;
    }
    return '';
  },
  ensureFx() {
    if (this.fx) return;
    const fx = new T.Group();
    const ring = new T.Mesh(new T.RingGeometry(.82, 1.05, 36), new T.MeshBasicMaterial({ color: 0xffd15c, transparent: true, opacity: .72, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
    ring.rotation.x = -PI / 2; ring.position.y = .08; fx.add(ring);
    const ring2 = new T.Mesh(new T.RingGeometry(1.18, 1.28, 36), new T.MeshBasicMaterial({ color: 0x72e6ff, transparent: true, opacity: .55, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
    ring2.rotation.x = -PI / 2; ring2.position.y = .05; fx.add(ring2);
    const noteGeo = new T.OctahedronGeometry(.12), notes = [];
    for (let i = 0; i < 8; i++) {
      const m = new T.Mesh(noteGeo, new T.MeshBasicMaterial({ color: [0xffd15c, 0x72e6ff, 0xff7ab8, 0x8dff9e][i % 4], transparent: true, opacity: .85, depthWrite: false, blending: T.AdditiveBlending }));
      fx.add(m); notes.push(m);
    }
    fx.visible = false; scene.add(fx);
    this.fx = fx; this.ring = ring; this.ring2 = ring2; this.notes = notes;
  },
  toggle() {
    if (this.active) { this.stop('已结束跳舞'); return; }
    const z = this.zoneAt(player.x, player.z);
    if (!z) { toast('💃 请到篮球场、体育馆前广场或操场再跳舞'); return; }
    if (driving) { toast('先下车再跳舞吧'); return; }
    this.active = true; this.zone = z; this.t = 0; this.beat = -1;
    this.ensureFx(); this.fx.visible = true;
    toast('💃 在' + z + '开跳！按 B 或点「跳舞」结束');
    this.refreshBtn();
  },
  stop(msg) {
    if (!this.active) return;
    this.active = false; this.zone = '';
    if (this.fx) this.fx.visible = false;
    if (msg) toast(msg);
    this.refreshBtn();
  },
  refreshBtn() {
    const btn = $('danceBtn'), txt = $('danceTxt');
    if (!btn) return;
    btn.classList.toggle('ready', !!this.zoneAt(player.x, player.z));
    btn.classList.toggle('on', this.active);
    if (txt) txt.textContent = this.active ? '停舞' : '跳舞';
  },
  pose(rig, t) {
    const b = t * 6.4, c2 = Math.cos(b * 2);
    rig.body.position.y = .817 + .105 * Math.abs(Math.sin(b));
    rig.body.rotation.x = -.05 + .05 * Math.cos(b * 2);
    rig.body.rotation.y = .34 * Math.sin(b * .5);
    rig.body.rotation.z = .11 * Math.sin(b);
    rig.head.rotation.x = -.07 + .11 * Math.sin(b * 2);
    rig.head.rotation.y = .24 * Math.sin(b * .5);
    if (rig.pony) rig.pony.rotation.x = -.13 + .22 * Math.sin(b);
    for (const { hip, knee, s } of rig.legs) {
      const ph = b + (s > 0 ? 0 : PI);
      hip.rotation.x = .28 * Math.sin(ph); hip.rotation.z = .04 * s;
      knee.rotation.x = -.22 - .34 * Math.max(0, Math.sin(ph));
    }
    for (const { arm, elbow, s } of rig.arms) {
      arm.rotation.x = -2.05 + .46 * Math.sin(b * 2 + (s > 0 ? 0 : PI));
      arm.rotation.z = s * (1.05 + .32 * c2);
      elbow.rotation.x = .42 + .48 * Math.sin(b * 2 + s);
    }
  },
  tick(t, dt) {
    const z = this.zoneAt(player.x, player.z);
    if (this.active) {
      if (!z || driving || airborne || Match.active) this.stop();
      else this.zone = z;
    }
    if (z && !this.active && t - this.hintAt > 22 && !modal) {
      this.hintAt = t; toast('💃 已进入' + z + '，按 B 或点「跳舞」开跳');
    }
    this.refreshBtn();
    if (!this.active) return;
    this.t += dt;
    const b = this.t * 6.4, beat = Math.floor(this.t * 1.02);
    if (beat !== this.beat) {
      this.beat = beat;
      if (typeof soundOn !== 'undefined' && soundOn && typeof chirp === 'function') {
        chirp(beat % 4 === 0 ? 108 : 92, .16, .055, 'sine', 46);
        if (beat % 2 === 1) chirp(620, .06, .022, 'triangle', 360);
      }
    }
    this.ensureFx();
    this.fx.position.set(player.x, player.y, player.z);
    this.ring.scale.setScalar(1 + .14 * Math.sin(b));
    this.ring2.scale.setScalar(1 + .2 * Math.sin(b + 1.2));
    this.ring.rotation.z += dt * 1.6; this.ring2.rotation.z -= dt * 1.1;
    for (let i = 0; i < this.notes.length; i++) {
      const a = b * .35 + i * TAU / this.notes.length, m = this.notes[i];
      m.position.set(Math.cos(a) * 1.28, .35 + 1.05 * Math.abs(Math.sin(b + i * .8)), Math.sin(a) * 1.28);
      m.rotation.y += dt * 3;
      m.scale.setScalar(.75 + .35 * Math.sin(b * 2 + i));
    }
  }
};

/* ------------------------- 接入主循环与按键 ------------------------- */
const _FE_basePose = pose;
pose = function (a, t, phase, amount, run, jumping, seat) {
  if (FE_Dance.active && a === hero) return FE_Dance.pose(a, t);
  return _FE_basePose(a, t, phase, amount, run, jumping, seat);
};
const _FE_baseGameUpdate = Game.update;
Game.update = function (t, dt) {
  FE_Dance.tick(t, dt);
  return _FE_baseGameUpdate(t, dt);
};
const _FE_baseFreeKey = Game.freeKey;
Game.freeKey = function (e) {
  if (e.code === 'Digit3' && Combat.bossWeapon && !Match.active) { FE_selectWeapon(3); return true; }
  if (e.code === 'KeyB' && !Match.active) { FE_Dance.toggle(); return true; }
  return _FE_baseFreeKey.call(this, e);
};
(function FE_initBossHud() {
  let btn = $('danceBtn');
  if (!btn) {
    const host = $('touchActions');
    if (host) {
      btn = document.createElement('button'); btn.id = 'danceBtn'; btn.title = '跳舞 (B)';
      btn.innerHTML = '<span id="danceTxt">跳舞</span>';
      host.appendChild(btn);
      btn.onpointerdown = e => { e.preventDefault(); FE_Dance.toggle(); };
    }
  }
})();
