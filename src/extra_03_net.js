/* =====================================================================
 *  扩展层 03：联机客户端、WebSocket 协议、其他玩家角色与名牌气泡
 * ===================================================================== */
const TAG_LAYER = document.getElementById('tagLayer');
const BUBBLE_LAYER = document.getElementById('bubbleLayer');
const Net = {
  ws: null, connected: false, connecting: false, wantConnect: false, autoReconnect: true,
  id: 0, name: '', online: 0, lastAddr: '', lastName: '', retryAt: 0, serverHasBackend: false,
  remotes: new Map(), tempRooms: [], queues: { 1: 0, 3: 0, 5: 0 }, queuedMode: 0, queueInfo: { mode: 0, count: 0, need: 0 },
  lastStateSent: 0, lastStateSig: '', lastMatchStateSent: 0, latency: 0, welcomeCount: 0
};
const FE_REMOTE_COLORS = [0x2e86c1, 0x27ae7a, 0x8e5bd0, 0xd98a2b, 0x27808f, 0xc2557a, 0x4a7fd6, 0xb4553f];

function FE_defaultServerAddr() {
  let saved = '';
  try { saved = localStorage.getItem('sg_server_addr') || ''; } catch (e) {}
  if (saved) return saved;
  if (location.protocol === 'http:' || location.protocol === 'https:') return location.host;
  return '127.0.0.1:8080';
}
function FE_defaultName() {
  let n = '';
  try { n = localStorage.getItem('sg_online_name') || ''; } catch (e) {}
  if (!n) { n = '同学' + Math.floor(100 + Math.random() * 900); try { localStorage.setItem('sg_online_name', n); } catch (e) {} }
  return n;
}
function FE_wsUrl(addr) {
  addr = String(addr || '').trim();
  if (!addr) addr = (location.protocol === 'http:' || location.protocol === 'https:') ? location.host : '127.0.0.1:8080';
  if (/^wss?:\/\//i.test(addr)) {
    // 用户填了完整 ws 地址；若只有主机名则补 /ws
    const m = addr.match(/^(wss?:\/\/[^/]+)(\/.*)?$/i);
    if (m && !m[2]) return m[1] + '/ws';
    return addr;
  }
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  addr = addr.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  if (addr.indexOf('/') < 0) return proto + '//' + addr + '/ws';
  return proto + '//' + addr;
}

