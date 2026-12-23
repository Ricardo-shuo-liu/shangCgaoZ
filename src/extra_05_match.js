/* =====================================================================
 *  扩展层 05：专属竞技场与 1v1 / 3v3 / 5v5 匹配对战
 * ===================================================================== */
const ARENA = { x: 620, y: 90, z: 620, half: 26 };
const ARENA_COVER = [
  { x: 0, z: 0, w: 4.2, d: 4.2, h: 3.2, c: 0x3a4658 },
  { x: 0, z: -7, w: 6.5, d: 1.0, h: 2.6, c: 0x52627a }, { x: 0, z: 7, w: 6.5, d: 1.0, h: 2.6, c: 0x52627a },
  { x: -8, z: -4, w: 1.0, d: 5.0, h: 2.6, c: 0x4a5a70 }, { x: 8, z: 4, w: 1.0, d: 5.0, h: 2.6, c: 0x4a5a70 },
  { x: -8, z: 4, w: 1.0, d: 5.0, h: 2.6, c: 0x4a5a70 }, { x: 8, z: -4, w: 1.0, d: 5.0, h: 2.6, c: 0x4a5a70 },
  { x: -15, z: -9, w: 2.2, d: 2.2, h: 3.0, c: 0x5f6f86 }, { x: 15, z: 9, w: 2.2, d: 2.2, h: 3.0, c: 0x5f6f86 },
  { x: -15, z: 9, w: 2.2, d: 2.2, h: 3.0, c: 0x5f6f86 }, { x: 15, z: -9, w: 2.2, d: 2.2, h: 3.0, c: 0x5f6f86 },
  { x: -17, z: 0, w: 3.6, d: 1.0, h: 2.4, c: 0x46566c }, { x: 17, z: 0, w: 3.6, d: 1.0, h: 2.4, c: 0x46566c },
  { x: -4.5, z: -15, w: 3, d: 1, h: 2.2, c: 0x506078 }, { x: 4.5, z: 15, w: 3, d: 1, h: 2.2, c: 0x506078 },
  { x: 4.5, z: -15, w: 3, d: 1, h: 2.2, c: 0x506078 }, { x: -4.5, z: 15, w: 3, d: 1, h: 2.2, c: 0x506078 },
  { x: -20, z: -16, w: 2, d: 2, h: 2.6, c: 0x5a6a82 }, { x: 20, z: 16, w: 2, d: 2, h: 2.6, c: 0x5a6a82 },
  { x: -20, z: 16, w: 2, d: 2, h: 2.6, c: 0x5a6a82 }, { x: 20, z: -16, w: 2, d: 2, h: 2.6, c: 0x5a6a82 }
];
const arenaGroup = new T.Group(); arenaGroup.visible = false; scene.add(arenaGroup);
let teamRing = null;
const Match = {
  active: false, mid: 0, mode: 0, team: 0, slot: 0, target: 8, durationMs: 240000, state: '',
  countdownEnd: 0, startT: 0, scores: [0, 0], leftMs: 0, lastStatAt: 0,
  myHp: 100, myAlive: true, respawnAt: 0, invulnUntil: 0, backup: null,
  names: new Map(), infos: new Map(), result: null, lastX: 0, lastZ: 0, moveAmt: 0, moveRun: 0, kills: 0, deaths: 0,
  hudCache: {}
};

