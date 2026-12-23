/* =====================================================================
 * 校园对战：1v1 / 3v3 / 5v5 匹配（服务端权威），匹配成功后进入独立对局实例，
 * 在真实校园地图的「中央教学区」内以红蓝两队进行步枪 + 火箭筒对战。
 *  - 角色移动 / 相机沿用原校园漫游引擎（hit / floorLevel / cameraUpdate）
 *  - 服务端负责血量、击杀、复活、比分与结算；客户端只做预测表现与输入
 * ===================================================================== */
'use strict';
const Battle = {
  active: false, mid: 0, mode: 1, team: 0, slot: 0, target: 8,
  durationMs: 240000, countdownMs: 3500,
  state: '', // '' | 'countdown' | 'live' | 'ended'
  zone: null, zoneName: '中央教学区',
  startedAt: 0, countdownEnd: 0, leftMs: 0, scores: [0, 0],
  myHp: 100, myAlive: true, respawnAt: 0, respawnMs: 3000, invulnUntil: 0,
  backup: null, roster: [], infos: new Map(), feed: [], feedDirty: false,
  kills: 0, deaths: 0, result: null,
  lastEdgeToast: -99, lastHudState: '', lastClickAt: 0,
  rosterDirty: true, rosterAt: 0
};
const _bEsc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const _bTeamName = (t) => t === 0 ? '红队' : '蓝队';

/* ------------------------- 匹配队列 ------------------------- */
Battle.queue = function (mode) {
  mode = mode | 0;
  if (this.active) { toast('你已在对局中'); return; }
  if (!Net.connected) {
    toast(Net.connecting ? '正在连接服务器，请稍候再试…' : '尚未连接服务器：请先在对战大厅点「去连接服务器」');
    return;
  }
  if (Net.queuedMode === mode) Net.send({ t: 'queue_cancel', mode });
  else Net.send({ t: 'queue', mode });
};
Battle.cancelQueue = function () {
  if (Net.queuedMode) { Net.send({ t: 'queue_cancel' }); return; }
  if (this.active && (this.state === 'countdown' || this.state === 'live')) {
    Net.send({ t: 'mleave' });
    this.exit('已退出对战，返回校园', true);
  }
};
Battle.inQueue = function () { return Net.queuedMode > 0 && !this.active; };

