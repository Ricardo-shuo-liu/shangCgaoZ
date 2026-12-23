/* =====================================================================
 * 聊天与临时对话：大厅 / 附近 45 米 / 限时临时房间
 * ===================================================================== */
'use strict';
const Chat = {
  open: false, tab: 'world', msgs: { world: [], near: [], temp: [] }, unread: 0, temp: null, composing: false, max: 80
};

Chat.esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
};
Chat.fmtTime = function (ts) {
  const d = ts ? new Date(ts * 1000) : new Date();
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
};
Chat.push = function (ch, msg) {
  const arr = this.msgs[ch]; arr.push(msg);
  if (arr.length > this.max) arr.splice(0, arr.length - this.max);
};
Chat.reset = function () {
  this.temp = null; this.msgs.temp = []; this.unread = 0; this.updateBadge();
  if (this.open) this.render(true);
};

Chat.receive = function (m) {
  const ch = m.ch === 'temp' ? 'temp' : (m.ch === 'near' ? 'near' : 'world');
  if (ch === 'temp') {
    if (!this.temp || this.temp.code !== m.room) return;
    this.temp.lastActive = Date.now();
  }
  this.push(ch, { from: m.from, name: m.name || '同学', m: m.m || '', ts: m.ts, me: m.from === Net.id });
  if (m.from !== Net.id) Remotes.showBubble(m.from, m.m || '', 4.8);
  if (!this.open || this.tab !== ch) { this.unread++; this.updateBadge(); }
  else this.render(true);
  if (ch === 'temp' && modal === 'online') UI.updateOnlineUI();
};
Chat.joined = function (m) {
  const r = m.room || {};
  this.temp = { code: r.code, title: r.title || '临时对话', owner: r.owner || 0, ttl: r.ttl || 600000, lastActive: Date.now(), members: m.members || [] };
  this.msgs.temp = [];
  for (const h of m.history || []) this.msgs.temp.push({ from: h.from, name: h.name || '同学', m: h.m || '', ts: h.ts, me: h.from === Net.id });
  if (!this.msgs.temp.length) this.msgs.temp.push({ sys: true, m: '临时对话已开启，10 分钟无活动会自动解散' });
  this.tab = 'temp';
  toast('已进入临时对话「' + this.temp.title + '」· 房间号 ' + this.temp.code);
  this.updateBadge(); UI.updateOnlineUI();
  if (this.open) this.render(true);
};
Chat.presence = function (m) {
  if (this.temp && m.code === this.temp.code) {
    this.temp.members = m.members || []; this.temp.lastActive = Date.now(); this.temp.ttl = 600000;
    if (this.open) this.render(false);
  }
  if (modal === 'online') UI.updateOnlineUI();
};
Chat.left = function (m) {
  if (this.temp && m.code === this.temp.code) { this.temp = null; this.msgs.temp = []; toast('已离开临时对话'); }
  UI.updateOnlineUI(); if (this.open) this.render(true);
};
Chat.closed = function (m) {
  if (this.temp && m.code === this.temp.code) {
    this.temp = null; this.msgs.temp = [];
    const why = m.reason === 'expired' ? '因长时间无活动已自动解散' : (m.reason === 'closed' ? '已被房主关闭' : '已结束');
    toast('临时对话' + why);
  }
  UI.updateOnlineUI(); if (this.open) this.render(true);
};
Chat.send = function (text) {
  text = String(text || '').trim();
  if (!text) return false;
  if (!Net.connected) { toast('尚未连接服务器，请先到「联机」或「对战」面板连接'); return false; }
  if (this.tab === 'temp') {
    if (!this.temp) { toast('请先创建或加入一个临时对话'); return false; }
    Net.send({ t: 'chat', ch: 'temp', room: this.temp.code, m: text.slice(0, 100) });
  } else Net.send({ t: 'chat', ch: this.tab, m: text.slice(0, 100) });
  return true;
};
Chat.createTemp = function (title) {
  if (!Net.connected) { toast('尚未连接服务器'); return; }
  Net.send({ t: 'chat_new', title: String(title || '').trim().slice(0, 16) });
};
Chat.joinRoom = function (code) {
  if (!Net.connected) { toast('尚未连接服务器'); return; }
  code = String(code || '').trim().toUpperCase();
  if (code.length < 4) { toast('请输入 4 位房间号'); return; }
  Net.send({ t: 'chat_join', room: code });
};
Chat.leaveTemp = function () { if (Net.connected && this.temp) Net.send({ t: 'chat_leave', room: this.temp.code }); };
Chat.ttlText = function () {
  if (!this.temp) return '';
  const left = Math.max(0, this.temp.ttl - (Date.now() - this.temp.lastActive));
  return Math.ceil(left / 60000) + ' 分钟后自动解散';
};
Chat.refreshTtl = function () {
  const el = document.querySelector('#chatTempBar .ttl');
  if (el && this.temp) el.textContent = this.ttlText();
};

