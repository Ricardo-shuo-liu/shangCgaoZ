/* =====================================================================
 * 界面层：HUD 刷新、联机/对战大厅、队列提示、状态条、武器栏、B11 合照
 * ===================================================================== */
'use strict';
const UI = {
  prevQueued: 0, prevOnlineKey: '', prevBattleKey: '', prevQueueHtml: '', prevStatus: '', prevListHtml: '',
  prevWarnT: 0, lastQueueToast: 0, inited: false
};
UI.esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
};

UI.init = function () {
  if (this.inited) return; this.inited = true;
  const B = window.CAMPUS_BATTLE || {};
  const bn = B.zoneName || '中央教学区';
  if ($('battleZoneName')) $('battleZoneName').textContent = bn;
  document.querySelectorAll('.battleRules span + b').forEach(el => { if (el.textContent === '中央教学区') el.textContent = bn; });
  // B11 大图
  const ph = $('b11PhotoLarge');
  if (ph) {
    ph.src = (window.Classes && Classes.photoUrl) ? Classes.photoUrl() : (window.B11_PHOTO_SRC || 'assets/classes/b11.jpg');
    ph.onclick = () => { $('b11PhotoPanel').classList.toggle('zoomed'); };
  }
  this.initFloorModal();
  // 顶部按钮
  $('battleBtn').onclick = () => {
    if (Battle.active) { toast('你正在对局中，可用右侧「退出对战」返回校园'); return; }
    if (modal === 'battle') showModal(); else showModal('battle');
  };
  $('online').onclick = () => {
    if (Battle.active) { toast('对局中无法打开联机大厅，退出对战后可管理连接'); return; }
    if (modal === 'online') showModal(); else showModal('online');
  };
  $('chatBtn').onclick = () => Chat.toggle();
  $('view').onclick = () => { if (Battle.active) Battle.toggleView(); else cycleView(); };
  // 只读/弹窗类按钮在对局中禁用（避免暂停帧循环）
  const guard = (el, msg) => {
    if (!el) return; const orig = el.onclick;
    el.onclick = (e) => { if (Battle.active) { toast(msg || '对局中不可用，退出对战后可继续使用'); return; } if (orig) return orig.call(el, e); };
  };
  guard($('mapBtn')); guard($('mini')); guard($('air')); guard($('avatar')); guard($('ride')); guard($('action')); guard($('take')); guard($('classBtn')); guard($('help'), '对局中不可打开帮助，退出对战后再查看');
  // 联机大厅
  $('connectBtn').onclick = () => {
    const addr = ($('serverAddr').value || '').trim() || Net.defaultAddr();
    const name = ($('playerName').value || '').trim().slice(0, 12) || Net.defaultName();
    if (!name || name === '同学') { $('playerName').value = Net.defaultName(); }
    Net.connect(addr, name);
  };
  $('disconnectBtn').onclick = () => { Net.disconnect(); toast('已断开与服务器的连接'); };
  $('onlineOpenBattle').onclick = () => { if (Battle.active) { toast('你正在对局中'); return; } showModal('battle'); };
  $('battleConnectBtn').onclick = () => { showModal('online'); setTimeout(() => { try { $('serverAddr').focus(); } catch (e) {} }, 60); };
  // 对战大厅
  document.querySelectorAll('#battleModal .bmode').forEach(btn => {
    btn.onclick = () => { Battle.queue(btn.dataset.mode | 0); };
  });
  $('battleQueueStatus').addEventListener('click', e => { if (e.target.closest('#battleCancelQueue')) Battle.cancelQueue(); });
  // 对局 HUD 按钮
  $('leaveMatch').onclick = () => { if (Battle.active) Battle.leaveToCampus(); };
  $('endBack').onclick = () => { if (Battle.active) Battle.leaveToCampus(); };
  $('battleViewBtn').onclick = () => Battle.toggleView();
  // 对局内聊天按钮（移动端无 T 键）
  if (!$('mhChatBtn')) {
    const b = document.createElement('button'); b.id = 'mhChatBtn'; b.className = 'frost'; b.textContent = '聊天 T'; b.title = '聊天 (T)';
    b.onclick = () => Chat.toggle();
    $('mhBtns').insertBefore(b, $('leaveMatch'));
  }
  // 匹配提示条取消按钮
  $('queueBar').addEventListener('click', e => { if (e.target.closest('#queueCancelBtn')) Battle.cancelQueue(); });
  // 武器栏按钮
  const fire = $('weaponFire'); if (fire) {
    const up = (e) => { Combat.fireBtn = false; fire.classList.remove('pressed'); };
    fire.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (Battle.active && (!Battle.myAlive || Battle.state === 'ended')) return;
      if (!Combat.armed) { toast('先按 1 步枪 或 2 火箭筒取出武器'); return; }
      Combat.fireBtn = true; fire.classList.add('pressed');
      try { fire.setPointerCapture(e.pointerId); } catch (err) {}
      if (Combat.armed === 2 && Combat.reloadT > 0) Combat.startReload(true);
    });
    fire.addEventListener('pointerup', up); fire.addEventListener('pointercancel', up); fire.addEventListener('lostpointercapture', up);
    fire.addEventListener('contextmenu', e => e.preventDefault());
  }
  $('weaponSwitch').onclick = () => Combat.cycleWeapon();
  // 人物与 NPC 信息设置（挂在「角色」面板里）
  this.setupCharSettings();
  // 鼠标左键只负责开火；视角由鼠标移动（Pointer Lock）控制，不再与左键冲突
  try {
    const gl = $('game');
    const fireDown = (e) => {
      // 仅鼠标左键开火；触屏拖拽只转视角，开火走武器栏按钮
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (!window.Features || !Features.isFiringMode || !Features.isFiringMode()) return;
      e.preventDefault();
      if (!Combat.armed && Battle.active) Combat.selectWeapon(1, true);
      Combat.mouseFire = true;
      if (Combat.fireCd <= 0 && Combat.canUseWeapon()) Combat.tryFire();
    };
    const stopFire = (e) => { if (!e || e.button === 0 || e.button === undefined) Combat.mouseFire = false; };
    gl.addEventListener('pointerdown', fireDown);
    gl.addEventListener('pointerup', stopFire);
    gl.addEventListener('pointercancel', stopFire);
    window.addEventListener('mouseup', stopFire);
    window.addEventListener('pointerup', stopFire);
    window.addEventListener('blur', () => { Combat.mouseFire = false; Combat.fireBtn = false; });
  } catch (e) {}
  ['sound', 'helpSound'].forEach(id => { const b = $(id); if (b) b.addEventListener('click', () => { try { if (window.Sfx && Sfx.preload) Sfx.preload(); } catch (e) {} }); });
  // 初始化静态 UI
  $('battlePanel').querySelectorAll('.bmode .bmtag').forEach(t => {});
  this.updateOnlineUI(); this.updateBattleUI(); this.updateQueueUI(); this.updateChatHeader();
  this.refreshStatusUI(); this.refreshWeaponUI(); this.updateDestroyList();
};