function FE_arenaBlocked(lx, lz, r, y) {
  if (Math.abs(lx) > ARENA.half - r || Math.abs(lz) > ARENA.half - r) return true;
  for (const c of ARENA_COVER) {
    if (y !== undefined && y > c.h + .05) continue;
    if (Math.abs(lx - c.x) < c.w / 2 + r && Math.abs(lz - c.z) < c.d / 2 + r) return true;
  }
  return false;
}
function FE_arenaRayBlock(ox, oy, oz, dir, maxD) {
  for (let t = .25; t < maxD; t += .3) {
    const x = ox + dir.x * t, y = oy + dir.y * t, z = oz + dir.z * t;
    if (y <= .06) return t;
    if (Math.abs(x) > ARENA.half - .06 || Math.abs(z) > ARENA.half - .06) return t;
    for (const c of ARENA_COVER) {
      if (y <= c.h + .06 && Math.abs(x - c.x) < c.w / 2 + .06 && Math.abs(z - c.z) < c.d / 2 + .06) return t;
    }
  }
  return maxD;
}
function FE_arenaCamRange(ox, oy, oz, dir, maxD) {
  // 相机位于瞄准点后方（aim - dir * t），沿这个方向检查墙体与掩体
  for (let t = .35; t < maxD; t += .22) {
    const x = ox - dir.x * t, y = oy - dir.y * t, z = oz - dir.z * t;
    if (y < .3) return Math.max(.6, t - .12);
    if (Math.abs(x) > ARENA.half - .35 || Math.abs(z) > ARENA.half - .35) return Math.max(.8, t - .15);
    for (const c of ARENA_COVER) {
      if (y < c.h + .22 && Math.abs(x - c.x) < c.w / 2 + .2 && Math.abs(z - c.z) < c.d / 2 + .2) return Math.max(.8, t - .15);
    }
  }
  return maxD;
}
function FE_spawnPoint(mode, team, slot) {
  const cnt = mode, spread = cnt <= 1 ? 0 : (slot - (cnt - 1) / 2) * (cnt >= 5 ? 5.2 : 6.0);
  return team === 0 ? { x: spread, z: -21, yaw: Math.PI } : { x: -spread, z: 21, yaw: 0 };
}
function FE_buildArena() {
  const prev = parent;
  parent = arenaGroup;
  const floorCv = canvas(1024, 1024, (g, w, h) => {
    g.fillStyle = '#1a2433'; g.fillRect(0, 0, w, h);
    // 北半场（红队，-z 对应画布上方）
    let gr = g.createLinearGradient(0, 0, 0, h / 2); gr.addColorStop(0, '#5a1c1c'); gr.addColorStop(.78, '#2a1c26'); gr.addColorStop(1, '#1a2433');
    g.fillStyle = gr; g.fillRect(0, 0, w, h / 2);
    gr = g.createLinearGradient(0, h, 0, h / 2); gr.addColorStop(0, '#16305c'); gr.addColorStop(.78, '#1c2440'); gr.addColorStop(1, '#1a2433');
    g.fillStyle = gr; g.fillRect(0, h / 2, w, h / 2);
    // 网格
    g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 2;
    for (let i = 0; i <= 16; i++) { const p = i * w / 16; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); }
    // 中线与中圈
    g.strokeStyle = 'rgba(255,240,210,.5)'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    g.beginPath(); g.arc(w / 2, h / 2, 122, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(255,240,210,.28)'; g.beginPath(); g.arc(w / 2, h / 2, 66, 0, TAU); g.stroke();
    // 出生区
    g.strokeStyle = 'rgba(255,120,100,.8)'; g.lineWidth = 6; g.strokeRect(w / 2 - 250, 36, 500, 130);
    g.strokeStyle = 'rgba(110,160,255,.8)'; g.strokeRect(w / 2 - 250, h - 166, 500, 130);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(255,150,130,.55)'; g.font = 'bold 72px Microsoft YaHei, PingFang SC, sans-serif'; g.fillText('红队出生点', w / 2, 104);
    g.fillStyle = 'rgba(140,180,255,.55)'; g.fillText('蓝队出生点', w / 2, h - 100);
    g.fillStyle = 'rgba(255,244,220,.16)'; g.font = 'bold 150px Arial'; g.fillText('VS', w / 2, h / 2);
  });
  floorCv.anisotropy = 8;
  const floorMat = mat(0xffffff, { map: tex(floorCv) });
  flat(0, 0, 0, 56, 56, floorMat);
  const neonRed = new T.MeshBasicMaterial({ color: 0xff5a4f });
  const neonBlue = new T.MeshBasicMaterial({ color: 0x5b93ff });
  const neonCyan = new T.MeshBasicMaterial({ color: 0x66e6e0 });
  // 外墙
  for (const [x, z, w, d] of [[0, -26.7, 54.6, 1.3], [0, 26.7, 54.6, 1.3], [-26.7, 0, 1.3, 54.6], [26.7, 0, 1.3, 54.6]]) {
    box(x, 5, z, w, 10, d, 0x17222f);
  }
  box(0, 8.55, -25.95, 52.5, .24, .14, neonRed);
  box(0, 8.55, 25.95, 52.5, .24, .14, neonBlue);
  box(-25.95, 8.55, 0, .14, .24, 52.5, neonCyan);
  box(25.95, 8.55, 0, .14, .24, 52.5, neonCyan);
  for (let i = 0; i < 4; i++) box(0, 2 + i * 1.6, -25.9, 52.5, .07, .06, 0x2a3a4c);
  // 四角立柱与灯球
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    box(sx * 25.6, 6, sz * 25.6, 2.1, 12.4, 2.1, 0x243142);
    const cap = ball(sx * 25.6, 12.7, sz * 25.6, 1.05, 1.05, 1.05, neonCyan);
    box(sx * 24.5, 4.8, sz * 24.5, .18, 9.4, .18, sz < 0 ? neonRed : neonBlue);
  }
  // 掩体
  for (const c of ARENA_COVER) {
    box(c.x, c.h / 2, c.z, c.w, c.h, c.d, c.c);
    box(c.x, c.h + .06, c.z, c.w + .08, .12, c.d + .08, 0x93a6bf);
    box(c.x, c.h * .62, c.z, c.w + .02, .12, c.d + .02, 0x1c2735);
    if (c.w >= 3 || c.d >= 3) box(c.x, c.h - .12, c.z, Math.max(.5, c.w * .7), .09, c.d + .05, neonCyan);
  }
  // 出生带发光条
  box(0, .035, -21, 17, .04, .4, neonRed);
  box(0, .035, 21, 17, .04, .4, neonBlue);
  // 顶灯
  for (const [x, z] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) {
    box(x, 14.5, z, 5.2, .26, .8, 0x263447);
    box(x, 14.3, z, 4.8, .12, .6, new T.MeshBasicMaterial({ color: 0xfff3d6 }));
  }
  const l1 = new T.PointLight(0xfff0dc, 90, 80, 1.6); l1.position.set(-12, 14, -12); arenaGroup.add(l1);
  const l2 = new T.PointLight(0xd9ecff, 90, 80, 1.6); l2.position.set(12, 14, 12); arenaGroup.add(l2);
  const l3 = new T.PointLight(0xffffff, 38, 60, 1.6); l3.position.set(0, 9, 0); arenaGroup.add(l3);
  parent = prev;
  arenaGroup.position.set(ARENA.x, ARENA.y, ARENA.z);
  teamRing = new T.Mesh(new T.RingGeometry(.56, .82, 36), new T.MeshBasicMaterial({ color: 0xff5a4f, transparent: true, opacity: .86, side: T.DoubleSide, depthWrite: false }));
  teamRing.rotation.x = -PI / 2; teamRing.visible = false; scene.add(teamRing);
}