Chat.renderTempRooms = function () {
  const box = $('tempRooms'); if (!box) return;
  if (!Net.connected) { box.innerHTML = '<p class="small">连接服务器后可创建或加入临时对话</p>'; return; }
  const rooms = Net.tempRooms || [];
  if (!rooms.length) { box.innerHTML = '<p class="small">暂无进行中的临时对话，创建一个试试吧</p>'; return; }
  let html = '';
  for (const r of rooms) {
    const mine = this.temp && this.temp.code === r.code;
    const mins = Math.max(1, Math.ceil((r.left || 0) / 60000));
    html += '<div class="trow"><code>' + this.esc(r.code) + '</code><b>' + this.esc(r.title) + '</b><span>' + (r.count | 0) + ' 人在聊 · ' + mins + ' 分钟</span>' +
      (mine ? '<button disabled style="opacity:.6">已加入</button>' : '<button data-join="' + this.esc(r.code) + '">加入</button>') + '</div>';
  }
  box.innerHTML = html;
};
Chat.renderTempRoomsInChat = function () {
  const rooms = Net.tempRooms || [];
  if (!Net.connected) return '<div class="empty">连接服务器后，就可以创建或加入「临时对话」<br>房间在 10 分钟无活动后会自动解散</div>';
  let html = '<div class="empty" style="margin-bottom:4px">临时对话不会长期保留：闲置 10 分钟或房主离开即解散。</div>';
  if (rooms.length) {
    for (const r of rooms) {
      html += '<div class="trow"><code>' + this.esc(r.code) + '</code><b>' + this.esc(r.title) + '</b><span>' + (r.count | 0) + ' 人在聊 · ' + Math.max(1, Math.ceil((r.left || 0) / 60000)) + ' 分钟</span><button data-join="' + this.esc(r.code) + '">加入</button></div>';
    }
  } else html += '<div class="trow" style="justify-content:center;color:#77769a">当前没有进行中的临时对话，点上方「创建」开一个吧</div>';
  html += '<div class="tempJoinRow"><input id="chatJoinCode" maxlength="4" placeholder="输入 4 位房间号" autocomplete="off"><button id="chatJoinBtn">按房间号加入</button></div>';
  return html;
};

