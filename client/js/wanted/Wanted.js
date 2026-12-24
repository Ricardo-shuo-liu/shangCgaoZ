/* =====================================================================
 * GTA 式五星通缉 + 玩家生命：积分制升星（高星显著更难）+ 分星级专属怪物
 *  1~2★ 詹姆丝 | 3★ 海花 | 4★ 小boss 冰冰（二阶段光头强化）| 5★ 大boss 双双
 *  击杀双双掉落「双星裁决」武器。旧保安/校警/特勤人物素材已彻底移除。
 * ===================================================================== */
'use strict';
const Wanted = {
  level: 0, heat: 0, crimeAt: -99, evade: 0, police: [], spawnT: 0, unitSeq: 0,
  hp: 100, maxHp: 100, lastHit: -99, lastHurtT: -99,
  down: false, downAt: 0, downUntil: 0, unitMats: {}
};
/* 升星所需通缉积分：1★24 / 2★68 / 3★140 / 4★250 / 5★400，明显高于旧版 */
const FE_HEAT = [0, 24, 68, 140, 250, 400];
const FE_HEAT_UNIT = 8;
const FE_POLICE_SPAWNS = [[-22, 34], [22, 34], [0, 118], [0, 224], [-34, 62], [30, 62], [-80, -32], [70, -14], [0, -152], [48, 96], [-58, 112], [4, -226]];

const FE_ROLE_DEF = {
  '詹姆丝': { hp: 90, damage: 10, interval: 1.02, speed: 6.4, color: '#6b3fa0', score: 2, aura: 0x9b5cff, role: 'zhamsi' },
  '海花': { hp: 150, damage: 14, interval: .94, speed: 6.0, color: '#1c9fb5', score: 3, aura: 0x2fd9e8, role: 'haihua', shotColor: 0x6ef0ff },
  '冰冰': { hp: 460, damage: 19, interval: .9, speed: 5.6, color: '#8fd8ff', score: 6, aura: 0x7fd6ff, role: 'bingbing', boss: true, shotColor: 0x9ce6ff },
  '双双': { hp: 1050, damage: 27, interval: .78, speed: 6.1, color: '#d83b3b', score: 12, aura: 0xff7a3c, role: 'shuangshuang', boss: true, shotColor: 0xffa64a }
};

/* 每星级的单位配额与刷新权重；高星以 boss 为核心 */
const FE_STAR_PLAN = {
  1: { target: 2, pool: [['詹姆丝', 1]] },
  2: { target: 3, pool: [['詹姆丝', 1]] },
  3: { target: 4, pool: [['海花', 3], ['詹姆丝', 1]] },
  4: { target: 3, pool: [['冰冰', 1], ['海花', 2]], unique: ['冰冰'] },
  5: { target: 2, pool: [['双双', 1], ['冰冰', 1]], unique: ['双双', '冰冰'] }
};