Net.connect = function (addr, name, silent) {
  addr = String(addr || FE_defaultServerAddr()).trim();
  name = String(name || FE_defaultName()).trim().slice(0, 12) || FE_defaultName();
  this.lastAddr = addr; this.lastName = name;
  try { localStorage.setItem('sg_server_addr', addr); localStorage.setItem('sg_online_name', name); } catch (e) {}
  if (this.ws) { try { this.ws.onclose = null; this.ws.onerror = null; this.ws.close(); } catch (e) {} this.ws = null; }
  this.wantConnect = true; this.autoReconnect = true; this.connecting = true; this.connected = false;
  FE_updateOnlineUI(); FE_updateChatHeader();
  let ws;
  try { ws = new WebSocket(FE_wsUrl(addr)); } catch (e) { this.connecting = false; toast('服务器地址格式不正确'); FE_updateOnlineUI(); return; }
  this.ws = ws;
  const self = this;
  ws.onopen = () => {
    if (self.ws !== ws) return;
    self.connected = true; self.connecting = false; self.retryAt = 0;
    const fl = (driving ? 1 : 0) | (Combat.armed ? 4 : 0) | (Combat.down ? 8 : 0);
    ws.send(JSON.stringify({ t: 'hello', name: name, x: feRnd(player.x), y: feRnd(player.y), z: feRnd(player.z), yaw: feRnd(yaw), fl, w: Combat.wanted | 0 }));
    FE_updateOnlineUI(); FE_updateChatHeader(); FE_updateQueueUI();
    if (!silent) toast('正在进入联机校园…');
  };
  ws.onmessage = (ev) => {
    if (self.ws !== ws) return;
    let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
    if (!m || !m.t) return;
    try { FE_netMessage(m); } catch (e) { console.error('net message error', m.t, e); }
  };
  ws.onerror = () => {};
  ws.onclose = () => {
    if (self.ws !== ws) return;
    const was = self.connected;
    self.ws = null; self.connected = false; self.connecting = false;
    FE_onNetClosed(was);
  };
};
Net.disconnect = function () {
  this.wantConnect = false; this.autoReconnect = false;
  if (this.ws) { try { this.ws.onclose = null; this.ws.close(); } catch (e) {} }
  this.ws = null; this.connected = false; this.connecting = false;
  FE_onNetClosed(true, true);
};
Net.send = function (obj) {
  if (!this.ws || this.ws.readyState !== 1) return false;
  try { this.ws.send(JSON.stringify(obj)); return true; } catch (e) { return false; }
};
Net.fx = function (kind, pos, dirOrOpts, extra) {
  if (!this.connected) return;
  if (kind === 'shot') {
    this.send({ t: 'fx', k: 'shot', x: feRnd(pos.x), y: feRnd(pos.y), z: feRnd(pos.z), dx: feRnd(dirOrOpts.x), dy: feRnd(dirOrOpts.y), dz: feRnd(dirOrOpts.z), lot: extra | 0 });
  } else if (kind === 'boom') {
    this.send({ t: 'fx', k: 'boom', x: feRnd(pos.x), y: feRnd(pos.y), z: feRnd(pos.z), lot: (dirOrOpts && dirOrOpts.lot) | 0 });
  }
};
Net.sendState = function (force) {
  if (!this.connected || Match.active) return;
  const now = performance.now();
  if (!force && now - this.lastStateSent < 75) return;
  const x = feRnd(player.x), y = feRnd(player.y), z = feRnd(player.z), yw = feRnd(yaw);
  const fl = (driving ? 1 : 0) | ((run > .6 && amount > .4 && !driving) ? 2 : 0) | (Combat.armed ? 4 : 0) | (Combat.down ? 8 : 0);
  const w = Combat.wanted | 0;
  const sig = x + ',' + y + ',' + z + ',' + yw + ',' + fl + ',' + w;
  if (!force && sig === this.lastStateSig && now - this.lastStateSent < 1500) return;
  this.lastStateSent = now; this.lastStateSig = sig;
  this.send({ t: 'state', x, y, z, yaw: yw, fl, w });
};
Net.sendMatchState = function (force) {
  if (!this.connected || !Match.active) return;
  if (Match.state !== 'live' && Match.state !== 'countdown') return;
  const now = performance.now();
  if (!force && now - this.lastMatchStateSent < 55) return;
  this.lastMatchStateSent = now;
  const fl = (Combat.armed === 2 ? 2 : 0) | ((keys.has('KeyF') || Combat.fireBtn) ? 1 : 0);
  this.send({ t: 'mstate', x: feRnd(player.x - ARENA.x), z: feRnd(player.z - ARENA.z), yaw: feRnd(yaw), fl });
};

function FE_onNetClosed(wasConnected, manual) {
  const inMatch = Match.active;
  Net.id = 0; Net.online = 0; Net.queuedMode = 0; Net.queueInfo = { mode: 0, count: 0, need: 0 };
  if (Chat.temp) { Chat.temp = null; Chat.msgs.temp = []; }
  for (const id of [...Net.remotes.keys()]) FE_removeRemote(id);
  if (inMatch) FE_exitMatchLocal(manual ? '已断开连接，返回校园' : '与服务器断开连接，已返回校园', true);
  if (wasConnected && !manual) toast('与服务器断开连接' + (Net.wantConnect && Net.autoReconnect ? '，正在尝试重连…' : ''));
  if (Net.wantConnect && Net.autoReconnect) Net.retryAt = Date.now() + 3500;
  FE_updateOnlineUI(); FE_updateChatHeader(); FE_updateQueueUI(); FE_renderChat();
}