Chat.render = function (scroll) {
  const panel = $('chatPanel'); if (!panel) return;
  $('chatConn').textContent = Net.connected ? ('已连接 · ' + Net.name) : (Net.connecting ? '连接中…' : '未连接');
  document.querySelectorAll('#chatTabs button').forEach(b => b.classList.toggle('sel', b.dataset.ch === this.tab));
  const bar = $('chatTempBar');
  if (this.tab === 'temp') {
    bar.hidden = false;
    if (this.temp) {
      bar.innerHTML = '<div class="roomHead"><b>' + this.esc(this.temp.title) + '</b><code>' + this.esc(this.temp.code) + '</code><span class="ttl">' + this.ttlText() + '</span><button id="tempLeave">离开</button></div>' +
        '<div class="members">成员：' + this.esc((this.temp.members || []).join('、') || '…') + '</div>';
    } else {
      bar.innerHTML = '<div class="newRow"><input id="tempChatTitle" maxlength="16" placeholder="临时对话名称（可选）" autocomplete="off"><button id="tempChatNew">创建临时对话</button></div>';
    }
  } else bar.hidden = true;
  const box = $('chatMessages');
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
  if (this.tab === 'temp' && !this.temp) box.innerHTML = this.renderTempRoomsInChat();
  else {
    const arr = this.msgs[this.tab] || [];
    let html = '';
    if (!arr.length) html = '<div class="empty">' + (this.tab === 'world' ? '大厅里还没有人说话，来打个招呼吧！' : (this.tab === 'near' ? '附近 45 米内暂时没有消息。' : '还没有消息，说点什么吧。')) + '</div>';
    else for (const m of arr) {
      if (m.sys) { html += '<div class="cm sys">' + this.esc(m.m) + '</div>'; continue; }
      html += '<div class="cm' + (m.me ? ' me' : '') + '"><div class="cmh"><b>' + this.esc(m.name) + '</b><i>' + this.fmtTime(m.ts) + '</i></div><div class="cmt">' + this.esc(m.m) + '</div></div>';
    }
    box.innerHTML = html;
  }
  if (scroll || nearBottom) box.scrollTop = box.scrollHeight;
  const inp = $('chatInput'), btn = document.querySelector('#chatForm button');
  const can = Net.connected && (this.tab !== 'temp' || !!this.temp);
  inp.disabled = !can; btn.disabled = !can;
  inp.placeholder = this.tab === 'world' ? '发送到大厅…（Enter 发送）' : (this.tab === 'near' ? '对附近 45 米内的人说…' : (this.temp ? ('在「' + this.temp.title + '」里说…') : '请先创建或加入临时对话'));
  $('chatForm').style.display = (this.tab === 'temp' && !this.temp) ? 'none' : 'flex';
  this.updateBadge();
};
Chat.updateBadge = function () {
  const el = document.querySelector('#chatBtn .badgeN'); if (!el) return;
  if (this.unread > 0) { el.textContent = this.unread > 99 ? '99+' : String(this.unread); el.classList.add('show'); }
  else el.classList.remove('show');
};
Chat.openPanel = function (tab, focusInput) {
  try { if (typeof clearKeys === 'function') clearKeys(); } catch (e) {}
  this.open = true; $('chatPanel').hidden = false;
  if (tab) this.tab = tab;
  this.unread = 0;
  this.render(true);
  if (focusInput && window.innerWidth > 640) setTimeout(() => { try { $('chatInput').focus(); } catch (e) {} }, 30);
};
Chat.close = function () {
  this.open = false; $('chatPanel').hidden = true;
  try { $('chatInput').blur(); } catch (e) {}
};
Chat.toggle = function (tab) {
  if (this.open && (!tab || this.tab === tab)) this.close();
  else this.openPanel(tab || this.tab, true);
};

Chat.init = function () {
  $('chatTabs').addEventListener('click', e => {
    const b = e.target.closest('button[data-ch]'); if (!b) return;
    this.tab = b.dataset.ch; this.unread = 0; this.render(true);
  });
  $('chatClose').onclick = () => this.close();
  const ci = $('chatInput');
  ci.addEventListener('compositionstart', () => { this.composing = true; });
  ci.addEventListener('compositionend', () => { this.composing = false; });
  ci.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.isComposing || this.composing)) e.stopPropagation(); });
  $('chatForm').addEventListener('submit', e => {
    e.preventDefault();
    if (this.composing) return;
    const inp = $('chatInput');
    if (this.send(inp.value)) inp.value = '';
    inp.focus();
  });
  $('chatTempBar').addEventListener('click', e => {
    if (e.target.id === 'tempLeave') this.leaveTemp();
    else if (e.target.id === 'tempChatNew') { const t = $('tempChatTitle'); this.createTemp(t ? t.value : ''); }
  });
  $('chatTempBar').addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.id === 'tempChatTitle') { e.preventDefault(); this.createTemp(e.target.value); }
  });
  $('chatMessages').addEventListener('click', e => {
    const jb = e.target.closest('[data-join]');
    if (jb) { this.joinRoom(jb.dataset.join); return; }
    if (e.target.id === 'chatJoinBtn') { const inp = $('chatJoinCode'); if (inp) this.joinRoom(inp.value); }
  });
  $('chatMessages').addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.id === 'chatJoinCode') { e.preventDefault(); this.joinRoom(e.target.value); }
  });
  $('tempRooms').addEventListener('click', e => {
    const b = e.target.closest('[data-join]'); if (b) this.joinRoom(b.dataset.join);
  });
  $('tempCreate').onclick = () => { const t = $('tempTitle'); this.createTemp(t ? t.value : ''); if (t) t.value = ''; };
  $('tempTitle').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); this.createTemp(e.target.value); e.target.value = ''; } });
};