UI.setupCharSettings = function () {
  const host = document.querySelector('#avatarPanel .split > div:last-child');
  if (!host || $('charBox')) return;
  const box = document.createElement('div');
  box.id = 'charBox'; box.className = 'charBox';
  const titles = (typeof Characters !== 'undefined' && Characters.titles) ? Characters.titles() : ['商高同学'];
  box.innerHTML = '<h3>人物与 NPC 信息</h3>' +
    '<label>昵称<input id="pfName" maxlength="12" autocomplete="off" placeholder="联机显示的昵称"></label>' +
    '<label>称号<input id="pfTitle" maxlength="16" list="pfTitleList" autocomplete="off" placeholder="显示在名字旁的称号"><datalist id="pfTitleList">' + titles.map(t => '<option value="' + this.esc(t) + '"></option>').join('') + '</datalist></label>' +
    '<label>校门保安名字<input id="npcGuardName" maxlength="16" autocomplete="off"></label>' +
    '<div class="charChecks"><label class="chk"><input type="checkbox" id="npcShowStudents"> 显示附近学生名字</label><label class="chk"><input type="checkbox" id="npcShowGuard"> 显示保安信息</label><label class="chk"><input type="checkbox" id="npcShowPolice"> 显示追捕单位信息</label></div>' +
    '<div class="row"><button class="primary" id="charSave" type="button">保存人物与 NPC 设置</button></div>' +
    '<p class="small">称号、昵称会同步给联机玩家；更多 NPC 名字与属性可在 shared/characters.json 修改。</p>';
  host.appendChild(box);
  const origAvatar = $('avatar').onclick;
  $('avatar').onclick = (e) => {
    this.fillCharSettings();
    if (origAvatar) return origAvatar.call($('avatar'), e);
    if (typeof showModal === 'function') showModal('role');
  };
  $('charSave').onclick = () => this.saveCharSettings();
};
UI.fillCharSettings = function () {
  if (!$('charBox')) return;
  let savedName = '';
  try { savedName = localStorage.getItem('sg_online_name') || ''; } catch (e) {}
  $('pfName').value = savedName || (typeof Net !== 'undefined' ? Net.defaultName() : '');
  $('pfTitle').value = (typeof Characters !== 'undefined') ? Characters.title() : '';
  $('npcGuardName').value = (typeof Characters !== 'undefined') ? Characters.guardName() : '';
  $('npcShowStudents').checked = !Characters || Characters.prefs.showStudents !== false;
  $('npcShowGuard').checked = !Characters || Characters.prefs.showGuard !== false;
  $('npcShowPolice').checked = !Characters || Characters.prefs.showPolice !== false;
};
UI.saveCharSettings = function () {
  if (typeof Characters === 'undefined') return;
  const name = ($('pfName').value || '').trim() || Net.defaultName();
  const title = ($('pfTitle').value || '').trim();
  Characters.saveNpcPrefs({
    showStudents: $('npcShowStudents').checked,
    showGuard: $('npcShowGuard').checked,
    showPolice: $('npcShowPolice').checked,
    guardName: ($('npcGuardName').value || '').trim()
  });
  Characters.saveProfile(name, title);
  this.updateOnlineUI();
  toast('人物与 NPC 设置已保存' + (Net.connected && !Battle.active ? ' · 正在同步到服务器' : ''));
  feSfx('ui');
};