/* ------------------------- 远程玩家角色 ------------------------- */
function FE_colorForId(id) { return FE_REMOTE_COLORS[Math.abs(id | 0) % FE_REMOTE_COLORS.length]; }
function FE_makeRemote(p, opts = {}) {
  if (Net.remotes.has(p.id)) FE_removeRemote(p.id);
  const isMatch = !!opts.match;
  const shirt = isMatch ? ((opts.team === 0) ? 0xd9382f : 0x2f6bd0) : FE_colorForId(p.id);
  const rig = student(true, shirt, Math.random() < .22);
  rig.root.scale.setScalar(isMatch ? 1.03 : 1.0);
  const el = document.createElement('div');
  el.className = 'rtag' + (isMatch ? (' match ' + (opts.team === Match.team ? 'mate' : 'foe')) : '');
  const nm = document.createElement('span'); nm.className = 'rname'; nm.textContent = p.name || '同学';
  const sub = document.createElement('span'); sub.className = 'rsub';
  const hp = document.createElement('i'); hp.className = 'rhp'; const hpb = document.createElement('b'); hp.appendChild(hpb);
  el.appendChild(nm); el.appendChild(sub); el.appendChild(hp);
  TAG_LAYER.appendChild(el);
  const bl = document.createElement('div'); bl.className = 'cbubble'; bl.style.display = 'none';
  BUBBLE_LAYER.appendChild(bl);
  const x = p.x ?? 0, y = p.y ?? 0, z = p.z ?? 0, yw = p.yaw ?? 0;
  const r = {
    id: p.id, name: p.name || '同学', rig, x, y, z, yaw: yw, tx: x, ty: y, tz: z, tyaw: yw, fl: p.fl || 0, w: p.w || 0,
    match: isMatch, team: opts.team ?? -1, slot: opts.slot ?? 0, hp: opts.hp ?? 100, alive: opts.alive !== false,
    phase: Math.random() * 6, amt: 0, run: 0, bubble: '', bubbleUntil: 0, labelEl: el, nameEl: nm, subEl: sub, hpBarEl: hpb, bubbleEl: bl, hitFlash: 0, lastSeen: Date.now()
  };
  rig.root.position.set(x, y, z); rig.root.rotation.y = -yw;
  Net.remotes.set(p.id, r);
  if (isMatch && !r.alive) rig.root.visible = false;
  return r;
}
function FE_recountOnline() {
  if (Match.active) return;
  let n = 1;
  for (const rr of Net.remotes.values()) if (!rr.match) n++;
  Net.online = Math.max(n, Net.welcomeCount ? n : 0);
}
function FE_removeRemote(id) {
  const r = Net.remotes.get(id);
  if (!r) return;
  if (!r.match && !Match.active) FE_recountOnline();
  scene.remove(r.rig.root);
  if (r.labelEl && r.labelEl.parentNode) r.labelEl.parentNode.removeChild(r.labelEl);
  if (r.bubbleEl && r.bubbleEl.parentNode) r.bubbleEl.parentNode.removeChild(r.bubbleEl);
  Net.remotes.delete(id);
}
function FE_clearRemotes(kind) {
  for (const [id, r] of [...Net.remotes.entries()]) {
    if (kind === undefined) FE_removeRemote(id);
    else if (kind === true && r.match) FE_removeRemote(id);
    else if (kind === false && !r.match) FE_removeRemote(id);
  }
}
function FE_addWorldPlayer(p) {
  if (!p || p.id === Net.id) return;
  if (Match.active) return;
  let r = Net.remotes.get(p.id);
  if (r && r.match) { FE_removeRemote(p.id); r = null; }
  if (!r) { r = FE_makeRemote(p, {}); }
  else {
    if (p.name) { r.name = p.name; r.nameEl.textContent = p.name; }
    r.tx = p.x ?? r.tx; r.ty = p.y ?? r.ty; r.tz = p.z ?? r.tz; r.tyaw = p.yaw ?? r.tyaw;
    r.fl = p.fl || 0; r.w = p.w || 0; r.lastSeen = Date.now();
  }
  if (p.x === undefined) { FE_recountOnline(); return; }
  FE_recountOnline();
}
function FE_updateWorldSnapshot(p) {
  if (!p || p[0] === Net.id) return;
  if (Match.active) return;
  let r = Net.remotes.get(p[0]);
  if (!r) { r = FE_makeRemote({ id: p[0], name: '同学' + p[0], x: p[1], y: p[2], z: p[3], yaw: p[4], fl: p[5], w: p[6] }, {}); }
  r.tx = p[1]; r.ty = p[2]; r.tz = p[3]; r.tyaw = p[4]; r.fl = p[5]; r.w = p[6]; r.lastSeen = Date.now();
}