/* ------------------------- 进入 / 离开对局 ------------------------- */
function FE_enterMatch(msg) {
  if (Match.active) return;
  if (modal) showModal();
  endTour(); if (airborne) switchAir(false); if (bd.active) birthdayClose();
  ymCancel(); if (driving) unseat(); if (Chat.open) FE_closeChat();
  Match.backup = { x: player.x, z: player.z, yaw: yaw, area: areaName(player.x, player.z) };
  Match.active = true; Match.mid = msg.mid; Match.mode = msg.mode | 0; Match.team = msg.team | 0; Match.slot = msg.slot | 0;
  Match.target = msg.target | 0; Match.durationMs = msg.durationMs || 240000; Match.state = 'countdown';
  Match.countdownEnd = _F.time + (msg.countdownMs || 3500) / 1000; Match.startT = 0;
  Match.scores = [0, 0]; Match.leftMs = Match.durationMs; Match.lastStatAt = _F.time;
  Match.myHp = 100; Match.myAlive = true; Match.respawnAt = 0; Match.invulnUntil = 0; Match.kills = 0; Match.deaths = 0; Match.result = null; Match.hudCache = {};
  Match.names.clear(); Match.infos.clear();
  document.body.classList.add('in-match');
  arenaGroup.visible = true;
  // 清理自由漫游中的追捕与远程玩家
  Net.queuedMode = 0; Net.queueInfo = { mode: 0, count: 0, need: 0 };
  FE_clearPolice(); FE_clearRockets(); FE_clearRemotes(false);
  // 建立对局内玩家列表
  for (const p of msg.players || []) {
    Match.names.set(p.id, p.name || '同学');
    Match.infos.set(p.id, { id: p.id, name: p.name || '同学', team: p.team | 0, slot: p.slot | 0, kills: 0, deaths: 0, online: true });
    if (p.id === Net.id) { Match.team = p.team | 0; Match.slot = p.slot | 0; continue; }
    const sp = FE_spawnPoint(Match.mode, p.team, p.slot);
    FE_makeRemote({ id: p.id, name: p.name || '同学', x: ARENA.x + sp.x, y: ARENA.y, z: ARENA.z + sp.z, yaw: sp.yaw, fl: 0 },
      { match: true, team: p.team | 0, slot: p.slot | 0, hp: 100, alive: true });
  }
  // 本地玩家进入竞技场
  const sp = FE_spawnPoint(Match.mode, Match.team, Match.slot);
  player.set(ARENA.x + sp.x, ARENA.y, ARENA.z + sp.z);
  yaw = faceDir = sp.yaw; pitch = .14; dist = 6.4; mode = 0; grounded = true; velY = 0; amount = run = speed = 0;
  Match.lastX = player.x; Match.lastZ = player.z; Match.moveAmt = 0; Match.moveRun = 0;
  if (hero.root.parent !== scene) scene.add(hero.root);
  hero.root.visible = true; hero.root.position.copy(player); hero.root.rotation.set(0, -faceDir, 0); hero.shadow.visible = true;
  Combat.armed = 1; Combat.ammo[1] = WEAPON_DEF[1].mag; Combat.ammo[2] = WEAPON_DEF[2].mag; Combat.reloadT = 0; Combat.fireCd = 0; Combat.rocketAcc = 0;
  Combat.down = false; Combat.hp = 100; Combat.wanted = 0; Combat.evade = 0; Combat.fireBtn = false;
  teamRing.visible = true; teamRing.material.color.setHex(Match.team === 0 ? 0xff5a4f : 0x5b93ff);
  teamRing.position.set(player.x, ARENA.y + .035, player.z);
  scene.fog.density = .0011;
  // HUD
  $('matchHud').hidden = false; $('matchEndOverlay').hidden = true; $('respawnOverlay').hidden = true; $('leaveMatch').hidden = false;
  $('killFeed').innerHTML = '';
  $('mhMode').textContent = Match.mode + 'v' + Match.mode + ' · ' + (Match.mode === 1 ? '单挑' : Match.mode === 3 ? '小队战' : '班级大战');
  $('mhTarget').textContent = '先取 ' + Match.target + ' 杀';
  FE_renderRosters(); FE_updateMatchHudText(true);
  FE_refreshWeaponUI(); FE_refreshStatusUI(); FE_updateQueueUI();
  feSfx('spawn');
  toast('匹配成功！' + Match.mode + 'v' + Match.mode + ' 对战即将开始');
  Net.sendMatchState(true);
}
function FE_exitMatchLocal(msg, silent) {
  if (!Match.active) return;
  const backup = Match.backup || { x: spots[0][1], z: spots[0][2], yaw: spots[0][3], area: spots[0][0] };
  Match.active = false; Match.state = ''; Match.result = null;
  document.body.classList.remove('in-match');
  arenaGroup.visible = false; if (teamRing) teamRing.visible = false;
  $('matchHud').hidden = true; $('matchEndOverlay').hidden = true; $('respawnOverlay').hidden = true; $('matchCountdown').hidden = true; $('killFeed').innerHTML = '';
  FE_clearRemotes(true); FE_clearRockets(); feClearFx();
  Match.names.clear(); Match.infos.clear(); Match.backup = null;
  Combat.armed = 0; Combat.reloadT = 0; Combat.fireCd = 0; Combat.fireBtn = false; Combat.down = false; Combat.hp = Combat.maxHp; Combat.wanted = 0; Combat.evade = 0;
  FE_clearPolice(); scene.fog.density = period === 2 ? .0048 : .00323;
  // 回到进入匹配前的校园位置
  arrive(backup.area, backup.x, backup.z, backup.yaw, .112);
  resize();
  FE_refreshWeaponUI(); FE_refreshStatusUI(); FE_updateQueueUI();
  Net.lastStateSent = 0; Net.lastStateSig = '';
  if (Net.connected) Net.sendState(true);
  if (msg && !silent) toast(msg);
}

