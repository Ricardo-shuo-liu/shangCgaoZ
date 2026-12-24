/* =====================================================================
 * 联机网络层：WebSocket 连接、协议分发、状态上报、心跳与断线重连
 * 协议：JSON 文本帧；世界坐标与校园地图一致；漫游与对战分频道隔离
 * ===================================================================== */
'use strict';
const Net = {
  ws: null, connected: false, connecting: false, wantConnect: false, autoReconnect: true,
  id: 0, name: '', online: 0, lastAddr: '', lastName: '', retryAt: 0, serverHasBackend: false,
  tempRooms: [], queues: { 1: 0, 3: 0, 5: 0 }, queuedMode: 0, queueInfo: { mode: 0, count: 0, need: 0 },
  sentStateAt: 0, lastSig: '', sentMatchAt: 0, latency: 0, welcomeCount: 0, repairMs: 10000, zone: null
};

Net.defaultAddr = function () {
  let saved = '';
  try { saved = localStorage.getItem('sg_server_addr') || ''; } catch (e) {}
  if (saved) return saved;
  if (location.protocol === 'http:' || location.protocol === 'https:') return location.host;
  return '127.0.0.1:8080';
};
Net.defaultName = function () {
  let n = '';
  try { n = localStorage.getItem('sg_online_name') || ''; } catch (e) {}
  if (!n) { n = '同学' + Math.floor(100 + Math.random() * 900); try { localStorage.setItem('sg_online_name', n); } catch (e) {} }
  return n;
};
Net.wsUrl = function (addr) {
  addr = String(addr || '').trim();
  if (!addr) addr = (location.protocol === 'http:' || location.protocol === 'https:') ? location.host : '127.0.0.1:8080';
  if (/^wss?:\/\//i.test(addr)) {
    const m = addr.match(/^(wss?:\/\/[^/]+)(\/.*)?$/i);
    if (m && !m[2]) return m[1] + '/ws';
    return addr;
  }
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  addr = addr.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  if (addr.indexOf('/') < 0) return proto + '//' + addr + '/ws';
  return proto + '//' + addr;
};

Net.connect = function (addr, name, silent) {
  addr = String(addr || Net.defaultAddr()).trim();
  name = String(name || Net.defaultName()).trim().slice(0, 12) || Net.defaultName();
  this.lastAddr = addr; this.lastName = name;
  try { localStorage.setItem('sg_server_addr', addr); localStorage.setItem('sg_online_name', name); } catch (e) {}
  if (this.ws) { try { this.ws.onclose = null; this.ws.onerror = null; this.ws.close(); } catch (e) {} this.ws = null; }
  this.wantConnect = true; this.autoReconnect = true; this.connecting = true; this.connected = false;
  UI.updateOnlineUI(); UI.updateChatHeader();
  let ws;
  try { ws = new WebSocket(Net.wsUrl(addr)); } catch (e) { this.connecting = false; toast('服务器地址格式不正确'); UI.updateOnlineUI(); return; }
  this.ws = ws;
  ws.onopen = () => {
    if (Net.ws !== ws) return;
    Net.connected = true; Net.connecting = false; Net.retryAt = 0;
    const fl = (driving ? 1 : 0) | (Combat.armed ? 4 : 0) | (Wanted.down ? 8 : 0) | (hero.female ? 16 : 0);
    const ti = (typeof Characters !== 'undefined' && Characters.title) ? Characters.title() : '';
    ws.send(JSON.stringify({ t: 'hello', name, ti, x: feRnd(player.x), y: feRnd(player.y), z: feRnd(player.z), yaw: feRnd(yaw), fl, w: Wanted.level | 0, wp: Combat.armed | 0 }));
    UI.updateOnlineUI(); UI.updateChatHeader(); UI.updateQueueUI();
    if (!silent) toast('正在进入联机校园…');
  };
  ws.onmessage = (ev) => {
    if (Net.ws !== ws) return;
    let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
    if (!m || !m.t) return;
    try { Net.onMessage(m); } catch (e) { console.error('net message error', m.t, e); }
  };
  ws.onerror = () => {};
  ws.onclose = () => {
    if (Net.ws !== ws) return;
    const was = Net.connected;
    Net.ws = null; Net.connected = false; Net.connecting = false;
    Net.onClosed(was);
  };
};
Net.disconnect = function () {
  this.wantConnect = false; this.autoReconnect = false;
  if (this.ws) { try { this.ws.onclose = null; this.ws.close(); } catch (e) {} }
  this.ws = null; this.connected = false; this.connecting = false;
  this.onClosed(true, true);
};
Net.send = function (obj) {
  if (!this.ws || this.ws.readyState !== 1) return false;
  try { this.ws.send(JSON.stringify(obj)); return true; } catch (e) { return false; }
};
Net.onClosed = function (wasConnected, manual) {
  const inBattle = Battle.active;
  Net.id = 0; Net.online = 0; Net.queuedMode = 0; Net.queueInfo = { mode: 0, count: 0, need: 0 };
  Chat.reset();
  Remotes.clear();
  if (typeof RemoteEntities !== 'undefined') RemoteEntities.clear();
  if (inBattle) Battle.exit(manual ? '已断开连接，返回校园' : '与服务器断开连接，已返回校园', true);
  if (wasConnected && !manual) toast('与服务器断开连接' + (Net.wantConnect && Net.autoReconnect ? '，正在尝试重连…' : ''));
  if (Net.wantConnect && Net.autoReconnect) Net.retryAt = Date.now() + 3500;
  UI.updateOnlineUI(); UI.updateChatHeader(); UI.updateQueueUI(); UI.updateBattleUI(); Chat.render();
};