function FE_showBubble(id, text, dur = 4.6) {
  const r = Net.remotes.get(id);
  if (!r) return;
  r.bubble = text; r.bubbleUntil = _F.time + dur;
  r.bubbleEl.textContent = text;
}
function FE_updateRemotes(t, dt) {
  if (!Net.remotes.size) return;
  const hr = $('hud').getBoundingClientRect();
  const cp = camera.position;
  for (const r of Net.remotes.values()) {
    const worldHidden = (r.match && !Match.active) || (!r.match && Match.active);
    if (worldHidden || (r.match && !r.alive)) {
      r.rig.root.visible = false;
      if (r.labelEl) r.labelEl.style.display = 'none';
      if (r.bubbleEl) r.bubbleEl.style.display = 'none';
      continue;
    }
    // 位置/朝向平滑插值
    const dx = r.tx - r.x, dz = r.tz - r.z;
    const speed = Math.hypot(dx, dz) / Math.max(dt, .001);
    const k = 1 - Math.exp(-(r.match ? 18 : 10) * dt);
    r.x = feMix(r.x, r.tx, k); r.y = feMix(r.y, r.ty, k); r.z = feMix(r.z, r.tz, k);
    r.yaw += deltaAngle(r.yaw, r.tyaw) * (1 - Math.exp(-13 * dt));
    const d2 = cp.distanceToSquared(_F.tmpV.set(r.x, r.y, r.z));
    const vis = d2 < 140 * 140 && !airborne;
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
      if (r.fl & 1) { r.amt = feDamp(r.amt, 0, 10, dt); }
      else { r.amt = feDamp(r.amt, speed > .5 ? feClamp(speed / 5, 0, 1) : 0, 10, dt); r.run = feDamp(r.run, feClamp(speed / 8.5, 0, 1), 8, dt); }
      r.phase += dt * (8 + 4 * r.run) * r.amt;
      pose(r.rig, t, r.phase, r.amt, r.run);
      if (r.fl & 8) r.rig.root.rotation.z = feDamp(r.rig.root.rotation.z, -1.45, 6, dt);
      else r.rig.root.rotation.z = 0;
    }
    // 名牌投影
    const pv = _F.tmpV.set(r.x, r.y + (r.match ? 2.08 : 2.04), r.z).project(camera);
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
          // 对手/队友小字
          feSetText(r.subEl, '');
        } else {
          let sub = '';
          if (r.fl & 1) sub = '驾驶中';
          if (r.w > 0) sub += (sub ? ' · ' : '') + '★'.repeat(r.w);
          feSetText(r.subEl, sub);
        }
      } else r.labelEl.style.display = 'none';
    }
    // 聊天气泡
    if (r.bubble && t < r.bubbleUntil && on) {
      const bp = _F.tmpV2.set(r.x, r.y + 2.62, r.z).project(camera);
      const bx = (bp.x + 1) * .5 * window.innerWidth - hr.left, by = (1 - bp.y) * .5 * window.innerHeight - hr.top;
      r.bubbleEl.style.display = 'block';
      r.bubbleEl.style.transform = 'translate3d(' + bx.toFixed(1) + 'px,' + by.toFixed(1) + 'px,0) translate(-50%,-100%)';
    } else if (r.bubbleEl && r.bubbleEl.style.display !== 'none') r.bubbleEl.style.display = 'none';
  }
}

/* ------------------------- 来自服务器的特效 ------------------------- */
function FE_remoteFx(m) {
  const pos = new T.Vector3(+m.x || 0, +m.y || 0, +m.z || 0);
  const dist = camera.position.distanceTo(pos);
  if (m.k === 'shot') {
    const dir = new T.Vector3(+m.dx || 0, +m.dy || 0, +m.dz || 0);
    if (dir.lengthSq() < 1e-6) return;
    dir.normalize();
    const rocket = m.lot === 2;
    feFxTracer(pos, pos.clone().addScaledVector(dir, rocket ? 40 : 26), rocket ? 0xffb45c : 0xffec9a, rocket ? .12 : .08);
    feFxMuzzle(pos, rocket ? 1.4 : .95);
    if (dist < 60) feSfx(rocket ? 'rocket' : 'rifle');
  } else if (m.k === 'boom') {
    feFxExplosion(pos, { scale: Match.active ? .85 : .95, floor: Match.active ? ARENA.y : null, light: dist < 80 });
    if (dist < 120) feSfx('remoteBoom');
    if (dist < 50) feSetShake(.28 * (1 - dist / 50));
  }
}

