/* =====================================================================
 *  扩展层 04：聊天面板、附近聊天与「临时对话」
 * ===================================================================== */
const Chat = { open: false, tab: 'world', msgs: { world: [], near: [], temp: [] }, unread: 0, temp: null, composing: false };
const CHAT_MAX = 80;

function FE_esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function FE_fmtChatTime(ts) {
  const d = ts ? new Date(ts * 1000) : new Date();
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}
function FE_chatPush(ch, msg) {
  const arr = Chat.msgs[ch];
  arr.push(msg);
  if (arr.length > CHAT_MAX) arr.splice(0, arr.length - CHAT_MAX);
}
function FE_chatSystem(ch, text) { FE_chatPush(ch, { sys: true, m: text }); }

function FE_chatReceive(m) {
  const ch = m.ch === 'temp' ? 'temp' : (m.ch === 'near' ? 'near' : 'world');
  if (ch === 'temp') {
    if (!Chat.temp || Chat.temp.code !== m.room) return;
    Chat.temp.lastActive = Date.now();
  }
  FE_chatPush(ch, { from: m.from, name: m.name || '同学', m: m.m || '', ts: m.ts, me: m.from === Net.id });
  if (m.from !== Net.id) FE_showBubble(m.from, m.m || '', 4.8);
  if (!Chat.open || Chat.tab !== ch) {
    Chat.unread++;
    FE_updateChatBadge();
  } else FE_renderChat(true);
  // 临时对话有新消息时刷新在线面板中的摘要
  if (ch === 'temp' && modal === 'online') FE_updateOnlineUI();
}
function FE_chatJoined(m) {
  const r = m.room || {};
  Chat.temp = { code: r.code, title: r.title || '临时对话', owner: r.owner || 0, ttl: r.ttl || 600000, lastActive: Date.now(), members: m.members || [] };
  Chat.msgs.temp = [];
  for (const h of m.history || []) Chat.msgs.temp.push({ from: h.from, name: h.name || '同学', m: h.m || '', ts: h.ts, me: h.from === Net.id });
  if (!Chat.msgs.temp.length) FE_chatSystem('temp', '临时对话已开启，10 分钟无活动会自动解散');
  Chat.tab = 'temp';
  toast('已进入临时对话「' + Chat.temp.title + '」· 房间号 ' + Chat.temp.code);
  FE_updateChatBadge(); FE_updateOnlineUI();
  if (Chat.open) FE_renderChat(true);
}
function FE_chatPresence(m) {
  if (Chat.temp && m.code === Chat.temp.code) {
    Chat.temp.members = m.members || [];
    Chat.temp.lastActive = Date.now(); Chat.temp.ttl = 600000;
    if (Chat.open) FE_renderChat(false);
  }
  if (modal === 'online') FE_updateOnlineUI();
}
function FE_chatLeft(m) {
  if (Chat.temp && m.code === Chat.temp.code) {
    Chat.temp = null; Chat.msgs.temp = [];
    toast('已离开临时对话');
  }
  FE_updateOnlineUI();
  if (Chat.open) FE_renderChat(true);
}
function FE_chatClosed(m) {
  if (Chat.temp && m.code === Chat.temp.code) {
    Chat.temp = null; Chat.msgs.temp = [];
    const why = m.reason === 'expired' ? '因长时间无活动已自动解散' : (m.reason === 'closed' ? '已被房主关闭' : '已结束');
    toast('临时对话' + why);
  }
  FE_updateOnlineUI();
  if (Chat.open) FE_renderChat(true);
}
function FE_chatSend(text) {
  text = String(text || '').trim();
  if (!text) return false;
  if (!Net.connected) { toast('尚未连接服务器，请先到「联机大厅」连接'); return false; }
  if (Chat.tab === 'temp') {
    if (!Chat.temp) { toast('请先创建或加入一个临时对话'); return false; }
    Net.send({ t: 'chat', ch: 'temp', room: Chat.temp.code, m: text.slice(0, 100) });
  } else {
    Net.send({ t: 'chat', ch: Chat.tab, m: text.slice(0, 100) });
  }
  return true;
}
function FE_chatCreateTemp(title) {
  if (!Net.connected) { toast('尚未连接服务器'); return; }
  Net.send({ t: 'chat_new', title: String(title || '').trim().slice(0, 16) });
}
function FE_chatJoinRoom(code) {
  if (!Net.connected) { toast('尚未连接服务器'); return; }
  code = String(code || '').trim().toUpperCase();
  if (code.length < 4) { toast('请输入 4 位房间号'); return; }
  Net.send({ t: 'chat_join', room: code });
}
function FE_chatLeaveTemp() {
  if (!Net.connected || !Chat.temp) return;
  Net.send({ t: 'chat_leave', room: Chat.temp.code });
}
function FE_tempTtlText() {
  if (!Chat.temp) return '';
  const left = Math.max(0, Chat.temp.ttl - (Date.now() - Chat.temp.lastActive));
  const min = Math.ceil(left / 60000);
  return min + ' 分钟后自动解散';
}
function FE_refreshChatTempTtl() {
  const el = document.querySelector('#chatTempBar .ttl');
  if (el && Chat.temp) el.textContent = FE_tempTtlText();
}