/* ------------------------- 进入对局 ------------------------- */
Battle.enter = function (msg) {
  if (this.active) return;
  if (modal) { try { showModal(); } catch (e) {} }
  try {
    endTour(); if (airborne) switchAir(false); if (bd.active) birthdayClose();
    ymCancel(); if (driving) unseat(); if (typeof stopTrack === 'function') stopTrack();
    if (typeof birthdayClose === 'function' && $('showRoom') && !$('showRoom').hidden) birthdayClose();
  } catch (e) { console.warn('enter cleanup', e); }
  Chat.close();
  this.backup = { name: areaName(player.x, player.z), x: player.x, z: player.z, yaw: faceDir, tilt: pitch };
  this.active = true; this.mid = msg.mid | 0; this.mode = msg.mode | 0; this.team = msg.team | 0; this.slot = msg.slot | 0;
  this.target = msg.target | 0; this.durationMs = msg.durationMs || 240000; this.countdownMs = msg.countdownMs || 3500;
  this.zone = msg.zone || (window.CAMPUS_BATTLE && CAMPUS_BATTLE.zone) || { x0: -126, z0: -32, x1: 106, z1: 122 };
  this.zoneName = msg.zoneName || '中央教学区';
  Net.queuedMode = 0; Net.queueInfo = { mode: 0, count: 0, need: 0 };
  this.state = 'countdown'; this.scores = [0, 0]; this.leftMs = this.durationMs; this.startedAt = 0;
  this.countdownEnd = Game.time + this.countdownMs / 1000;
  this.myHp = 100; this.myAlive = true; this.respawnAt = 0; this.invulnUntil = Game.time + 1.0;
  this.kills = 0; this.deaths = 0; this.result = null; this.feed = []; this.feedDirty = true;
  this.lastHudState = ''; this.lastEdgeToast = -99;
  // 通缉/武器/远程状态
  Wanted.clearPolice(); Wanted.level = 0; Wanted.down = false; Wanted.hp = Wanted.maxHp;
  $('downOverlay').hidden = true; document.body.classList.remove('down');
  Combat.clearRockets(); feClearFx();
  Combat.armed = 1; Combat.ammo[1] = 30; Combat.ammo[2] = 5; Combat.reloadT = 0; Combat.pendingRocket = false; Combat.rocketAcc = 0; Combat.fireCd = .4; Combat.fireBtn = false;
  Remotes.clear(false); Remotes.clear(true);
  // 名单与远程角色
  this.roster = (msg.players || []).map(p => ({ id: p.id | 0, name: p.name || '同学', team: p.team | 0, slot: p.slot | 0, kills: 0, deaths: 0, online: true }));
  this.infos = new Map();
  for (const p of this.roster) {
    this.infos.set(p.id, p);
    if (p.id === Net.id) continue;
    const sp = (window.CAMPUS_BATTLE && CAMPUS_BATTLE.spawns && CAMPUS_BATTLE.spawns[p.team]) || [];
    const pt = sp[Math.min(sp.length - 1, p.slot)] || [0, 0];
    Remotes.make({ id: p.id, name: p.name, x: pt[0] ?? 0, y: 0, z: pt[1] ?? 0, yaw: 0, fl: 0, wp: 0 },
      { match: true, team: p.team, slot: p.slot, hp: 100, alive: true });
    const r = Remotes.map.get(p.id); if (r) { r.rig.root.visible = true; r.kills = 0; r.deaths = 0; }
  }
  // 放置玩家到出生点
  const sp = msg.spawn || { x: 0, z: 108, yaw: 0 };
  mode = 0; dist = 5.6;
  this.placePlayer(sp.x, sp.z, sp.yaw, true);
  document.body.classList.add('in-match');
  this.showHud(true);
  this.renderRosters();
  $('matchEndOverlay').hidden = true; $('respawnOverlay').hidden = true;
  $('matchCountdown').hidden = false; $('matchCountdown').textContent = Math.max(1, Math.ceil(this.countdownMs / 1000));
  $('killFeed').innerHTML = '';
  $('mhMode').textContent = this.mode + 'v' + this.mode + ' · 校园对战';
  $('mhTarget').textContent = '先取 ' + this.target + ' 杀 · ' + this.zoneName;
  $('leaveMatch').textContent = '退出对战';
  $('leaveMatch').hidden = false;
  $('battleViewBtn').hidden = false;
  UI.updateBattleUI(); UI.updateOnlineUI(); UI.updateQueueUI(); UI.refreshWeaponUI();
  feSfx('spawn');
  toast('已进入校园对战 · 你是' + _bTeamName(this.team) + ' · 1 步枪 / 2 火箭筒 · V 切换第一人称持枪视角');
  Net.sendMatchState(true);
};
Battle.placePlayer = function (x, z, yawVal, fresh) {
  x = clamp(x, this.zone.x0 + .8, this.zone.x1 - .8); z = clamp(z, this.zone.z0 + .8, this.zone.z1 - .8);
  player.set(x, floorLevel(x, z), z);
  yaw = faceDir = yawVal; velY = 0; grounded = true; amount = run = 0; phase = 0;
  if (fresh) { pitch = .14; }
  hero.root.visible = true; hero.root.rotation.set(0, -faceDir, 0); hero.root.position.copy(player);
};
Battle.showHud = function (on) {
  $('matchHud').hidden = !on;
  if (on) document.body.classList.add('in-match'); else document.body.classList.remove('in-match');
};