UI.openOnline = function () {
  this.updateOnlineUI();
  if (typeof Net !== 'undefined' && !Net.connected && !Net.connecting) { try { $('serverAddr').value = Net.defaultAddr(); $('playerName').value = Net.defaultName(); } catch (e) {} }
  Chat.renderTempRooms();
};
UI.openBattle = function () { this.updateBattleUI(); this.updateOnlineUI(); };
UI.onModalClosed = function () {
  const bp = $('b11PhotoPanel'); if (bp) bp.classList.remove('zoomed');
  if (Battle.active) Net.sendMatchState(true); else Net.sendState(true);
};
UI.syncClassPhoto = function (cls) {
  if (window.Classes && Classes.syncPhotoModal) Classes.syncPhotoModal(cls);
};
UI.openClassPhoto = function (cls) {
  if (window.Classes && Classes.syncPhotoModal) Classes.syncPhotoModal(cls || null);
  else { const p = $('b11PhotoLarge'); if (p) p.src = window.B11_PHOTO_SRC || 'assets/classes/b11.jpg'; }
  $('b11PhotoPanel').classList.remove('zoomed');
  showModal('b11Photo');
};
UI.openB11Photo = function () { this.openClassPhoto(); };
UI.initFloorModal = function () {
  const host = $('floorButtons'); if (!host || host.dataset.ready) return;
  host.dataset.ready = '1';
  host.innerHTML = [1, 2, 3, 4, 5, 6].map(f =>
    '<button type="button" data-floor="' + (f - 1) + '"><b>' + f + 'F</b><span>' + (f === 1 ? '前厅' : '教室走廊') + '</span></button>').join('');
  host.addEventListener('click', e => {
    const b = e.target.closest('[data-floor]'); if (!b) return;
    if (window.ClassRooms) ClassRooms.setFloor(+b.dataset.floor);
    showModal();
  });
};