/* 在线大厅里的临时对话列表 */
function FE_renderTempRooms() {
  const box = $('tempRooms'); if (!box) return;
  if (!Net.connected) { box.innerHTML = '<p class="small">连接服务器后可创建或加入临时对话</p>'; return; }
  const rooms = Net.tempRooms || [];
  if (!rooms.length) { box.innerHTML = '<p class="small">暂无进行中的临时对话，创建一个试试吧</p>'; return; }
  let html = '';
  for (const r of rooms) {
    const mine = Chat.temp && Chat.temp.code === r.code;
    const mins = Math.max(1, Math.ceil((r.left || 0) / 60000));
    html += '<div class="trow"><code>' + FE_esc(r.code) + '</code><b>' + FE_esc(r.title) + '</b><span>' + (r.count | 0) + ' 人在聊 · ' + mins + ' 分钟</span>' +
      (mine ? '<button disabled style="opacity:.6">已加入</button>' : '<button data-join="' + FE_esc(r.code) + '">加入</button>') + '</div>';
  }
  box.innerHTML = html;
}
function FE_renderTempRoomsInChat() {
  const rooms = Net.tempRooms || [];
  if (!Net.connected) return '<div class="empty">连接服务器后，就可以创建或加入「临时对话」<br>房间在 10 分钟无活动后会自动解散</div>';
  let html = '<div class="empty" style="margin-bottom:4px">临时对话不会长期保留：闲置 10 分钟或房主离开即解散。</div>';
  if (rooms.length) {
    for (const r of rooms) {
      html += '<div class="trow"><code>' + FE_esc(r.code) + '</code><b>' + FE_esc(r.title) + '</b><span>' + (r.count | 0) + ' 人在聊 · ' + Math.max(1, Math.ceil((r.left || 0) / 60000)) + ' 分钟</span><button data-join="' + FE_esc(r.code) + '">加入</button></div>';
    }
  } else html += '<div class="trow" style="justify-content:center;color:#77769a">当前没有进行中的临时对话，点上方「创建」开一个吧</div>';
  html += '<div class="tempJoinRow"><input id="chatJoinCode" maxlength="4" placeholder="输入 4 位房间号" autocomplete="off"><button id="chatJoinBtn">按房间号加入</button></div>';
  return html;
}