/* ------------------------- 离开对局 ------------------------- */
Battle.exit = function (msg, silent) {
  if (!this.active) { this.showHud(false); return; }
  const backup = this.backup || { name: '校门口', x: .15, z: 255.6, yaw: .098, tilt: .112 };
  this.active = false; this.backup = null; this.state = ''; this.mid = 0; this.result = null;
  this.myAlive = true; this.respawnAt = 0; this.roster = []; this.infos = new Map(); this.feed = []; this.feedDirty = true;
  this.showHud(false);
  $('matchEndOverlay').hidden = true; $('respawnOverlay').hidden = true; $('matchCountdown').hidden = true;
  $('killFeed').innerHTML = '';
  document.body.classList.remove('in-match');
  Remotes.clear(true);
  Combat.clearRockets(); Combat.fireBtn = false; Combat.reloadT = 0; Combat.pendingRocket = false; Combat.armed = 0; Combat.ammo[1] = 30; Combat.ammo[2] = 5; Combat.fireCd = 0;
  feClearFx();
  Wanted.clearPolice(); Wanted.level = 0; Wanted.hp = Wanted.maxHp; Wanted.down = false;
  hero.root.rotation.z = 0; hero.root.visible = true;
  try {
    arrive(backup.name, backup.x, backup.z, backup.yaw, backup.tilt || .112);
  } catch (e) { console.warn('battle exit arrive', e); }
  lastYaw = lastPitch = 999;
  if (msg && !silent) toast(msg);
  UI.updateBattleUI(); UI.updateOnlineUI(); UI.refreshWeaponUI(); UI.updateQueueUI();
  if (Net.connected) Net.sendState(true);
};
Battle.leaveToCampus = function (quiet) {
  if (!this.active) return;
  if (Net.connected) Net.send({ t: 'mleave' });
  this.exit(null, true);
  if (!quiet) toast('已离开对战，返回校园漫游');
  UI.updateQueueUI();
};