/* ------------------------- 联机 / 对战大厅状态 ------------------------- */
UI.updateChatHeader = function () {
  const el = $('chatConn'); if (!el) return;
  el.textContent = Net.connected ? ('已连接 · ' + Net.name) : (Net.connecting ? '连接中…' : '未连接');
};
UI.updateOnlineUI = function () {
  if (!this.inited) return;
  const conn = Net.connected, busy = Net.connecting;
  const dot = $('connDot'); if (dot) dot.className = 'dot' + (conn ? ' on' : (busy ? ' busy' : ''));
  feSetText($('connState'), conn ? '已连接' : (busy ? '连接中…' : '未连接'));
  feSetText($('connOnline'), conn ? ('在线 ' + Net.online + ' 人 · 我：' + Net.name + (Net.latency ? ' · 延迟 ' + Net.latency + 'ms' : '')) : '');
  const cb = $('connectBtn'); if (cb) { cb.disabled = busy; cb.textContent = conn ? '重新连接' : (busy ? '连接中…' : '连接'); }
  const db = $('disconnectBtn'); if (db) db.hidden = !conn && !busy;
  const ob = $('online'); if (ob) {
    ob.classList.toggle('on', conn && !Net.queuedMode); ob.classList.toggle('busy', !!busy); ob.classList.toggle('queued', !!Net.queuedMode);
    ob.title = conn ? ('联机大厅 · 已连接 · 在线 ' + Net.online + ' 人') : (busy ? '正在连接服务器…' : '联机大厅（未连接）');
  }
  // 在线玩家列表
  const box = $('onlinePlayers');
  if (box) {
    let html = '';
    if (!conn) html = '<p class="small">' + (busy ? '正在连接服务器…' : '尚未连接服务器') + '</p>';
    else {
      if (Net.id) html += '<div class="prow self"><span class="pin"></span><b>' + this.esc(Net.name || '我') + '</b><i>' + this.esc((typeof Characters !== 'undefined' ? Characters.title() : '') + ' · 我') + '</i></div>';
      const list = [...Remotes.map.values()].filter(r => !r.match);
      for (const r of list) {
        let st = '漫游中';
        if (r.fl & 1) st = '驾驶中';
        if (r.fl & 8) st = '倒地';
        if (r.wp === 2) st += ' · 火箭筒'; else if (r.wp === 1) st += ' · 步枪';
        if (r.w > 0) st += ' · ' + '★'.repeat(Math.min(5, r.w));
        html += '<div class="prow"><span class="pin"></span><b>' + this.esc(r.name) + '</b><i>' + this.esc((r.title ? r.title + ' · ' : '') + st) + '</i></div>';
      }
      if (!list.length) html += '<p class="small" style="margin:4px 0 0">目前只有你在校园里，邀请同学一起联机吧</p>';
    }
    if (html !== this.prevOnlineKey) { this.prevOnlineKey = html; box.innerHTML = html; }
  }
  feSetText($('onlineCount'), conn ? String(Net.online || 1) : '0');
  // 对战大厅连接行
  const bdot = $('battleConnDot');
  if (bdot) bdot.className = 'dot' + (conn ? ' on' : (busy ? ' busy' : ''));
  feSetText($('battleConnText'), conn ? ('已连接服务器 · 在线 ' + Net.online + ' 人' + (Net.latency ? ' · 延迟 ' + Net.latency + ' ms' : '')) : (busy ? '正在连接服务器…' : '未连接服务器（离线漫游可用，匹配对战需连接）'));
  const bcb = $('battleConnectBtn'); if (bcb) bcb.hidden = conn || busy;
  const bb = $('battleBtn'); if (bb) {
    const q = Net.queuedMode | 0;
    bb.classList.toggle('queued', !!q && !Battle.active);
    bb.title = (Battle.active ? '对局进行中' : (q ? ('正在匹配 ' + q + 'v' + q + ' · 点击查看') : '校园对战大厅 (K)'));
  }
  const sub = $('onlineBattleSub');
  if (sub) feSetText(sub, conn ? ((Net.queuedMode && !Battle.active) ? ('正在匹配 ' + Net.queuedMode + 'v' + Net.queuedMode + '…') : '1v1 / 3v3 / 5v5 · 在真实校园中开打') : '连接服务器后即可匹配 1v1 / 3v3 / 5v5');
  this.updateBattleUI();
};