Net.onWorldJoin = function (m) {
  const wasInBattle = Battle.active;
  Net.id = m.id; Net.name = m.name || Net.name; Net.title = m.ti || ''; Net.online = m.online || 0; Net.welcomeCount++;
  Net.repairMs = m.repairMs || 10000; Net.zone = m.zone || null;
  if (m.queues) Net.queues = { 1: m.queues['1'] | 0, 3: m.queues['3'] | 0, 5: m.queues['5'] | 0 };
  Net.sentStateAt = 0; Net.lastSig = '';
  if (wasInBattle) Battle.exit(null, true);
  Net.queuedMode = 0;
  Remotes.clear();
  if (typeof RemoteEntities !== 'undefined') RemoteEntities.apply(m.ents || []);
  for (const p of m.players || []) Remotes.addWorldPlayer(p);
  Destruction.applyServerSnapshot(m.damaged || []);
  if (m.tempRooms) { Net.tempRooms = m.tempRooms; Chat.renderTempRooms(); }
  UI.updateOnlineUI(); UI.updateBattleUI(); UI.updateChatHeader(); UI.updateQueueUI(); Chat.render();
  Remotes.recountOnline();
  if (wasInBattle) toast('已返回校园 · 当前在线 ' + Net.online + ' 人');
  else toast('已联机 · 当前在线 ' + Net.online + ' 人');
  Net.sendState(true);
};

Net.onMessage = function (m) {
  switch (m.t) {
    case 'welcome': case 'world_join': Net.onWorldJoin(m); break;
    case 'join': if (!Battle.active) Remotes.addWorldPlayer(m.p); UI.updateOnlineUI(); break;
    case 'leave': if (m.id !== Net.id) Remotes.remove(m.id); UI.updateOnlineUI(); break;
    case 'snap': if (!Battle.active) for (const p of m.p || []) Remotes.updateWorldSnapshot(p); break;
    case 'damage': Destruction.onServerDamage(m); break;
    case 'repair': Destruction.onServerRepair(m); break;
    case 'fx': Remotes.onRemoteFx(m); break;
    case 'ents': if (typeof RemoteEntities !== 'undefined' && !Battle.active) RemoteEntities.apply(m.e); break;
    case 'ehit': if (typeof Wanted !== 'undefined' && Wanted.damageByUid) Wanted.damageByUid(m.uid >>> 0, m.d); break;
    case 'chat': Chat.receive(m); break;
    case 'chat_rooms': Net.tempRooms = m.rooms || []; Chat.renderTempRooms(); Chat.render(); UI.updateOnlineUI(); break;
    case 'chat_joined': Chat.joined(m); break;
    case 'chat_presence': Chat.presence(m); break;
    case 'chat_left': Chat.left(m); break;
    case 'chat_closed': Chat.closed(m); break;
    case 'err': toast(m.msg || '操作失败'); break;
    case 'queued': Net.queuedMode = m.mode | 0; Net.queueInfo = { mode: m.mode | 0, count: m.count | 0, need: m.need | 0 }; UI.updateQueueUI(); UI.updateBattleUI(); UI.updateOnlineUI(); break;
    case 'unqueued': Net.queuedMode = 0; Net.queueInfo = { mode: 0, count: 0, need: 0 }; UI.updateQueueUI(); UI.updateBattleUI(); UI.updateOnlineUI(); break;
    case 'queues': Net.queues = { 1: m.q1 | 0, 3: m.q3 | 0, 5: m.q5 | 0 }; UI.updateQueueUI(); UI.updateBattleUI(); UI.updateOnlineUI(); break;
    case 'pong': Net.latency = Math.max(0, Date.now() - (m.ts || Date.now())); break;
    case 'match_start': case 'match_go': case 'msnap': case 'mstat': case 'mhurt': case 'mkill': case 'mspawn': case 'mblast': case 'mend': case 'mleave':
      Battle.onMessage(m); break;
  }
};