/* ------------------------- 服务端消息 ------------------------- */
Battle.onMessage = function (m) {
  switch (m.t) {
    case 'match_start': this.enter(m); break;
    case 'match_go': {
      if (!this.active) return;
      this.state = 'live'; this.startedAt = Game.time; this.leftMs = this.durationMs;
      $('matchCountdown').hidden = true;
      toast('开战！红队 ' + this.scores[0] + ' : ' + this.scores[1] + ' 蓝队');
      feSfx('spawn');
      if (this.myAlive) { this.invulnUntil = Game.time + 1.2; }
      Net.sendMatchState(true);
      break;
    }
    case 'msnap': {
      if (!this.active || this.state === 'ended') return;
      for (const p of m.p || []) {
        if (p[0] === Net.id) { this.myHp = p[6] | 0; continue; }
        const r = Remotes.map.get(p[0]); if (!r) continue;
        r.tx = p[1]; r.ty = p[2]; r.tz = p[3]; r.tyaw = p[4]; r.fl = p[5] | 0; r.hp = p[6] | 0;
        const alive = !!p[7]; r.wp = (p[8] | 0) || r.wp;
        if (r.alive !== alive) { r.alive = alive; if (!alive) { r.rig.root.visible = false; } else { r.rig.root.rotation.z = 0; } this.rosterDirty = true; }
        r.lastSeen = Date.now();
      }
      break;
    }
    case 'mstat': {
      if (!this.active) return;
      this.scores = [m.s0 | 0, m.s1 | 0]; if (m.target) this.target = m.target | 0;
      if (m.state === 0) {
        this.leftMs = m.leftMs | 0; this.countdownEnd = Game.time + (m.leftMs | 0) / 1000;
        if (this.state === '') { this.state = 'countdown'; $('matchCountdown').hidden = false; }
      } else if (m.state === 1) {
        this.leftMs = m.leftMs | 0;
        if (this.state !== 'live') { this.state = 'live'; $('matchCountdown').hidden = true; }
      }
      this.updateScoreText();
      break;
    }
    case 'mhurt': {
      if (!this.active) return;
      const w = m.w === 'rocket' ? 'rocket' : 'rifle';
      if (m.tg === Net.id) {
        this.myHp = Math.max(0, m.hp | 0);
        this.hitFlashUntil = Game.time + .32;
        feDamageFlash(); feSfx('hurt'); feSetShake(w === 'rocket' ? .38 : .16);
      } else {
        const r = Remotes.map.get(m.tg); if (r) r.hp = m.hp | 0;
      }
      if (m.by === Net.id && m.tg !== Net.id) { feHitMarker((m.hp | 0) <= 0); feSfx('hit'); }
      break;
    }
    case 'mkill': {
      if (!this.active) return;
      this.scores = [m.s0 | 0, m.s1 | 0];
      const ki = this.infos.get(m.k), vi = this.infos.get(m.v);
      const kName = ki ? ki.name : ('玩家' + m.k), vName = vi ? vi.name : ('玩家' + m.v);
      if (ki) ki.kills++; if (vi) vi.deaths++;
      const kTeam = ki ? ki.team : 0, vTeam = vi ? vi.team : 1;
      this.pushFeed('<b class="' + (kTeam === 0 ? 'fred' : 'fblue') + '">' + _bEsc(kName) + '</b><i>[' + (m.w === 'rocket' ? '火箭筒' : '步枪') + ']</i><b class="' + (vTeam === 0 ? 'fred' : 'fblue') + '">' + _bEsc(vName) + '</b>');
      if (m.k === Net.id) { this.kills = m.kills | 0; feHitMarker(true); feSfx('kill'); }
      if (m.v === Net.id) {
        this.deaths++; this.myAlive = false; this.myHp = 0; this.respawnMs = m.respawnMs || 3000;
        this.respawnAt = Game.time + this.respawnMs / 1000;
        Combat.fireBtn = false; Combat.reloadT = 0; Combat.pendingRocket = false; Combat.clearRockets();
        $('respawnOverlay').hidden = false; $('respawnText').textContent = Math.ceil(this.respawnMs / 1000) + ' 秒后重生';
      }
      if (m.v !== Net.id) {
        const r = Remotes.map.get(m.v);
        if (r) { r.alive = false; r.hp = 0; r.kills = vi ? vi.kills : r.kills; r.deaths = vi ? vi.deaths : r.deaths; r.rig.root.visible = false; }
      }
      { const kr = Remotes.map.get(m.k); if (kr && ki) { kr.kills = ki.kills; kr.deaths = ki.deaths; } }
      this.rosterDirty = true; this.updateScoreText();
      if (this.state === 'live' && this.scores[this.team] >= this.target) { /* 等待服务端 mend */ }
      break;
    }
    case 'mspawn': {
      if (!this.active) return;
      if (m.id === Net.id) {
        this.myAlive = true; this.myHp = m.hp | 0; this.respawnAt = 0; this.invulnUntil = Game.time + 1.6;
        this.placePlayer(m.x, m.z, m.yaw, false);
        $('respawnOverlay').hidden = true;
        Combat.armed = Combat.armed || 1; Combat.ammo[1] = 30; Combat.ammo[2] = 5; Combat.reloadT = 0; Combat.pendingRocket = false; Combat.fireCd = .35; Combat.fireBtn = false;
        feSfx('spawn'); toast('已重生 · 血量恢复满值');
        Net.sendMatchState(true);
      } else {
        const r = Remotes.map.get(m.id);
        if (r) { r.alive = true; r.hp = m.hp | 0; r.tx = m.x; r.ty = m.y; r.tz = m.z; r.tyaw = m.yaw; r.x = m.x; r.y = m.y; r.z = m.z; r.yaw = m.yaw; r.rig.root.rotation.z = 0; r.rig.root.visible = true; r.rig.root.position.set(m.x, m.y, m.z); }
      }
      this.rosterDirty = true;
      break;
    }
    case 'mblast': {
      if (!this.active) return;
      if (m.by === Net.id) return; // 本地开火时已立即播放
      const pos = new T.Vector3(+m.x || 0, +m.y || 0, +m.z || 0);
      const dist = camera.position.distanceTo(pos);
      feFxExplosion(pos, { scale: .88, floor: null, light: dist < 70 });
      if (dist < 140) feSfx('boom');
      if (dist < 60) feSetShake(.32 * (1 - dist / 60));
      break;
    }
    case 'mleave': {
      if (!this.active) return;
      const info = this.infos.get(m.id);
      if (info) { info.online = false; }
      Remotes.remove(m.id);
      this.pushFeed('<b>' + _bEsc(m.name || (info && info.name) || '一名玩家') + '</b><i>离开了对局</i>');
      this.rosterDirty = true;
      break;
    }
    case 'mend': this.onMend(m); break;
  }
};
Battle.pushFeed = function (html) {
  this.feed.push({ html, until: Game.time + 5.5 });
  if (this.feed.length > 5) this.feed.shift();
  this.feedDirty = true;
};
Battle.updateScoreText = function () {
  feSetText($('mhScore0'), String(this.scores[0] | 0));
  feSetText($('mhScore1'), String(this.scores[1] | 0));
};
Battle.onMend = function (m) {
  if (!this.active) return;
  this.state = 'ended'; this.result = m;
  this.scores = [m.s0 | 0, m.s1 | 0]; this.leftMs = 0;
  this.myAlive = true; this.respawnAt = 0;
  Combat.fireBtn = false; Combat.clearRockets(); Combat.reloadT = 0;
  $('respawnOverlay').hidden = true; $('matchCountdown').hidden = true;
  $('matchEndOverlay').hidden = false;
  $('leaveMatch').textContent = '返回校园';
  const win = m.winner | 0, draw = win === -1;
  const title = draw ? '平局' : (win === this.team ? '胜利' : '惜败');
  const titleEl = $('endTitle'); titleEl.textContent = title;
  titleEl.className = draw ? 'draw' : (win === this.team ? 'win' : 'lose');
  $('endScore').innerHTML = '<span class="fred">红队 ' + this.scores[0] + '</span><i>:</i><span class="fblue">' + this.scores[1] + ' 蓝队</span>';
  const reasons = { score: '达到目标击杀数', time: '时间到 · 按比分结算', forfeit: '对方退出对局' };
  $('endReason').textContent = (reasons[m.reason] || '对局结束') + ' · ' + this.mode + 'v' + this.mode + ' · ' + this.zoneName;
  const stats = (m.stats || []).slice().sort((a, b) => (a.team - b.team) || (b.k - a.k) || (a.d - b.d));
  let html = '<div class="esrow eshead"><span>玩家</span><span>队伍</span><span>击倒</span><span>倒地</span><span>伤害</span></div>';
  for (const st of stats) {
    const me = st.id === Net.id;
    html += '<div class="esrow' + (me ? ' me' : '') + (st.online ? '' : ' off') + '"><span>' + _bEsc(st.name) + (me ? '（你）' : '') + (st.online ? '' : ' · 离线') + '</span><span class="' + (st.team === 0 ? 'fred' : 'fblue') + '">' + _bTeamName(st.team) + '</span><span>' + (st.k | 0) + '</span><span>' + (st.d | 0) + '</span><span>' + (st.dmg | 0) + '</span></div>';
  }
  $('endStats').innerHTML = html;
  this.renderRosters();
  this.updateHud(Game.time, 0);
  feSfx(draw ? 'spawn' : (win === this.team ? 'win' : 'lose'));
  toast(draw ? '对局结束 · 平局' : (win === this.team ? '胜利！红队 ' + this.scores[0] + ' : ' + this.scores[1] + ' 蓝队' : '惜败 · 按「返回校园」回到漫游'));
};