UI.updateQueueUI = function () {
  if (!this.inited) return;
  const q = Net.queuedMode | 0, inQ = q > 0 && !Battle.active;
  const bar = $('queueBar');
  if (bar) {
    if (inQ) {
      bar.hidden = false;
      const cnt = (Net.queues && Net.queues[q]) || (Net.queueInfo && Net.queueInfo.count) || 1;
      const html = '<i class="spin"></i><span>正在匹配 ' + q + 'v' + q + ' · 排队 ' + cnt + ' / ' + (q * 2) + '</span><button id="queueCancelBtn">取消匹配</button>';
      if (html !== this.prevQueueHtml) { this.prevQueueHtml = html; bar.innerHTML = html; }
    } else { bar.hidden = true; this.prevQueueHtml = ''; }
  }
  const prev = this.prevQueued;
  if (prev && !q && !Battle.active) { toast('已取消匹配'); feSfx('ui'); }
  if (!prev && q && !Battle.active) {
    const cnt = (Net.queueInfo && Net.queueInfo.count) || (Net.queues && Net.queues[q]) || 1;
    toast('已开始匹配 ' + q + 'v' + q + ' · 当前排队 ' + cnt + ' / ' + (q * 2) + '，凑齐后自动进入校园对战');
    feSfx('ui');
  }
  this.prevQueued = (inQ || (Battle.active && q)) ? q : 0;
  this.updateBattleUI();
};

UI.updateBattleUI = function () {
  if (!this.inited) return;
  const q = Battle.active ? 0 : (Net.queuedMode | 0);
  const conn = Net.connected;
  for (const m of [1, 3, 5]) {
    const el = document.querySelector('#battleModal .bmode[data-mode="' + m + '"]'); if (!el) continue;
    const need = m * 2, cnt = (Net.queues && Net.queues[m]) | 0;
    const queued = q === m;
    el.classList.toggle('queued', queued);
    el.classList.toggle('offline', !conn);
    feSetText($('bq' + m), queued ? ('排队中 ' + cnt + ' / ' + need + ' · 等待对手…') : ('排队 ' + cnt + ' / ' + need));
    const btn = el.querySelector('.bmbtn'); if (btn) btn.textContent = queued ? '取消匹配' : (conn ? '开始匹配' : '需先连接服务器');
  }
  const st = $('battleQueueStatus');
  if (st) {
    if (q > 0) {
      st.hidden = false;
      const cnt = (Net.queues && Net.queues[q]) || 1;
      const html = '<i class="spin"></i><span>正在匹配 <b>' + q + 'v' + q + '</b>：已排队 <b>' + cnt + ' / ' + (q * 2) + '</b>，凑齐后自动进入独立校园对局</span><button id="battleCancelQueue">取消匹配</button>';
      if (st._html !== html) { st._html = html; st.innerHTML = html; }
    } else { st.hidden = true; st._html = ''; }
  }
  const bdot = $('battleConnDot');
  if (bdot) bdot.className = 'dot' + (conn ? ' on' : (Net.connecting ? ' busy' : ''));
  feSetText($('battleConnText'), conn ? ('已连接服务器 · 在线 ' + Net.online + ' 人' + (Net.latency ? ' · 延迟 ' + Net.latency + ' ms' : '')) : (Net.connecting ? '正在连接服务器…' : '未连接服务器（离线漫游可用，匹配对战需连接）'));
  const bcb = $('battleConnectBtn'); if (bcb) bcb.hidden = conn || Net.connecting;
};