Net.fx = function (kind, pos, dirOrOpts, weapon) {
  if (!this.connected) return;
  if (kind === 'shot' || kind === 'muzzle') {
    const d = dirOrOpts || { x: 0, y: 0, z: -1 };
    this.send({ t: 'fx', k: kind, x: feRnd(pos.x), y: feRnd(pos.y), z: feRnd(pos.z), dx: feRnd(d.x), dy: feRnd(d.y), dz: feRnd(d.z), w: weapon | 0 });
  } else if (kind === 'boom') {
    this.send({ t: 'fx', k: 'boom', x: feRnd(pos.x), y: feRnd(pos.y), z: feRnd(pos.z), w: weapon | 2 });
  }
};
Net.sendState = function (force) {
  if (!this.connected || Battle.active) return;
  const now = performance.now();
  if (!force && now - this.sentStateAt < 75) return;
  const x = feRnd(player.x), y = feRnd(player.y), z = feRnd(player.z), yw = feRnd(yaw);
  const fl = (driving ? 1 : 0) | ((run > .6 && amount > .4 && !driving) ? 2 : 0) | (Combat.armed ? 4 : 0) | (Wanted.down ? 8 : 0) | (hero.female ? 16 : 0);
  const w = Wanted.level | 0, wp = Combat.armed | 0;
  const sig = x + ',' + y + ',' + z + ',' + yw + ',' + fl + ',' + w + ',' + wp;
  if (!force && sig === this.lastSig && now - this.sentStateAt < 1500) return;
  this.sentStateAt = now; this.lastSig = sig;
  this.send({ t: 'state', x, y, z, yaw: yw, fl, w, wp });
  if (typeof RemoteEntities !== 'undefined') RemoteEntities.syncLocal(force);
};
Net.sendMatchState = function (force) {
  if (!this.connected || !Battle.active) return;
  if (Battle.state !== 'live' && Battle.state !== 'countdown') return;
  const now = performance.now();
  if (!force && now - this.sentMatchAt < 55) return;
  this.sentMatchAt = now;
  const fl = ((keys.has('KeyF') || Combat.fireBtn) ? 1 : 0) | (hero.female ? 16 : 0);
  this.send({ t: 'mstate', x: feRnd(player.x), y: feRnd(player.y), z: feRnd(player.z), yaw: feRnd(yaw), fl, wp: Combat.armed | 0 });
};

setInterval(() => { if (Net.ws && Net.ws.readyState === 1) Net.send({ t: 'ping', ts: Date.now() }); }, 6000);
setInterval(() => {
  if (Net.wantConnect && !Net.connected && !Net.connecting && Date.now() > Net.retryAt) Net.connect(Net.lastAddr, Net.lastName, true);
}, 1500);
Net.autoInit = function () {
  $('serverAddr').value = Net.defaultAddr();
  $('playerName').value = Net.defaultName();
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    fetch('/healthz', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
      if (j && j.ok) {
        Net.serverHasBackend = true;
        if (!Net.wantConnect) Net.connect(location.host, $('playerName').value || Net.defaultName(), true);
      } else UI.updateOnlineUI();
    }).catch(() => UI.updateOnlineUI());
  } else UI.updateOnlineUI();
};