/* ------------------------- 每帧推进（由 frame 在 inMatch 时调用） ------------------------- */
Battle.advance = function (dt) {
  if (!this.active) return;
  if (this.state === 'ended') {
    amount = mix(amount, 0, 1 - Math.exp(-10 * dt)); run = mix(run, 0, 1 - Math.exp(-8 * dt));
    hero.root.position.copy(player);
    return;
  }
  const live = this.state === 'live';
  let f = held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown') + stick.y;
  let r = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') + stick.x;
  let mag = Math.hypot(r, f), boost = held('ShiftLeft', 'ShiftRight') || sprinting;
  if (mag > 1) { r /= mag; f /= mag; mag = 1; }
  if (mag < .08) { r = f = mag = 0; }
  if (!this.myAlive || !live) { f = r = mag = 0; boost = false; }
  const zone = this.zone;
  const x = player.x, z = player.z;
  const a = yaw + (mode === 1 ? PI : 0), step = dt * (boost ? 8.48 : 4.85);
  const dx = (Math.sin(a) * f + Math.cos(a) * r) * step, dz = (-Math.cos(a) * f + Math.sin(a) * r) * step;
  if (mag > 0) {
    const minX = zone.x0 + 1.2, maxX = zone.x1 - 1.2, minZ = zone.z0 + 1.2, maxZ = zone.z1 - 1.2;
    const tx = clamp(x + dx, minX, maxX), tz = clamp(z + dz, minZ, maxZ);
    if ((Math.abs(tx - (x + dx)) > 1e-4 || Math.abs(tz - (z + dz)) > 1e-4) && Game.time - this.lastEdgeToast > 2.5) {
      this.lastEdgeToast = Game.time; toast('已到战区边界 · 回到' + this.zoneName + '中央继续战斗');
    }
    if (!hit(tx, z, .28)) player.x = tx;
    if (!hit(player.x, tz, .28)) player.z = tz;
  }
  // 持枪时角色朝向跟随镜头；空手时跟随移动方向
  if (mag > 0 || Combat.armed > 0 || mode === 2) faceDir += deltaAngle(faceDir, yaw) * (1 - Math.exp(-17 * dt));
  const moving = Math.hypot(player.x - x, player.z - z), pace = clamp(moving / (dt * 4.82), 0, 1);
  amount = mix(amount, pace, 1 - Math.exp(-14 * dt)); run = mix(run, boost ? 1 : .39, 1 - Math.exp(-9 * dt));
  const prev = phase;
  phase += dt * (8.65 + 4.76 * run) * amount;
  if (Math.floor((phase - 1) / PI) > Math.floor((prev - 1) / PI) && grounded && amount > .4) feSfx('step');
  const floor = floorLevel(player.x, player.z);
  if (grounded) player.y = floor;
  if (!grounded) {
    velY -= 16.6 * dt; player.y += velY * dt;
    if (player.y <= floor) { grounded = true; velY = 0; player.y = floor; feSfx('land'); }
  }
  hero.root.position.copy(player); hero.root.rotation.y = -faceDir;
  if (!this.myAlive) hero.root.rotation.z = mix(hero.root.rotation.z, -1.45, 1 - Math.exp(-9 * dt));
  else if (hero.root.rotation.z !== 0) hero.root.rotation.z = 0;
};
Battle.jump = function () {
  if (!this.active || !this.myAlive || this.state !== 'live' || !grounded) return;
  grounded = false; velY = 5.58; feSfx('jump');
};
Battle.matchKey = function (e) {
  if (!this.active) return;
  if (e.code === 'Escape') {
    if (this.state === 'ended') { $('endBack').click(); }
    return;
  }
  if (this.state === 'ended') {
    if (e.code === 'KeyT') Chat.toggle();
    return;
  }
  switch (e.code) {
    case 'KeyT': Chat.toggle(); break;
    case 'KeyV': this.toggleView(); break;
    case 'Digit1': Combat.selectWeapon(1); break;
    case 'Digit2': Combat.selectWeapon(2); break;
    case 'KeyQ': Combat.cycleWeapon(); break;
    case 'KeyR': Combat.startReload(true); break;
    case 'Space': this.jump(); break;
    case 'KeyF': break;
  }
};
Battle.toggleView = function () {
  if (!this.active) return;
  if (mode === 2) { mode = 0; yaw = faceDir; pitch = .176; }
  else { mode = 2; yaw = faceDir; pitch = .04; }
  toast(mode === 2 ? '第一人称持枪视角：右下角可见武器与双手（V 切回第三人称）' : '第三人称跟随视角（V 切到第一人称持枪）');
  UI.refreshWeaponUI();
};