/* ------------------------- 协议分发 ------------------------- */
function FE_onWorldJoin(m) {
  const wasInMatch = Match.active;
  Net.id = m.id; Net.name = m.name || Net.name; Net.online = m.online || 0; Net.welcomeCount++;
  FE_RESTORE_SEC = (m.restoreMs || 60000) / 1000;
  if (m.queues) Net.queues = { 1: m.queues['1'] | 0, 3: m.queues['3'] | 0, 5: m.queues['5'] | 0 };
  Net.lastStateSent = 0; Net.lastStateSig = '';
  if (wasInMatch) FE_exitMatchLocal(null, true);
  Net.queuedMode = 0;
  FE_clearRemotes();
  for (const p of m.players || []) FE_addWorldPlayer(p);
  FE_syncDestroyedFromServer(m.destroyed || []);
  if (m.tempRooms) { Net.tempRooms = m.tempRooms; FE_renderTempRooms(); }
  FE_updateOnlineUI(); FE_updateChatHeader(); FE_updateQueueUI(); FE_renderChat();
  if (wasInMatch) toast('已返回校园 · 当前在线 ' + Net.online + ' 人');
  else toast('已联机 · 当前在线 ' + Net.online + ' 人');
  Net.sendState(true);
}
function FE_netMessage(m) {
  switch (m.t) {
    case 'welcome': case 'world_join': FE_onWorldJoin(m); break;
    case 'join': if (!Match.active) FE_addWorldPlayer(m.p); FE_updateOnlineUI(); break;
    case 'leave': if (m.id !== Net.id) FE_removeRemote(m.id); FE_updateOnlineUI(); break;
    case 'snap': for (const p of m.p || []) FE_updateWorldSnapshot(p); break;
    case 'destroy': FE_applyServerDestroy(m.lot | 0, m.left | 0, m.by || '', false); break;
    case 'restore': { const lot = lots[m.lot | 0]; if (lot) FE_restoreLot(lot, false); break; }
    case 'fx': FE_remoteFx(m); break;
    case 'chat': FE_chatReceive(m); break;
    case 'chat_rooms': Net.tempRooms = m.rooms || []; FE_renderTempRooms(); FE_renderChat(); break;
    case 'chat_joined': FE_chatJoined(m); break;
    case 'chat_presence': FE_chatPresence(m); break;
    case 'chat_left': FE_chatLeft(m); break;
    case 'chat_closed': FE_chatClosed(m); break;
    case 'err': toast(m.msg || '操作失败'); break;
    case 'queued': Net.queuedMode = m.mode | 0; Net.queueInfo = { mode: m.mode | 0, count: m.count | 0, need: m.need | 0 }; FE_updateQueueUI(); FE_updateOnlineUI(); break;
    case 'unqueued': Net.queuedMode = 0; Net.queueInfo = { mode: 0, count: 0, need: 0 }; FE_updateQueueUI(); FE_updateOnlineUI(); break;
    case 'queues': Net.queues = { 1: m.q1 | 0, 3: m.q3 | 0, 5: m.q5 | 0 }; FE_updateQueueUI(); FE_updateOnlineUI(); break;
    case 'pong': Net.latency = Math.max(0, Date.now() - (m.ts || Date.now())); break;
    case 'match_start': case 'match_go': case 'msnap': case 'mstat': case 'mhurt': case 'mkill': case 'mspawn': case 'mend': case 'mleave':
      FE_matchMessage(m); break;
  }
}

/* 心跳与断线重连（独立于游戏帧，输入框聚焦时也能工作） */
setInterval(() => {
  if (Net.ws && Net.ws.readyState === 1) Net.send({ t: 'ping', ts: Date.now() });
}, 6000);
setInterval(() => {
  if (Net.wantConnect && !Net.connected && !Net.connecting && Date.now() > Net.retryAt) {
    Net.connect(Net.lastAddr, Net.lastName, true);
  }
}, 1500);
function FE_netAutoInit() {
  $('serverAddr').value = FE_defaultServerAddr();
  $('playerName').value = FE_defaultName();
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    // 同源探测后端 /healthz，确认是本项目的 C 后端后再自动连接
    fetch('/healthz', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
      if (j && j.ok) {
        Net.serverHasBackend = true;
        if (!Net.wantConnect) Net.connect(location.host, $('playerName').value || FE_defaultName(), true);
      } else FE_updateOnlineUI();
    }).catch(() => FE_updateOnlineUI());
  } else FE_updateOnlineUI();
}