/* ------------------------- 对局内移动与镜头 ------------------------- */
function FE_matchAdvance(dt) {
  if (!Match.active) return;
  const t = _F.time;
  const frozen = Match.state !== 'live' || !Match.myAlive;
  let f = 0, r = 0, boost = false, mag = 0;
  if (!frozen) {
    f = held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown') + stick.y;
    r = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') + stick.x;
    mag = Math.hypot(r, f); boost = !!(held('ShiftLeft', 'ShiftRight') || sprinting);
    if (mag > 1) { r /= mag; f /= mag; mag = 1; }
    if (mag < .08) { r = f = mag = 0; }
  }
  const speed = boost ? 8.3 : 5.7;
  let dx = 0, dz = 0;
  if (mag > 0) {
    const a = yaw;
    dx = (Math.sin(a) * f + Math.cos(a) * r) * speed * dt;
    dz = (-Math.cos(a) * f + Math.sin(a) * r) * speed * dt;
    const lx = player.x - ARENA.x, lz = player.z - ARENA.z;
    if (dx && !FE_arenaBlocked(lx + dx, lz, .42, .5)) player.x += dx; else dx = 0;
    if (dz && !FE_arenaBlocked(player.x - ARENA.x, lz + dz, .42, .5)) player.z += dz; else dz = 0;
  }
  const floor = ARENA.y;
  if (grounded) player.y = floor;
  if (!grounded) {
    velY -= 19 * dt; player.y += velY * dt;
    if (player.y <= floor) { grounded = true; velY = 0; player.y = floor; chirp(103, .183, .147, 'triangle', 44); }
  }
  const moving = Math.hypot(dx, dz), pace = frozen ? 0 : feClamp(moving / (dt * 6.2), 0, 1);
  faceDir += deltaAngle(faceDir, yaw) * (1 - Math.exp(-17 * dt));
  Match.moveAmt = feDamp(Match.moveAmt, pace, 14, dt); Match.moveRun = feDamp(Match.moveRun, boost ? 1 : .42, 9, dt);
  amount = Match.moveAmt; run = Match.moveRun;
  const prev = phase; phase += dt * (8.65 + 4.76 * run) * amount;
  if (Math.floor((phase - 1) / PI) > Math.floor((prev - 1) / PI) && grounded && amount > .4) chirp(R(84, 127), .125, .12, 'triangle', 38);
  if (Match.myAlive) {
    hero.root.position.copy(player); hero.root.rotation.y = -faceDir;
    teamRing.position.set(player.x, ARENA.y + .035, player.z);
    const pulse = 1 + .06 * Math.sin(t * 5);
    teamRing.scale.setScalar(pulse);
  }
  Match.lastX = player.x; Match.lastZ = player.z;
}
function FE_matchCamera() {
  const px = player.x, py = player.y, pz = player.z, aimY = py + 1.62;
  if (camera.fov !== 58) { camera.fov = 58; camera.updateProjectionMatrix(); }
  camera.zoom = 1; if (camera.view && camera.view.enabled) camera.clearViewOffset();
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const dir = _F.tmpV.set(Math.sin(yaw) * cp, -sp, -Math.cos(yaw) * cp);
  let range = dist + 1.7;
  const blocked = FE_arenaCamRange(px - ARENA.x, aimY - ARENA.y, pz - ARENA.z, dir, range);
  if (blocked < range) range = Math.max(.9, blocked - .18);
  camera.position.set(px, aimY, pz).addScaledVector(dir, -range);
  camera.position.y = Math.max(camera.position.y, ARENA.y + .32);
  camera.lookAt(camera.position.x + dir.x, camera.position.y + dir.y, camera.position.z + dir.z);
  sky.position.copy(camera.position);
  hero.root.visible = Match.myAlive && range > 1.05;
  hero.shadow.position.y = .067 - (py - ARENA.y); hero.shadow.visible = Match.myAlive;
}

