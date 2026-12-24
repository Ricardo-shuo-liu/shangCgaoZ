/* =====================================================================
 *  扩展层 06：界面绑定、状态栏、联机大厅与游戏主循环钩子
 * ===================================================================== */
let _feStarCache = -1, _feHealthCache = -1, _feOnlineListHtml = '';

/* ------------------------- 状态栏：通缉星级 + 生命 ------------------------- */
function FE_refreshStatusUI() {
  const inM = Match.active;
  const hp = inM ? Match.myHp : Combat.hp;
  const show = inM || Combat.wanted > 0 || Combat.armed > 0 || hp < Combat.maxHp - .5 || Combat.down;
  const bar = $('statusBar'); if (!bar) return;
  if (bar.hidden === show) bar.hidden = !show;
  document.body.classList.toggle('has-status', !!show);
  const wb = $('wantedBox');
  const showW = !inM && Combat.wanted > 0;
  if (wb.hidden === showW) wb.hidden = !showW;
  const w = Combat.wanted | 0;
  if (showW && w !== _feStarCache) {
    _feStarCache = w;
    let s = '';
    for (let i = 0; i < 5; i++) s += i < w ? '★' : '<span class="off">★</span>';
    $('wantedStars').innerHTML = s;
  }
  const hpc = Math.max(0, Math.ceil(hp));
  if (hpc !== _feHealthCache) {
    _feHealthCache = hpc;
    $('healthTxt').textContent = String(hpc);
    const fill = $('healthFill'), pct = feClamp(hp / Combat.maxHp, 0, 1);
    fill.style.transform = 'scaleX(' + pct + ')';
    fill.classList.toggle('low', pct <= .3);
    fill.classList.toggle('mid', pct > .3 && pct <= .6);
  }
}

/* ------------------------- 联机大厅界面 ------------------------- */
function FE_updateOnlineUI() {
  const ob = $('online');
  if (ob) {
    const queued = !!(Net.queuedMode && !Match.active);
    ob.classList.toggle('on', Net.connected && !queued);
    ob.classList.toggle('busy', Net.connecting);
    ob.classList.toggle('queued', queued);
    ob.title = queued ? ('正在匹配 ' + Net.queuedMode + 'v' + Net.queuedMode + '，点击打开联机大厅') : (Net.connected ? ('已联机 · 在线 ' + Net.online + ' 人') : '联机大厅');
    const sp = ob.querySelector('span:last-child'); if (sp) feSetText(sp, queued ? '匹配中' : (Net.connecting ? '连接中' : '联机'));
  }
  const dot = $('connDot'), st = $('connState'), on = $('connOnline');
  if (dot) {
    dot.classList.toggle('on', Net.connected);
    dot.classList.toggle('busy', !Net.connected && Net.connecting);
    feSetText(st, Net.connected ? ('已连接 · ' + Net.name + ' #' + Net.id) : (Net.connecting ? '正在连接…' : '未连接'));
    feSetText(on, Net.connected ? ('在线 ' + Net.online + ' 人' + (Net.latency ? ' · 延迟 ' + Net.latency + ' ms' : '')) : '');
  }
  const cb = $('connectBtn'), db = $('disconnectBtn');
  if (cb) cb.textContent = Net.connected ? '重新连接' : (Net.connecting ? '连接中…' : '连接');
  if (db) db.hidden = !(Net.connected || Net.connecting);
  const hint = $('connHint');
  if (hint) {
    if (location.protocol === 'file:') hint.textContent = '本地双击打开时不会自动联机：请先启动 C 后端（server/campus_server），再填写地址（如 127.0.0.1:8080）。';
    else if (Net.serverHasBackend) hint.textContent = '已检测到本站 C 后端 /healthz，会自动连接；也可以修改服务器地址后重新连接。';
    else hint.textContent = '当前页面不是由本项目的 C 后端提供（可能是静态托管）；请填写后端地址（如 你的域名:8080 或 wss://域名/ws）。';
  }
  const cnt = $('onlineCount'); if (cnt) cnt.textContent = String(Net.connected ? Net.online : 0);
  const box = $('onlinePlayers');
  if (box) {
    if (!Net.connected) { if (_feOnlineListHtml !== 'off') { _feOnlineListHtml = 'off'; box.innerHTML = '<p class="small">尚未连接服务器</p>'; } }
    else {
      let html = '<div class="prow self"><i class="pin" style="background:#e7a933"></i><b>' + FE_esc(Net.name) + '（你）</b><i>#' + Net.id + (Match.active ? ' · 对战中' : '') + '</i></div>';
      const arr = [...Net.remotes.values()].filter(r => !r.match).sort((a, b) => a.id - b.id);
      for (const r of arr) {
        let tag = ''; if (r.fl & 1) tag += ' 🚗'; if (r.w > 0) tag += ' ' + '★'.repeat(r.w);
        html += '<div class="prow"><i class="pin"></i><span>' + FE_esc(r.name) + '</span><i>#' + r.id + tag + '</i></div>';
      }
      if (html !== _feOnlineListHtml) { _feOnlineListHtml = html; box.innerHTML = html; }
    }
  }
  FE_updateQueueUI();
}
function FE_openOnline() {
  const sa = $('serverAddr'), nm = $('playerName');
  if (sa && !sa.value) sa.value = Net.lastAddr || FE_defaultServerAddr();
  if (nm && !nm.value) nm.value = Net.lastName || FE_defaultName();
  FE_updateOnlineUI(); FE_renderTempRooms(); FE_updateQueueUI();
}