Wanted.add = function (n, reason) {
  if (Battle.active || this.down) return;
  const old = this.level;
  this.heat = Math.min(FE_HEAT[5] + 120, this.heat + (n || 1) * FE_HEAT_UNIT);
  this.crimeAt = Game.time; this.evade = 0;
  // 按累计积分升星，一次调用最多升一星，防止连锁瞬升
  let w = this.level;
  if (w < 5 && this.heat >= FE_HEAT[w + 1]) w++;
  this.level = w;
  if (w > old || w === 5) {
    toast('通缉等级 ' + '★'.repeat(w) + '☆'.repeat(5 - w) + ' · ' + reason);
    feSfx('siren');
    const box = $('wantedBox'); if (box) { box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash'); }
  }
  if (w === 5 && w > old) this.spawnT = Math.min(this.spawnT, Game.time + .35);
  else if (this.spawnT < Game.time) this.spawnT = Game.time + .35;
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
Wanted.pickRole = function () {
  const plan = FE_STAR_PLAN[this.level] || FE_STAR_PLAN[1];
  if (plan.unique) {
    for (const u of plan.unique) {
      if (!this.police.some(p => p.alive && p.role === u)) return u;
    }
  }
  let total = 0; for (const e of plan.pool) total += e[1];
  let r = Math.random() * total;
  for (const e of plan.pool) { r -= e[1]; if (r <= 0) return e[0]; }
  return plan.pool[0][0];
};
Wanted.spawnUnit = function (forceRole) {
  const wanted = this.level, idx = this.unitSeq++;
  const roleName = forceRole || this.pickRole();
  const d0 = FE_ROLE_DEF[roleName] || FE_ROLE_DEF['詹姆丝'];
  const hp = d0.hp, dmg = d0.damage;
  const interval = d0.interval, speed = d0.speed;
  const color = parseInt((d0.color || '#6b3fa0').replace('#', ''), 16) || 0x6b3fa0;
  const name = roleName;

  // 优先选「离玩家 26~58m、视线通畅」的刷新点，避免刷在建筑背后卡住打不到人
  let pick;
  const clearLoS = (x, z) => !hit(x, z, .55) && !ymInside(x, z) && !this.losBlocked(x, z, player.x, player.z);
  if (d0.boss) {
    let best = null;
    for (let k = 0; k < 24; k++) {
      const a = Math.random() * 6.283, d = 16 + Math.random() * 10;
      const p = [player.x + Math.cos(a) * d, player.z + Math.sin(a) * d];
      if (clearLoS(p[0], p[1])) { best = p; break; }
    }
    pick = best || FE_POLICE_SPAWNS[(Math.random() * FE_POLICE_SPAWNS.length) | 0];
  } else {
    let cands = FE_POLICE_SPAWNS.filter(p => { const d = feDist(p[0], p[1], player.x, player.z); return d > 26 && d < 58 && clearLoS(p[0], p[1]); });
    if (!cands.length) cands = FE_POLICE_SPAWNS.filter(p => { const d = feDist(p[0], p[1], player.x, player.z); return d > 26 && d < 108 && !hit(p[0], p[1], .55) && !ymInside(p[0], p[1]); });
    if (!cands.length) cands = FE_POLICE_SPAWNS.filter(p => !hit(p[0], p[1], .55));
    pick = cands.length ? cands[(Math.random() * cands.length) | 0] : FE_POLICE_SPAWNS.slice().sort((a, b) => feDist(b[0], b[1], player.x, player.z) - feDist(a[0], a[1], player.x, player.z))[0];
    if (Math.hypot(pick[0] - player.x, pick[1] - player.z) < 8) pick = [pick[0] + 14, pick[1] + 10];
  }
  const bm = new T.MeshBasicMaterial({ color: d0.boss ? (d0.aura || 0xff2f3f) : 0xff2f3f });
  const rig = (typeof BossModels !== 'undefined' && d0.role)
    ? BossModels.makeRig(d0.role, roleName === '海花' || roleName === '冰冰')
    : student(true, color, false);
  if (d0.role && typeof BossModels !== 'undefined' && BossModels.loadGlb) BossModels.loadGlb(d0.role);
  const beacon = new T.Mesh(geo.ball, bm);
  beacon.scale.setScalar(d0.boss ? .24 : .18);
  beacon.position.set(0, (rig._modelHeight || 1.72) + .42, 0);
  rig.root.add(beacon);
  const y = floorLevel(pick[0], pick[1]);
  rig.root.position.set(pick[0], y, pick[1]);
  const u = {
    id: idx, role: roleName, kind: d0.role || roleName, boss: !!d0.boss, phase2: false,
    name, rig, beacon, beaconMat: bm, x: pick[0], y, z: pick[1], yaw: 0,
    hp, maxHp: hp, dmg, interval, speed, score: d0.score || 2, shotColor: d0.shotColor || 0xff7b5e,
    alive: true, deadAt: 0, fireT: Game.time + feRand(.9, 1.6), summonT: Game.time + 6,
    phase: Math.random() * 6, radius: d0.boss ? 1.05 : .52
  };
  this.police.push(u);
  toast((d0.boss ? '👑 ' : '🚨 ') + name + (d0.boss ? ' 现身！' : ' 正在赶来追捕你！'));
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
  if (u.hp > 0) {
    feHitMarker(false); feSfx('hit');
    if (u.role === '冰冰' && !u.phase2 && u.hp <= u.maxHp * .5 && typeof BossModels !== 'undefined') {
      BossModels.setPhase2(u);
    }
    return;
  }
  u.hp = 0; u.alive = false; u.deadAt = Game.time; u.beacon.visible = false;
  feHitMarker(true); feSfx('kill');
  if (u.role === '双双') {
    if (typeof BossModels !== 'undefined') BossModels.makeDropWeapon(u.x, u.y, u.z);
    toast('🏆 击倒大boss 双双！武器「双星裁决」已掉落，走近拾取');
    this.evade = 999;   // 击杀大boss 后强制开始降星
  } else {
    this.add(u.score || 2, '击倒' + (u.name || u.kind));
  }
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
  Combat.armed = 0; this.level = 0; this.heat = 0; this.evade = 0; this.clearPolice(); Combat.clearRockets();
  if (typeof BossModels !== 'undefined') BossModels.clearDrops();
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

/* 当前 boss 血条（挂到 statusBar 下，不影响原有结构） */
/* 联机范围内共享实体清单：本地怪物 / 掉落武器 / 跳舞状态上报给服务端 */
Wanted.collectEntities = function () {
  const list = [];
  if (typeof BossModels !== 'undefined' && BossModels.drops) {
    for (let i = 0; i < BossModels.drops.length; i++) {
      const d = BossModels.drops[i];
      if (d.taken) continue;
      list.push({ id: 900000 + i, r: 'drop', x: feRnd(d.x), y: feRnd(d.y), z: feRnd(d.z), yaw: 0, hp: 0, mh: 0, f: 0 });
    }
  }
  if (typeof Dance !== 'undefined' && Dance.active) {
    list.push({ id: 910000, r: 'dance', x: feRnd(player.x), y: feRnd(player.y), z: feRnd(player.z), yaw: feRnd(yaw), hp: 0, mh: 0, f: 4 });
  }
  for (const u of this.police) {
    if (!u.alive) continue;
    list.push({
      id: u.id, r: u.kind, x: feRnd(u.x), y: feRnd(u.y), z: feRnd(u.z), yaw: feRnd(u.yaw),
      hp: Math.max(0, Math.ceil(u.hp)), mh: u.maxHp,
      f: (u.phase2 ? 1 : 0) | (u.boss ? 2 : 0)
    });
  }
  return list;
};

/* 其他客户端打中我拥有的怪物时，由服务端转发到此 */
Wanted.damageByUid = function (eid, dmg) {
  const u = this.police.find(p => p.alive && p.id === eid);
  if (u) this.damageUnit(u, dmg);
};

Wanted.updateBossBar = function () {
  let bar = $('bossBar');
  const boss = this.police.find(u => u.alive && u.boss);
  if (!bar) {
    const host = $('statusBar');
    if (!host) return;
    bar = document.createElement('div');
    bar.id = 'bossBar';
    bar.innerHTML = '<span id="bossName"></span><i id="bossTrack"><b id="bossFill"></b></i>';
    host.appendChild(bar);
  }
  if (!boss) { bar.hidden = true; return; }
  bar.hidden = false;
  const nm = $('bossName'), fl = $('bossFill');
  if (nm) nm.textContent = boss.name + (boss.phase2 ? ' · 二阶段' : '');
  if (fl) fl.style.transform = 'scaleX(' + feClamp(boss.hp / boss.maxHp, 0, 1) + ')';
};

Wanted.tick = function (t, dt) {
  if (typeof BossModels !== 'undefined') BossModels.tick(t, dt);
  if (Battle.active) { if (this.police.length) this.clearPolice(); this.updateBossBar(); return; }
  this.updateDown(t);
  if (this.down) { this.updateBossBar(); return; }
  // 生命恢复
  if (this.hp < this.maxHp && t - this.lastHit > 6) this.hp = Math.min(this.maxHp, this.hp + dt * 6);
  // 追捕与降星：5 星时双双存活期间无法通过躲视线降级
  if (this.level > 0) {
    let seen = false;
    for (const u of this.police) {
      if (!u.alive) continue;
      if (feDist(u.x, u.z, player.x, player.z) < (u.boss ? 62 : 48) && !this.losBlocked(u.x, u.z, player.x, player.z)) { seen = true; break; }
    }
    const bigBossAlive = this.police.some(u => u.alive && u.role === '双双');
    // 击倒双双后给一次免重置窗口，确保确实开始降星（不会被残留冰冰视线卡住）
    if (seen && this.evade < 900) this.evade = 0;
    else {
      this.evade += dt;
      this.heat = Math.max(FE_HEAT[Math.max(0, this.level - 1)], this.heat - dt * 2.2);
      const need = 10 + this.level * 1.6;
      const canDrop = !(this.level === 5 && bigBossAlive);
      if (canDrop && this.evade > need) {
        this.level--; this.evade = 0; feSfx('wantedDown');
        if (this.level > 0) {
          this.heat = Math.min(this.heat, FE_HEAT[this.level] - 1);
          toast('通缉等级下降 ' + '★'.repeat(this.level) + '☆'.repeat(5 - this.level));
          const active = this.police.filter(u => u.alive), target = (FE_STAR_PLAN[this.level] || FE_STAR_PLAN[1]).target;
          if (active.length > target) {
            const u = active.find(x => !x.boss) || active[0];
            scene.remove(u.rig.root); if (u.beaconMat) u.beaconMat.dispose();
            this.police.splice(this.police.indexOf(u), 1);
          }
        } else { toast('已摆脱追捕，通缉解除'); this.heat = 0; this.clearPolice(); }
      }
    }
    const plan = FE_STAR_PLAN[this.level] || FE_STAR_PLAN[1];
    let active = 0; for (const u of this.police) if (u.alive) active++;
    // 5★ 大boss 双双必须登场：升星时 4★ 存量单位可能占满 target，导致旧逻辑永远不刷双双
    const shuangAlive = this.police.some(u => u.alive && u.role === '双双');
    if (this.level === 5 && !shuangAlive && t >= this.spawnT) {
      this.spawnUnit('双双');
      this.spawnT = t + 1.2;
    } else if (active < plan.target && t >= this.spawnT) {
      const role = this.pickRole();
      const already = plan.unique && plan.unique.includes(role) && this.police.some(u => u.alive && u.role === role);
      if (!already) { this.spawnUnit(); this.spawnT = t + feRand(.8, 1.5); }
    }
  }
  // 遍历期间 this.damage() 可能触发 playerDown() -> clearPolice()，
  // 这里固定数组引用并在玩家倒地后立即中断，避免访问已清空的索引
  const police = this.police;
  for (let i = police.length - 1; i >= 0; i--) {
    const u = police[i];
    if (!u) continue;
    if (!u.alive) {
      const dd = t - u.deadAt, fall = feClamp(dd * 4, 0, 1);
      u.rig.root.rotation.z = -1.48 * fall; u.rig.root.position.y = u.y + .14 * fall;
      if (dd > 8) { scene.remove(u.rig.root); if (u.beaconMat) u.beaconMat.dispose(); this.police.splice(i, 1); }
      continue;
    }
    const dx = player.x - u.x, dz = player.z - u.z, dist = Math.hypot(dx, dz);
    let moving = false;
    if (this.level > 0 && dist > (u.boss ? 2.1 : 1.55)) {
      const sp = u.speed * (this.level >= 4 ? 1.06 : 1), base = Math.atan2(dx, dz);
      for (const off of [0, .55, -.55, 1.05, -1.05, 1.65, -1.65, 2.3, -2.3]) {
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
    if (!u.rig._weaponProp && typeof WeaponModels !== 'undefined' && WeaponModels.attachRemote) {
      u.rig._weaponProp = WeaponModels.attachRemote(u.rig, 1);
    }
    if (u.rig._weaponProp && typeof WeaponModels !== 'undefined') WeaponModels.poseHoldArms(u.rig, 1);
    u.rig.shadow.visible = true;
    const flash = (Math.floor(t * 7 + u.id * .7) % 2) === 0;
    u.beaconMat.color.setHex(u.phase2 ? 0x6ce8ff : (flash ? 0xff2f3f : (u.boss ? 0xffb84a : 0x2f6bff)));
    u.beacon.scale.setScalar((u.boss ? .24 : .18) + .03 * Math.sin(t * 14 + u.id));
    if (u.rig._bossRing) u.rig._bossRing.rotation.z += dt * 1.2;
    // 双双定期召唤詹姆丝
    if (u.role === '双双' && t >= u.summonT && this.police.filter(p => p.alive).length < 6) {
      u.summonT = t + 7;
      this.spawnUnit('詹姆丝');
      toast('🔥 双双召唤了詹姆丝！');
    }
    if (!this.down && this.level > 0 && dist < (u.boss ? 52 : 38) && !this.losBlocked(u.x, u.z, player.x, player.z)) {
      u.fireT -= dt;
      if (u.fireT <= 0) {
        u.fireT = u.interval * feRand(.82, 1.18);
        const from = new T.Vector3(u.x, u.y + (u.boss ? 1.85 : 1.36), u.z);
        const to = new T.Vector3(player.x, player.y + 1.1, player.z);
        const shots = u.role === '双双' ? 3 : (u.phase2 ? 2 : 1);
        const chance = feClamp(.84 - dist * .011 - (sprinting ? .10 : 0), .34, .9);
        for (let s = 0; s < shots; s++) {
          const willHit = Math.random() < chance;
          const dst = to.clone();
          if (!willHit || s > 0) { dst.x += feRand(-1.8, 1.8); dst.z += feRand(-1.8, 1.8); dst.y += feRand(-.2, .8); }
          feFxTracer(from, dst, u.shotColor, .11);
          feFxMuzzle(from, u.boss ? 1.05 : .7);
          if (willHit && s === 0) this.damage(u.dmg, 'police');
          if (this.down || police !== this.police) break;
        }
        feSfx('rifle');
      }
    }
    if (this.down || police !== this.police) break;
  }
  this.updateBossBar();
};