/* ------------------------- HUD / 名单 / 击杀播报 ------------------------- */
Battle.fmtTime = function (ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
};
Battle.updateHud = function (t, dt) {
  if (!this.active) return;
  if (this.state === 'live' || this.state === 'countdown') this.leftMs = Math.max(0, this.leftMs - dt * 1000);
  const timer = $('mhTimer');
  if (this.state === 'countdown') {
    const left = Math.max(0, this.leftMs);
    feSetText(timer, '准备 ' + Math.max(1, Math.ceil(left / 1000)) + 's');
    timer.classList.add('warn');
    const cd = $('matchCountdown');
    if (cd.hidden) cd.hidden = false;
    const cdLeft = Math.max(0, this.countdownEnd - t);
    feSetText(cd, cdLeft > .05 ? String(Math.max(1, Math.ceil(cdLeft))) : 'GO!');
    cd.classList.toggle('go', cdLeft <= .05);
  } else if (this.state === 'live') {
    feSetText(timer, this.fmtTime(this.leftMs));
    timer.classList.toggle('warn', this.leftMs < 30000);
    if (!$('matchCountdown').hidden) $('matchCountdown').hidden = true;
    // 重生倒计时
    const ro = $('respawnOverlay');
    if (!this.myAlive) {
      if (ro.hidden) ro.hidden = false;
      const left = Math.max(0, this.respawnAt - t);
      feSetText($('respawnText'), left > .08 ? (Math.ceil(left * 10) / 10).toFixed(1) + ' 秒后重生' : '即将重生…');
    } else if (!ro.hidden) ro.hidden = true;
  } else if (this.state === 'ended') {
    feSetText(timer, '已结束'); timer.classList.remove('warn');
    if (!$('matchCountdown').hidden) $('matchCountdown').hidden = true;
    if (!$('respawnOverlay').hidden) $('respawnOverlay').hidden = true;
  }
  // 击杀播报
  if (this.feedDirty || this.feed.length) {
    let changed = this.feedDirty;
    for (let i = this.feed.length - 1; i >= 0; i--) if (t >= this.feed[i].until) { this.feed.splice(i, 1); changed = true; }
    if (changed) {
      this.feedDirty = false;
      $('killFeed').innerHTML = this.feed.map(f => '<div class="kf">' + f.html + '</div>').join('');
    }
  }
  // 名单刷新（最多 4 次/秒）
  if (this.rosterDirty && t - this.rosterAt > .22) { this.rosterAt = t; this.rosterDirty = false; this.renderRosters(); }
};
Battle.renderRosters = function () {
  if (!this.active) return;
  const build = (team) => {
    const list = this.roster.filter(p => p.team === team).sort((a, b) => a.slot - b.slot);
    let html = '';
    for (const p of list) {
      const me = p.id === Net.id;
      let alive = true;
      if (me) alive = this.myAlive || this.state !== 'live';
      else { const r = Remotes.map.get(p.id); alive = r ? r.alive : false; }
      if (!p.online) alive = false;
      html += '<div class="rrow' + (me ? ' me' : '') + (alive ? '' : ' dead') + (p.online ? '' : ' offline') + '"><b>' + _bEsc(p.name) + '</b><span>' + (p.kills | 0) + '/' + (p.deaths | 0) + '</span></div>';
    }
    return html;
  };
  const r0 = $('mhRoster0'), r1 = $('mhRoster1');
  if (r0) r0.innerHTML = build(0);
  if (r1) r1.innerHTML = build(1);
};