/* ------------------------- 额外按钮与事件绑定 ------------------------- */
function FE_addExtraToolButtons() {
  glyphs.online = '<circle cx="12" cy="12" r="9.25"/><path d="M2.75 9h18.5M2.75 15h18.5M12 2.75c2.8 2.6 4.2 5.7 4.2 9.25s-1.4 6.65-4.2 9.25c-2.8-2.6-4.2-5.7-4.2-9.25S9.2 5.35 12 2.75z"/>';
  glyphs.chat = '<path d="M4 5h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H10l-5 4v-4H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M7 9.5h10M7 13h6"/>';
  const tools = document.querySelector('.tools');
  const ob = document.createElement('button');
  ob.id = 'online'; ob.className = 'tool frost'; ob.title = '联机大厅';
  ob.innerHTML = '<span class="connDotMini"></span>' + icon('online') + '<span>联机</span>';
  ob.onclick = () => showModal('online');
  tools.insertBefore(ob, $('time'));
  const rl = document.querySelector('.rightline');
  const cb = document.createElement('button');
  cb.id = 'chatBtn'; cb.className = 'circle frost'; cb.title = '聊天与临时对话 (T)'; cb.setAttribute('aria-label', '聊天');
  cb.innerHTML = icon('chat') + '<span class="badgeN"></span>';
  cb.onclick = () => FE_toggleChat(null);
  rl.insertBefore(cb, rl.firstChild);
}
function FE_bindUI() {
  $('connectBtn').onclick = () => {
    const a = $('serverAddr').value.trim() || FE_defaultServerAddr(), n = $('playerName').value.trim() || FE_defaultName();
    Net.connect(a, n);
  };
  $('disconnectBtn').onclick = () => { Net.disconnect(); toast('已断开联机'); };
  $('serverAddr').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('connectBtn').click(); } });
  $('playerName').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('connectBtn').click(); } });
  document.addEventListener('click', e => {
    const t = e.target;
    if (!t || !t.id) return;
    if (t.id === 'queueCancelBtn' || t.id === 'queueStatusCancel') { if (Net.queuedMode) FE_queue(Net.queuedMode); }
    else if (t.id === 'endBack') {
      if (Match.active && Match.state === 'ended') { Net.send({ t: 'mleave' }); FE_exitMatchLocal('已离开对战，返回校园'); }
    }
  });
  $('leaveMatch').onclick = () => {
    if (!Match.active) return;
    if (Match.state === 'ended') { $('endBack').click(); return; }
    Net.send({ t: 'mleave' });
    FE_exitMatchLocal('已退出对战（视为弃权）');
  };
  document.querySelectorAll('.qbtn').forEach(b => { b.onclick = () => FE_queue(+b.dataset.mode); });
  // 开火按钮（鼠标按住 / 触屏按住）
  const fire = $('weaponFire');
  const press = e => { e.preventDefault(); const act = document.activeElement; if (act && act.id === 'chatInput') act.blur(); Combat.fireBtn = true; fire.classList.add('pressed'); };
  const release = () => { Combat.fireBtn = false; fire.classList.remove('pressed'); };
  fire.addEventListener('pointerdown', press);
  fire.addEventListener('pointerup', release); fire.addEventListener('pointercancel', release); fire.addEventListener('pointerleave', release);
  window.addEventListener('pointerup', release); window.addEventListener('blur', release);
  $('weaponSwitch').onclick = () => FE_cycleWeapon();
  // B11 合照灯箱缩放
  const bp = $('b11PhotoModal');
  $('b11PhotoLarge').onclick = () => { const p = $('b11PhotoPanel'); p.classList.toggle('zoomed'); };
  if (bp) bp.addEventListener('click', e => { if (e.target === bp) { $('b11PhotoPanel').classList.remove('zoomed'); } });
  // 圆梦楼电梯：楼层按钮（1F~6F）
  const fhost = $('floorButtons');
  if (fhost && !fhost.dataset.ready) {
    fhost.dataset.ready = '1';
    fhost.innerHTML = [1, 2, 3, 4, 5, 6].map(f =>
      '<button type="button" data-floor="' + (f - 1) + '"><b>' + f + 'F</b><span>' + (f === 1 ? '前厅' : '教室走廊') + '</span></button>').join('');
    fhost.addEventListener('click', e => {
      const b = e.target.closest('[data-floor]'); if (!b) return;
      if (window.ClassRooms) ClassRooms.setFloor(+b.dataset.floor);
      showModal();
    });
  }
  // 帮助面板补充新玩法说明
  const hp = $('helpPanel');
  if (hp) {
    hp.insertAdjacentHTML('beforeend',
      '<div class="list"><span>联机与聊天</span><b>点右上角「联机」；T 打开聊天，可开临时对话</b></div>' +
      '<div class="list"><span>武器与通缉</span><b>1 步枪 · 2 火箭筒 · 3 双星裁决(击倒双双掉落) · Q 切换 · F 开火 · R 换弹 · B 跳舞</b></div>' +
      '<div class="list"><span>炸楼与复原</span><b>火箭筒可炸毁教学楼，倒计时后自动复原</b></div>' +
      '<div class="list"><span>对战匹配</span><b>联机大厅里可匹配 1v1 / 3v3 / 5v5</b></div>');
  }
}

