/* =====================================================================
 * 启动与主循环：把旧校园引擎（legacy/*）与各新模块（net/chat/destruction/
 * weapons/wanted/battle/ui）连接起来；window.Features 即 Game 门面。
 * ===================================================================== */
'use strict';
const Game = {
  time: 0, dt: .016, frame: 0, _uiT: 0,
  inMatch() { return Battle.active; },
  blockMove() { return Wanted.down; },
  isArmedFree() { return !Battle.active && Combat.armed > 0 && !Wanted.down && mode !== 1; },
  clearInput() { Combat.fireBtn = false; Combat.mouseFire = false; },
  isFiringMode() { return Battle.active || (Combat.armed > 0 && !Wanted.down && !airborne && !driving && !touring.active && !bd.active); },
  matchAdvance(dt) { Battle.advance(dt); },
  matchKey(e) { Battle.matchKey(e); },
  freeKey(e) { return Game._freeKey(e); },
  update(t, dt) { Game._update(t, dt); },
  postFrame() { Game._postFrame(); },
  updateUi() { Game._updateUi(); },
  drawMapExtra(g, big, s) { Battle.drawMapExtra(g, big, s); },
  openB11Photo() { UI.openClassPhoto(); },
  openClassPhoto(cls) { UI.openClassPhoto(cls); },
  openOnline() { UI.openOnline(); },
  openBattle() { UI.openBattle(); },
  onModalClosed() { UI.onModalClosed(); },
  closeChat() { Chat.close(); }
};
window.Features = Game;

Game._freeKey = function (e) {
  switch (e.code) {
    case 'KeyK': showModal('battle'); return true;
    case 'KeyC': showModal(modal === 'class' ? '' : 'class'); return true;
    case 'KeyT': Chat.toggle(); return true;
    case 'KeyF':
      if (Combat.armed === 0) { Combat.selectWeapon(2); return true; }
      return false;
    case 'Digit1': Combat.selectWeapon(1); return true;
    case 'Digit2': Combat.selectWeapon(2); return true;
    case 'Digit3': if (Combat.bossWeapon) { Combat.selectWeapon(3); return true; }
    case 'KeyX': Combat.selectWeapon(0); return true;
    case 'KeyQ': Combat.cycleWeapon(); return true;
    case 'KeyR': if (Combat.armed > 0) { Combat.startReload(true); return true; } return false;
    case 'KeyB': if (typeof Dance !== 'undefined') { Dance.toggle(); return true; } return false;
  }
  return false;
};

Game._update = function (t, dt) {
  Game.time = t; Game.dt = dt; Game.frame++;
  Remotes.update(t, dt);
  if (typeof RemoteEntities !== 'undefined') RemoteEntities.tick(t, dt);
  Characters.update(t);
  if (typeof Dance !== 'undefined') Dance.tick(t, dt);
  Wanted.tick(t, dt);
  Combat.update(t, dt);
  Destruction.tick(t, dt);
  feUpdateFx(dt);
  if (Battle.active) {
    Battle.updateHud(t, dt);
    Net.sendMatchState();
  } else {
    Net.sendState();
  }
  // 相机震动（爆炸 / 受击）
  if (Combat.shake > .0015) {
    const s = Combat.shake;
    camera.position.x += (Math.random() * 2 - 1) * s * .5;
    camera.position.y += (Math.random() * 2 - 1) * s * .5;
    camera.position.z += (Math.random() * 2 - 1) * s * .25;
    Combat.shake *= Math.exp(-dt * 8.5);
    if (Combat.shake < .002) Combat.shake = 0;
  }
  Game._uiT += dt;
  if (Game._uiT >= .1) { Game._uiT = 0; UI.refreshStatusUI(); UI.updateDestroyList(); }
};
Game._postFrame = function () {};
Game._updateUi = function () {
  UI.refreshStatusUI();
  UI.refreshWeaponUI();
  UI.updateDestroyList();
  if (Chat.open) Chat.refreshTtl();
};
Game._frame = function (now) {
  const elapsed = (now - prevTime) * .001; prevTime = now;
  if (!modal && !document.hidden && !window.campusPaused && !renderer.getContext().isContextLost()) {
    const dt = clamp(elapsed, .001, .135); t += dt;
    const n = Math.ceil(dt / .017);
    if (bd.active) birthdayStep(Math.min(.45, elapsed));
    else if (airborne) { fly(dt); }
    else if (window.Features && Features.inMatch && Features.inMatch()) { for (let i = 0; i < n; i++) Features.matchAdvance(dt / n); }
    else for (let i = 0; i < n; i++) advance(dt / n);
    if (typeof Dance !== 'undefined' && Dance.active) Dance.pose(hero, t);
    else {
      pose(hero, t, phase, driving ? 0 : amount, run, !grounded, driving);
      // 武器持握姿态必须在 pose() 之后覆盖，否则会被 idle 摆臂重置导致枪悬空
      if (typeof Combat !== 'undefined' && Combat.armed > 0 && mode !== 2 && !driving && typeof WeaponModels !== 'undefined')
        WeaponModels.poseHeroArms(hero, Combat.armed);
    }
    if (autoQuality && frameCount > 12 && quality > .68 && frameCount < 450) {
      slow = clamp(slow + (elapsed > .044 ? 1 : -.35), 0, 23);
      if (slow > 20) { quality = Math.max(.68, quality - .16); slow = 0; resize(); }
    }
    wave(t); flight(t); drift();
    if (bd.active) birthdayCamera(); else cameraUpdate();
    camera.updateMatrixWorld();
    if (!airborne && !bd.active) checkGuard();
    animateCrowd(t, player);
    ymTick(t, dt);
    if (window.Features) Features.update(t, dt);
    if (!bd.active && soundOn && ambient < t) {
      ambient = t + R(3.7, 9.3);
      if (period !== 2) { chirp(1850, .25, .029, 'sine', 2870); chirp(2310, .18, .023, 'sine', 1790, .15); chirp(1940, .23, .016, 'sine', 2680, .38); }
    }
    if (now - latest > 120 || frameCount < 3) { latest = now; updateUi(); }
    visibility(); shadowPose(); drawPool();
    halo.visible = period !== 0; eveningPool.visible = halo.visible; halo.material.opacity = period === 2 ? .93 : .48;
    Visual.render(t, dt);
    if (window.Features) Features.postFrame();
    if (photoPending) { shoot(); photoPending = false; }
    frameCount++;
  } else if (modal === 'role' && editorDirty) renderEditor();
  requestAnimationFrame(Game._frame);
};