function FE_renderChat(scroll) {
  const panel = $('chatPanel'); if (!panel) return;
  $('chatConn').textContent = Net.connected ? ('已连接 · ' + Net.name) : (Net.connecting ? '连接中…' : '未连接');
  document.querySelectorAll('#chatTabs button').forEach(b => b.classList.toggle('sel', b.dataset.ch === Chat.tab));
  const bar = $('chatTempBar');
  if (Chat.tab === 'temp') {
    bar.hidden = false;
    if (Chat.temp) {
      bar.innerHTML = '<div class="roomHead"><b>' + FE_esc(Chat.temp.title) + '</b><code>' + FE_esc(Chat.temp.code) + '</code><span class="ttl">' + FE_tempTtlText() + '</span><button id="tempLeave">离开</button></div>' +
        '<div class="members">成员：' + FE_esc((Chat.temp.members || []).join('、') || '…') + '</div>';
    } else {
      bar.innerHTML = '<div class="newRow"><input id="tempChatTitle" maxlength="16" placeholder="临时对话名称（可选）" autocomplete="off"><button id="tempChatNew">创建临时对话</button></div>';
    }
  } else bar.hidden = true;
  // 消息区
  const box = $('chatMessages');
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
  if (Chat.tab === 'temp' && !Chat.temp) {
    box.innerHTML = FE_renderTempRoomsInChat();
  } else {
    const arr = Chat.msgs[Chat.tab] || [];
    let html = '';
    if (!arr.length) {
      html = '<div class="empty">' + (Chat.tab === 'world' ? '大厅里还没有人说话，来打个招呼吧！' : (Chat.tab === 'near' ? '附近 45 米内暂时没有消息。' : '还没有消息，说点什么吧。')) + '</div>';
    } else {
      for (const m of arr) {
        if (m.sys) { html += '<div class="cm sys">' + FE_esc(m.m) + '</div>'; continue; }
        html += '<div class="cm' + (m.me ? ' me' : '') + '"><div class="cmh"><b>' + FE_esc(m.name) + '</b><i>' + FE_fmtChatTime(m.ts) + '</i></div><div class="cmt">' + FE_esc(m.m) + '</div></div>';
      }
    }
    box.innerHTML = html;
  }
  if (scroll || nearBottom) box.scrollTop = box.scrollHeight;
  // 输入框
  const inp = $('chatInput'), btn = document.querySelector('#chatForm button');
  const can = Net.connected && (Chat.tab !== 'temp' || !!Chat.temp);
  inp.disabled = !can; btn.disabled = !can;
  inp.placeholder = Chat.tab === 'world' ? '发送到大厅…（Enter 发送）' : (Chat.tab === 'near' ? '对附近 45 米内的人说…' : (Chat.temp ? ('在「' + Chat.temp.title + '」里说…') : '请先创建或加入临时对话'));
  $('chatForm').style.display = (Chat.tab === 'temp' && !Chat.temp) ? 'none' : 'flex';
  FE_updateChatBadge();
}
function FE_updateChatBadge() {
  const el = document.querySelector('#chatBtn .badgeN'); if (!el) return;
  if (Chat.unread > 0) { el.textContent = Chat.unread > 99 ? '99+' : String(Chat.unread); el.classList.add('show'); }
  else { el.classList.remove('show'); }
}
function FE_updateChatHeader() {
  const el = $('chatConn'); if (el) el.textContent = Net.connected ? ('已连接 · ' + Net.name) : (Net.connecting ? '连接中…' : '未连接');
}
function FE_openChat(tab, focusInput) {
  Chat.open = true; $('chatPanel').hidden = false;
  if (tab) Chat.tab = tab;
  Chat.unread = 0;
  FE_renderChat(true);
  if (focusInput && window.innerWidth > 640) setTimeout(() => { try { $('chatInput').focus(); } catch (e) {} }, 30);
  feSfx('ui');
}
function FE_closeChat() {
  Chat.open = false; $('chatPanel').hidden = true;
  try { $('chatInput').blur(); } catch (e) {}
}
function FE_toggleChat(tab) {
  if (Chat.open && (!tab || Chat.tab === tab)) FE_closeChat();
  else FE_openChat(tab || Chat.tab, true);
}
function FE_chatInit() {
  $('chatTabs').addEventListener('click', e => {
    const b = e.target.closest('button[data-ch]'); if (!b) return;
    Chat.tab = b.dataset.ch; Chat.unread = 0; FE_renderChat(true);
  });
  $('chatClose').onclick = FE_closeChat;
  const ci = $('chatInput');
  ci.addEventListener('compositionstart', () => { Chat.composing = true; });
  ci.addEventListener('compositionend', () => { Chat.composing = false; });
  ci.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.isComposing || Chat.composing)) { e.stopPropagation(); } });
  $('chatForm').addEventListener('submit', e => {
    e.preventDefault();
    if (Chat.composing) return;
    const inp = $('chatInput'); const txt = inp.value;
    if (FE_chatSend(txt)) { inp.value = ''; }
    inp.focus();
  });
  $('chatTempBar').addEventListener('click', e => {
    if (e.target.id === 'tempLeave') FE_chatLeaveTemp();
    else if (e.target.id === 'tempChatNew') {
      const t = $('tempChatTitle'); FE_chatCreateTemp(t ? t.value : '');
    }
  });
  $('chatTempBar').addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.id === 'tempChatTitle') { e.preventDefault(); FE_chatCreateTemp(e.target.value); }
  });
  $('chatMessages').addEventListener('click', e => {
    const jb = e.target.closest('[data-join]');
    if (jb) { FE_chatJoinRoom(jb.dataset.join); return; }
    if (e.target.id === 'chatJoinBtn') {
      const inp = $('chatJoinCode'); if (inp) FE_chatJoinRoom(inp.value);
    }
  });
  $('chatMessages').addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.id === 'chatJoinCode') { e.preventDefault(); FE_chatJoinRoom(e.target.value); }
  });
  $('tempRooms').addEventListener('click', e => {
    const b = e.target.closest('[data-join]'); if (b) FE_chatJoinRoom(b.dataset.join);
  });
  $('tempCreate').onclick = () => { const t = $('tempTitle'); FE_chatCreateTemp(t ? t.value : ''); if (t) t.value = ''; };
  $('tempTitle').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); FE_chatCreateTemp(e.target.value); e.target.value = ''; } });
}