/* ------------------------- 对局 HUD / 计分 / 结算 ------------------------- */
function FE_killFeed(html, sys) {
  const box = $('killFeed'); if (!box) return;
  const d = document.createElement('div'); d.className = 'kf' + (sys ? ' sys' : ''); d.innerHTML = html;
  box.appendChild(d);
  while (box.children.length > 5) box.removeChild(box.firstChild);
  setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 6500);
}
function FE_nameOf(id) { return Match.names.get(id) || (Net.remotes.get(id) && Net.remotes.get(id).name) || ('玩家' + id); }
function FE_teamCls(team) { return team === 0 ? 'red' : 'blue'; }
function FE_renderRosters() {
  const r0 = $('mhRoster0'), r1 = $('mhRoster1'); if (!r0) return;
  const list = [...Match.infos.values()].sort((a, b) => a.team - b.team || a.slot - b.slot);
  let h0 = '', h1 = '';
  for (const p of list) {
    const r = Net.remotes.get(p.id);
    const dead = r && r.match && !r.alive;
    const cls = 'mroster ' + (p.team === 0 ? 'red' : 'blue') + (p.id === Net.id ? ' me' : '') + (dead || !p.online ? ' dead' : '');
    const html = '<div class="' + cls + '"><span>' + FE_esc(p.name) + (p.id === Net.id ? '（你）' : '') + '</span><span class="mk">' + (p.kills | 0) + '杀</span></div>';
    if (p.team === 0) h0 += html; else h1 += html;
  }
  r0.innerHTML = h0; r1.innerHTML = h1;
}
function FE_updateMatchHudText(force) {
  if (!Match.active) return;
  const c = Match.hudCache;
  const s0 = String(Match.scores[0]), s1 = String(Match.scores[1]);
  if (force || c.s0 !== s0) { c.s0 = s0; $('mhScore0').textContent = s0; }
  if (force || c.s1 !== s1) { c.s1 = s1; $('mhScore1').textContent = s1; }
  let left = 0;
  if (Match.state === 'live') left = Math.max(0, Match.leftMs / 1000 - (_F.time - Match.lastStatAt));
  else if (Match.state === 'countdown') left = Match.durationMs / 1000;
  const tm = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(Math.floor(left % 60)).padStart(2, '0');
  if (force || c.tm !== tm) { c.tm = tm; $('mhTimer').textContent = tm; }
}
function FE_updateMatchHud(t, dt) {
  if (!Match.active) return;
  const cdEl = $('matchCountdown');
  if (Match.state === 'countdown') {
    if (cdEl.hidden) cdEl.hidden = false;
    cdEl.classList.remove('go');
    const cd = Match.countdownEnd - t;
    feSetText(cdEl, cd > 0 ? String(Math.min(3, Math.max(1, Math.ceil(cd)))) : '准备…');
  } else if (Match.state === 'live') {
    if (Match.startT && t - Match.startT < .9) {
      if (cdEl.hidden) cdEl.hidden = false;
      cdEl.classList.add('go'); feSetText(cdEl, '开战！');
    } else if (!cdEl.hidden) cdEl.hidden = true;
  } else if (!cdEl.hidden) cdEl.hidden = true;
  const rs = $('respawnOverlay');
  if (Match.state === 'live' && !Match.myAlive) {
    if (rs.hidden) rs.hidden = false;
    feSetText($('respawnText'), Math.max(0, Math.ceil(Match.respawnAt - t)) + ' 秒后重生 · 可在上方计分板查看战况');
  } else if (!rs.hidden) rs.hidden = true;
  FE_updateMatchHudText(false);
}
function FE_showMatchEnd(m) {
  const winner = m.winner, my = Match.team;
  const title = $('endTitle');
  title.className = winner === -1 ? 'draw' : (winner === my ? 'win' : 'lose');
  title.textContent = winner === -1 ? '平局' : (winner === my ? '胜利！' : '惜败');
  $('endScore').innerHTML = '<span class="r">' + (m.s0 | 0) + '</span> : <span class="b">' + (m.s1 | 0) + '</span>';
  const why = m.reason === 'score' ? '达到目标击杀数，对局结束' : (m.reason === 'time' ? '时间到，按击杀数判定胜负' : (m.reason === 'forfeit' ? '对方全部离开或掉线，判定获胜' : '对局结束'));
  $('endReason').textContent = Match.mode + 'v' + Match.mode + ' · ' + why;
  const stats = (m.stats || []).slice().sort((a, b) => b.k - a.k || a.d - b.d || b.dmg - a.dmg);
  let html = '<table><thead><tr><th>玩家</th><th>阵营</th><th>击杀</th><th>阵亡</th><th>伤害</th></tr></thead><tbody>';
  for (const s of stats) {
    const me = s.id === Net.id;
    html += '<tr class="' + (me ? 'me' : '') + '"><td>' + FE_esc(s.name) + (me ? '（你）' : '') + '</td><td class="' + (s.team === 0 ? 'tagR' : 'tagB') + '">' + (s.team === 0 ? '红队' : '蓝队') + '</td><td>' + (s.k | 0) + '</td><td>' + (s.d | 0) + '</td><td>' + (s.dmg | 0) + '</td></tr>';
  }
  html += '</tbody></table>';
  $('endStats').innerHTML = html;
  $('matchEndOverlay').hidden = false; $('respawnOverlay').hidden = true; $('matchCountdown').hidden = true; $('leaveMatch').hidden = true;
}
function FE_matchMessage(m) {
  switch (m.t) {
    case 'match_start':
      if (!Match.active) FE_enterMatch(m);
      break;
    case 'match_go':
      if (!Match.active || m.mid !== Match.mid) break;
      Match.state = 'live'; Match.startT = _F.time; Match.leftMs = Match.durationMs; Match.lastStatAt = _F.time; Match.countdownEnd = 0;
      feSfx('spawn'); FE_updateMatchHudText(true);
      break;
    case 'msnap':
      if (!Match.active) break;
      for (const p of m.p || []) {
        const id = p[0]; if (id === Net.id) continue;
        const r = Net.remotes.get(id); if (!r || !r.match) continue;
        r.tx = ARENA.x + p[1]; r.tz = ARENA.z + p[2]; r.ty = ARENA.y; r.tyaw = p[3]; r.fl = p[4]; r.hp = p[5];
        const aliveNow = !!p[6];
        if (r.alive !== aliveNow) { r.alive = aliveNow; r.rig.root.visible = aliveNow; }
      }
      break;
    case 'mstat':
      if (!Match.active || m.mid !== Match.mid) break;
      if (Match.state === 'live') { Match.scores = [m.s0 | 0, m.s1 | 0]; Match.leftMs = m.leftMs | 0; Match.lastStatAt = _F.time; if (m.target) Match.target = m.target | 0; }
      break;
    case 'mhurt':
      if (!Match.active) break;
      if (m.by === Net.id) { feHitMarker(m.hp <= 0); if (m.hp > 0) feSfx('hit'); }
      if (m.tg === Net.id) {
        Match.myHp = Math.max(0, m.hp | 0); feDamageFlash(); feSetShake(.17); feSfx('hurt'); FE_refreshStatusUI();
      } else {
        const r = Net.remotes.get(m.tg);
        if (r && r.match) { r.hp = Math.max(0, m.hp | 0); r.hitFlash = _F.time + .18; }
      }
      break;
    case 'mkill': {
      if (!Match.active) break;
      Match.scores = [m.s0 | 0, m.s1 | 0];
      const kn = FE_nameOf(m.k), vn = FE_nameOf(m.v), wp = m.w === 'rocket' ? '🚀' : '🔫';
      if (m.k === Net.id) { Match.kills++; feHitMarker(true); feSfx('kill'); }
      const ki = Match.infos.get(m.k); if (ki) ki.kills = (ki.kills | 0) + 1;
      const vi = Match.infos.get(m.v); if (vi) vi.deaths = (vi.deaths | 0) + 1;
      FE_killFeed('<b>' + FE_esc(kn) + '</b> ' + wp + ' <em>击倒</em> ' + FE_esc(vn));
      if (m.v === Net.id) {
        Match.deaths++; Match.myAlive = false; Match.myHp = 0;
        Match.respawnAt = _F.time + (m.respawnMs || 3000) / 1000;
        hero.root.visible = false; if (teamRing) teamRing.visible = false;
        $('respawnOverlay').hidden = false; feSfx('hurt'); feDamageFlash();
      }
      const r = Net.remotes.get(m.v);
      if (r && r.match) { r.alive = false; r.hp = 0; r.rig.root.visible = false; }
      FE_renderRosters(); FE_updateMatchHudText(true); FE_refreshStatusUI();
      break;
    }
    case 'mspawn':
      if (!Match.active) break;
      if (m.id === Net.id) {
        Match.myAlive = true; Match.myHp = m.hp || 100; Match.respawnAt = 0; Match.invulnUntil = _F.time + 1.2;
        const wx = ARENA.x + m.x, wz = ARENA.z + m.z;
        player.set(wx, ARENA.y, wz); yaw = faceDir = m.yaw || 0; pitch = .14; grounded = true; velY = 0; amount = run = 0;
        Match.lastX = wx; Match.lastZ = wz; Match.moveAmt = Match.moveRun = 0;
        hero.root.visible = true; hero.root.position.copy(player); hero.root.rotation.set(0, -faceDir, 0);
        if (teamRing) { teamRing.visible = true; teamRing.position.set(wx, ARENA.y + .035, wz); }
        $('respawnOverlay').hidden = true;
        Combat.ammo[1] = WEAPON_DEF[1].mag; Combat.ammo[2] = WEAPON_DEF[2].mag; Combat.reloadT = 0; Combat.fireCd = .25; Combat.rocketAcc = 0;
        Combat.armed = Combat.armed || 1;
        feSfx('spawn'); FE_refreshWeaponUI(); FE_refreshStatusUI();
      } else {
        const r = Net.remotes.get(m.id);
        if (r && r.match) {
          r.alive = true; r.hp = m.hp || 100;
          r.x = r.tx = ARENA.x + m.x; r.z = r.tz = ARENA.z + m.z; r.ty = ARENA.y; r.tyaw = m.yaw || 0; r.rig.root.visible = true;
        }
      }
      FE_renderRosters();
      break;
    case 'mleave': {
      if (!Match.active) break;
      const inf = Match.infos.get(m.id); if (inf) inf.online = false;
      FE_removeRemote(m.id);
      FE_killFeed(FE_esc(m.name || FE_nameOf(m.id)) + ' 离开了对战', true);
      FE_renderRosters();
      break;
    }
    case 'mend':
      if (!Match.active) break;
      Match.state = 'ended'; Match.result = m; Match.scores = [m.s0 | 0, m.s1 | 0]; Match.myAlive = false; Match.leftMs = 0;
      hero.root.visible = false; if (teamRing) teamRing.visible = false;
      FE_showMatchEnd(m); FE_refreshWeaponUI(); FE_updateMatchHudText(true);
      feSfx(m.winner === Match.team ? 'kill' : 'hurt');
      break;
  }
}