/* ------------------------- 状态条：通缉星级 + 生命 ------------------------- */
UI.refreshStatusUI = function () {
  if (!this.inited) return;
  const inB = Battle.active;
  const hp = inB ? Math.max(0, Battle.myHp | 0) : Math.max(0, Math.round(Wanted.hp));
  const lvl = inB ? 0 : (Wanted.level | 0);
  const wb = $('wantedBox'), hb = $('healthBox'), sb = $('statusBar');
  if (sb) sb.style.display = (modal === 'role' || modal === 'photo' || modal === 'show') ? 'none' : '';
  if (wb) wb.hidden = inB;
  if (hb) hb.hidden = false;
  const stars = '★'.repeat(lvl) + (lvl < 5 ? '<span class="off">' + '★'.repeat(5 - lvl) + '</span>' : '');
  const key = lvl + '|' + hp + '|' + (inB ? 'b' : 'r');
  if (key === this.prevStatus) return;
  this.prevStatus = key;
  const ws = $('wantedStars'); if (ws) ws.innerHTML = stars;
  const fill = $('healthFill'), txt = $('healthTxt');
  const pct = feClamp(hp / 100, 0, 1);
  if (fill) {
    fill.style.transform = 'scaleX(' + pct + ')';
    fill.classList.toggle('low', pct <= .3); fill.classList.toggle('mid', pct > .3 && pct <= .6);
  }
  if (txt) txt.textContent = String(inB ? Math.ceil(Battle.myHp) : hp);
  document.body.classList.add('has-status');
};

/* ------------------------- 武器栏 / 准星 ------------------------- */
UI.refreshWeaponUI = function () {
  if (!this.inited) return;
  const bar = $('weaponBar'), ch = $('crosshair'), fire = $('weaponFire'), sw = $('weaponSwitch');
  const inB = Battle.active;
  const hideAll = (!inB && (airborne || driving || bd.active)) || modal === 'role';
  const wp = Combat.armed | 0;
  const def = WEAPON_DEF[wp] || WEAPON_DEF[0];
  const dead = inB ? (!Battle.myAlive || Battle.state === 'ended') : Wanted.down;
  if (bar) {
    if (hideAll) bar.hidden = true;
    else {
      bar.hidden = false;
      let name = def.name, ammo;
      if (!wp) ammo = inB ? '按 1 步枪 / 2 火箭筒' : '按 2 取出火箭筒 · 1 步枪';
      else if (Combat.reloadT > 0 && wp === 1) ammo = '换弹中… ' + Math.max(0, Combat.reloadT).toFixed(1) + 's';
      else if (wp === 1) ammo = Combat.ammo[1] + ' / ' + def.mag + (Combat.reloadT > 0 ? ' · 自动换弹' : '');
      else if (wp === 3) ammo = '∞ · 左键挥砍';
      else if (Combat.reloadT > 0 && Combat.pendingRocket) ammo = '装填中… ' + Math.max(0, Combat.reloadT).toFixed(1) + 's';
      else ammo = Combat.ammo[2] + ' / ' + def.mag + (Combat.ammo[2] < def.mag ? ' · 补给 ' + Math.max(0, def.resupply - Combat.rocketAcc).toFixed(1) + 's' : '');
      if (inB && Battle.state === 'countdown') ammo = '准备中 · ' + ammo;
      if (dead) ammo = inB ? '已倒地 · 等待重生' : '倒地中…';
      if (inB && !dead && Battle.state === 'live' && mode === 2) name += ' · 第一人称';
      else if (!inB && wp && mode === 2) name += ' · 第一人称';
      feSetText($('weaponName'), name);
      feSetText($('weaponAmmo'), ammo);
      bar.classList.toggle('rocket', wp === 2); bar.classList.toggle('unarmed', wp === 0); bar.classList.toggle('dead', !!dead);
    }
  }
  if (fire) { fire.disabled = !!dead || wp === 0; fire.classList.toggle('pressed', !!Combat.fireBtn); }
  if (sw) sw.disabled = !!dead;
  if (ch) {
    const show = !!wp && !dead && !hideAll && !driving && (inB ? Battle.state === 'live' : true);
    ch.hidden = !show;
    ch.classList.toggle('rocket', wp === 2);
    ch.classList.toggle('reloading', Combat.reloadT > 0);
  }
};

/* ------------------------- 受损建筑列表 ------------------------- */
UI.updateDestroyList = function (force) {
  if (!this.inited) return;
  const box = $('destroyList'); if (!box) return;
  const html = Battle.active ? '' : Destruction.listHtml();
  if (html !== this.prevListHtml || force) { this.prevListHtml = html; box.innerHTML = html; }
};