/* ------------------------- 小地图叠加：战区边界、出生点、队友 ------------------------- */
Battle.drawMapExtra = function (g, big, s) {
  if (!this.active || !this.zone) return;
  const z = this.zone;
  g.save();
  const lw = big ? 2.4 : 1.8;
  g.fillStyle = this.team === 0 ? 'rgba(224,74,58,.07)' : 'rgba(59,120,224,.07)';
  g.strokeStyle = 'rgba(255,96,72,.92)'; g.lineWidth = lw; g.setLineDash(big ? [8, 5] : [5, 4]);
  g.fillRect(z.x0, z.z0, z.x1 - z.x0, z.z1 - z.z0);
  g.strokeRect(z.x0, z.z0, z.x1 - z.x0, z.z1 - z.z0);
  g.setLineDash([]);
  // 出生点
  const B = window.CAMPUS_BATTLE;
  const sp = (B && B.spawns) || { 0: [[0, 108]], 1: [[0, -24]] };
  for (const [team, col] of [[0, '#e04a3a'], [1, '#3b78e0']]) {
    const pts = sp[String(team)] || sp[team] || [];
    if (!pts.length) continue;
    let cx = 0, cz = 0; for (const p of pts) { cx += p[0]; cz += p[1]; } cx /= pts.length; cz /= pts.length;
    g.beginPath(); g.arc(cx, cz, big ? 5.2 : 3.4, 0, TAU);
    g.fillStyle = col; g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#fff'; g.stroke();
    if (big) {
      g.font = 'bold 8.6px "Microsoft YaHei", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 2.6; g.strokeStyle = '#fffbed'; g.strokeText(_bTeamName(team) + '出生点', cx, cz - 9.5);
      g.fillStyle = col; g.fillText(_bTeamName(team) + '出生点', cx, cz - 9.5);
    }
  }
  // 队友位置
  for (const r of Remotes.map.values()) {
    if (!r.match || r.team !== this.team || !r.alive) continue;
    g.beginPath(); g.arc(r.x, r.z, big ? 4.0 : 3.0, 0, TAU);
    g.fillStyle = '#35c46a'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = '#fff'; g.stroke();
  }
  if (big) {
    g.font = 'bold 8px "Microsoft YaHei", sans-serif'; g.textAlign = 'left'; g.textBaseline = 'top';
    g.lineWidth = 2.6; g.strokeStyle = '#fffbed'; g.strokeText('对战区域 · ' + this.zoneName, z.x0 + 3, z.z0 + 2.5);
    g.fillStyle = '#c8362a'; g.fillText('对战区域 · ' + this.zoneName, z.x0 + 3, z.z0 + 2.5);
  }
  g.restore();
};