/* ------------------------- 按键 / 钩子 ------------------------- */
const Game = {
  inMatch() { return Match.active; },
  blockMove() { return Combat.down; },
  isArmedFree() { return !Match.active && Combat.armed > 0 && !Combat.down; },
  clearInput() { Combat.fireBtn = false; const f = $('weaponFire'); if (f) f.classList.remove('pressed'); },
  matchAdvance(dt) { FE_matchAdvance(dt); },
  matchCamera() { FE_matchCamera(); },
  openB11Photo() { const p = $('b11PhotoPanel'); if (p) p.classList.remove('zoomed'); showModal('b11Photo'); },
  openOnline() { FE_openOnline(); },
  onModalClosed() { FE_updateQueueUI(); },
  freeKey(e) {
    if (e.code === 'KeyT') { FE_toggleChat(null); return true; }
    if (Combat.down) return true;
    if (e.code === 'Digit1') { FE_selectWeapon(1); return true; }
    if (e.code === 'Digit2') { FE_selectWeapon(2); return true; }
    if (e.code === 'Digit0' || e.code === 'KeyX') { FE_selectWeapon(0); return true; }
    if (e.code === 'KeyQ') { FE_cycleWeapon(); return true; }
    if (e.code === 'KeyR' && Combat.armed > 0) { if (Combat.armed === 1) FE_startReload(); return true; }
    return false;
  },
  matchKey(e) {
    if (e.code === 'KeyT') { FE_toggleChat(null); return; }
    if (e.code === 'Digit1') { FE_selectWeapon(1); return; }
    if (e.code === 'Digit2') { FE_selectWeapon(2); return; }
    if (e.code === 'KeyQ') { FE_cycleWeapon(); return; }
    if (e.code === 'KeyR' && Combat.armed === 1) FE_startReload();
  },
  update(t, dt) {
    _F.time = t; _F.dt = dt;
    FE_updateMatchHud(t, dt);
    FE_updateRemotes(t, dt);
    FE_updateCombat(t, dt);
    FE_updateDestroyTimers(t);
    FE_rubbleAnim(t);
    feUpdateFx(dt);
    if (Combat.shake > .002) {
      const s = Combat.shake;
      camera.position.x += (Math.random() - .5) * s;
      camera.position.y += (Math.random() - .5) * s * .6;
      camera.position.z += (Math.random() - .5) * s;
      Combat.shake *= Math.exp(-dt * 5.5);
    } else Combat.shake = 0;
    if (Net.connected) { if (Match.active) Net.sendMatchState(false); else Net.sendState(false); }
  },
  postFrame() {},
  updateUi() {
    FE_refreshStatusUI();
    FE_updateDestroyList(false);
    FE_refreshWeaponUI();
    FE_refreshChatTempTtl();
    if (Net.queuedMode) FE_updateQueueUI();
    const ob = $('online');
    if (ob && Net.connected) { const sp = ob.querySelector('span:last-child'); if (sp) feSetText(sp, Net.queuedMode && !Match.active ? '匹配中' : '联机'); }
  }
};

/* ------------------------- 初始化 ------------------------- */
(function FE_init() {
  // 扩展数据初始化
  ym.siteLot = lots.find(o => o.type === 'twin') || null;
  if (watch.hp === undefined) { watch.hp = 150; watch.maxHp = 150; watch.dead = false; }
  for (const o of crowd) { if (o.alive === undefined) { o.alive = true; o.hp = 45; o.maxHp = 45; } }
  FE_buildArena();
  FE_addExtraToolButtons();
  FE_chatInit();
  FE_bindUI();
  const large = $('b11PhotoLarge'); if (large) large.src = window.B11_PHOTO_SRC || '';
  // 捕获阶段处理 Esc 关闭聊天，避免触发游戏内其他逻辑
  window.addEventListener('keydown', e => {
    if (e.code === 'Escape' && Chat.open) { FE_closeChat(); e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
  FE_refreshStatusUI();
  FE_updateOnlineUI();
  FE_netAutoInit();
  window.Features = Game;
})();