/* ------------------------- 匹配排队 ------------------------- */
let _feQueueBarHtml = '';
function FE_queue(mode) {
  if (Match.active) { toast('你已在对战中'); return; }
  if (!Net.connected) { toast('请先连接服务器，再开始匹配'); if (modal !== 'online') showModal('online'); return; }
  if (Net.queuedMode === mode) {
    Net.send({ t: 'queue_cancel' }); Net.queuedMode = 0; Net.queueInfo = { mode: 0, count: 0, need: 0 };
    FE_updateQueueUI(); FE_updateOnlineUI(); toast('已取消匹配'); return;
  }
  Net.send({ t: 'queue', mode }); Net.queuedMode = mode; Net.queueInfo = { mode, count: (Net.queues[mode] || 0) + 1, need: mode * 2 };
  FE_updateQueueUI(); FE_updateOnlineUI(); feSfx('ui');
  toast('已开始匹配 ' + mode + 'v' + mode + '，可以继续逛校园，凑齐玩家后自动进入对战');
}
function FE_updateQueueUI() {
  const bar = $('queueBar'); if (!bar) return;
  const mode = Net.queuedMode;
  if (!mode || Match.active || !Net.connected) {
    if (!bar.hidden) bar.hidden = true; _feQueueBarHtml = '';
  } else {
    const cnt = Net.queueInfo.mode === mode ? Net.queueInfo.count : (Net.queues[mode] || 0);
    const need = mode * 2;
    const html = '<i class="spin"></i><span>正在匹配 ' + mode + 'v' + mode + ' · 已排到 ' + cnt + ' / ' + need + '</span><button id="queueCancelBtn">取消匹配</button>';
    if (html !== _feQueueBarHtml) { _feQueueBarHtml = html; bar.innerHTML = html; bar.hidden = false; }
  }
  // 在线大厅里的按钮与计数
  for (const md of [1, 3, 5]) {
    const cEl = $('q' + md + 'Count'); if (cEl) cEl.textContent = '排队 ' + (Net.queues[md] | 0) + '/' + (md * 2);
    const btn = document.querySelector('.qbtn[data-mode="' + md + '"]');
    if (btn) {
      const on = Net.queuedMode === md && !Match.active;
      btn.textContent = on ? '取消匹配' : '开始匹配';
      btn.classList.toggle('cancel', on);
      btn.disabled = !!Match.active;
    }
  }
  const qs = $('queueStatus');
  if (qs) {
    if (Net.queuedMode && !Match.active) {
      const md = Net.queuedMode, cnt = Net.queueInfo.mode === md ? Net.queueInfo.count : (Net.queues[md] || 0);
      qs.hidden = false;
      qs.innerHTML = '<span>正在匹配 ' + md + 'v' + md + '（' + cnt + '/' + (md * 2) + '）' + (Net.connected ? '' : ' · 未连接') + '</span><button id="queueStatusCancel">取消</button>';
    } else if (!qs.hidden) qs.hidden = true;
  }
}