let prevTime = performance.now(), lastText = '', frameCount = 0, slow = 0, autoQuality = true, lastMapT = 0, lastMapX = 1e5, lastMapZ = 1e5;
function updateUi() {
  if (frameCount < 3 || performance.now() - lastMapT > 420 || Math.hypot(player.x - lastMapX, player.z - lastMapZ) > 1.6) {
    lastMapT = performance.now(); lastMapX = player.x; lastMapZ = player.z; drawMap();
  }
  lapUi(); tourUi();
  const place = areaName(player.x, player.z);
  if (lastText !== place) { $('area').textContent = lastText = place; }
  $('meter').textContent = meters >= 1000 ? (meters / 1000).toFixed(2) + ' 公里' : Math.floor(meters) + ' 米';
  const near = nearCart();
  $('actbox').hidden = driving || !near;
  $('rideLabel').textContent = driving ? '下车' : near ? '上车' : '呼叫校园车';
  $('ride').title = driving ? '下车 (E)' : near ? '上车 (E)' : '在身边呼叫校园车 (E)';
  ymUI();
  $('control').style.opacity = (!driving && amount > .36) ? .21 : 1;
  if (window.Features) Features.updateUi();
}
$('perf').onclick = () => {
  const order = ['low', 'medium', 'high', 'ultra'];
  const next = order[(order.indexOf(Visual.tier) + 1) % order.length];
  Visual.applyQuality(next);
  autoQuality = false; quality = 1;
  $('perf').innerText = '画质 · ' + Visual.presets[next].name;
  lastPitch = 999;
  toast('画质 · ' + Visual.presets[next].name);
};

/* ------------------------- 初始化新模块 ------------------------- */
function bootFeatures() {
  if (typeof Remotes !== 'undefined') Remotes.init();
  if (typeof Characters !== 'undefined') Characters.init();
  if (typeof Classes !== 'undefined') Classes.init();
  if (typeof WeaponModels !== 'undefined') WeaponModels.init();
  if (typeof Destruction !== 'undefined') Destruction.init();
  if (typeof UI !== 'undefined') UI.init();
  if (typeof Chat !== 'undefined') Chat.init();
  if (typeof Visual !== 'undefined') { Visual.init(); Visual.initSettings(); }
  // 音效池延后预热，避免首次取出武器时才解码 WAV 造成掉帧
  setTimeout(() => { try { if (typeof Sfx !== 'undefined') Sfx.preload(); } catch (e) {} }, 900);
}
bootFeatures();

try {
  $('loadtext').textContent = '正在走进滨河路校区…';
} catch (e) {}

birthdayControls();
Game._frame(performance.now());
$('loading').hidden = true;
window.ready = true;
try { if (typeof Net !== 'undefined') Net.autoInit(); } catch (e) { console.warn('net autoInit', e); }
window.campusPaused = document.hidden;

window.campusActive = function (enabled) {
  window.campusPaused = !enabled;
  clearKeys();
  stickId = null;
  prevTime = performance.now();
  if (ac && soundOn) {
    if (enabled && ac.state === 'suspended') ac.resume().catch(() => {});
    if (!enabled && ac.state === 'running') ac.suspend().catch(() => {});
  }
};
document.addEventListener('visibilitychange', () => campusActive(!document.hidden));
window.addEventListener('resize', () => { clearKeys(); stickId = null; });
$('game').addEventListener('webglcontextlost', e => {
  e.preventDefault(); clearKeys();
  $('loadtext').textContent = '正在恢复 3D 画面…'; $('loading').hidden = false;
});
$('game').addEventListener('webglcontextrestored', () => {
  $('loading').hidden = true;
  lastYaw = lastPitch = 999;
  renderer.shadowMap.needsUpdate = true;
  resize();
});
window.addEventListener('pagehide', () => campusActive(false));
window.addEventListener('pageshow', () => {
  campusActive(!document.hidden);
  resize(); lastYaw = lastPitch = 999;
});
window.visualViewport?.addEventListener('resize', () => {
  if (document.hidden) return;
  lastYaw = lastPitch = 999; editorDirty = true; resize();
});
window.addEventListener('orientationchange', () => { clearKeys(); setTimeout(() => { resize(); editorDirty = true; lastPitch = 999; }, 225); });
window.addEventListener('gesturestart', e => { if (!modal || modal === 'role') e.preventDefault(); }, { passive: false });

function iosReady() {
  const status = $('offlineState'), tip = $('homeHelp');
  if (tip) tip.hidden = true;
  if (!window.campusCache) return;
  window.campusCache.then(ok => { if (status) status.textContent = ok ? '离线已就绪' : ''; });
}
iosReady();
if (typeof fePrewarmShaders === 'function') fePrewarmShaders();
