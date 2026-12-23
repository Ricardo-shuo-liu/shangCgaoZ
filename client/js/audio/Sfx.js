/* =====================================================================
 * 音效播放器：直接使用参考作品《几猫国产3A大作》中程序化合成的音效采样
 * （已预先离线渲染为 client/audio/*.wav，46 个文件：步枪、火箭、爆炸、换弹、抛壳、
 *  命中、受伤、脚步、落地、警报、UI 等）。使用 HTMLAudio 池播放，兼容 file:// 离线打开；
 *  是否出声沿用原有右上角「声音」开关（soundOn + AudioContext 解锁）。
 * ===================================================================== */
'use strict';
const Sfx = {
  base: 'audio/', pools: new Map(), preloaded: false, volume: .9
};
window.Sfx = Sfx;

Sfx._pick = function (arr) { return arr[(Math.random() * arr.length) | 0]; };
Sfx._ready = function () {
  return typeof soundOn !== 'undefined' && soundOn && typeof ac !== 'undefined' && ac && ac.state !== 'closed';
};
Sfx.play = function (file, vol, rate, delay) {
  if (!this._ready()) return;
  if (delay) { setTimeout(() => { try { this.play(file, vol, rate, 0); } catch (e) {} }, delay * 1000); return; }
  vol = vol === undefined ? .7 : vol;
  let p = this.pools.get(file);
  if (!p) { p = { els: [], idx: 0, last: 0 }; this.pools.set(file, p); }
  const now = performance.now();
  // 同名音效 25ms 内不叠加，避免一次事件触发多个实例
  if (now - p.last < 25) return;
  p.last = now;
  let a = null;
  const maxPool = (file.indexOf('rifle_') === 0 || file.indexOf('step_') === 0 || file.indexOf('hit_') === 0) ? 4 : 2;
  if (p.els.length < maxPool) {
    try { a = new Audio(this.base + file + '.wav'); a.preload = 'auto'; p.els.push(a); } catch (e) { return; }
  } else {
    for (let i = 0; i < p.els.length; i++) {
      const cand = p.els[(p.idx + i) % p.els.length];
      if (cand.paused || cand.ended) { a = cand; p.idx = (p.idx + i + 1) % p.els.length; break; }
    }
    if (!a) { a = p.els[p.idx]; p.idx = (p.idx + 1) % p.els.length; }
  }
  try {
    a.volume = Math.max(0, Math.min(1, vol * this.volume));
    a.playbackRate = rate || 1;
    a.currentTime = 0;
    const pr = a.play();
    if (pr && pr.catch) pr.catch(() => {});
  } catch (e) {}
};
Sfx.preload = function () {
  if (this.preloaded) return; this.preloaded = true;
  const files = ['rifle_0', 'rifle_1', 'rifle_2', 'rifle_3', 'rifle_dry', 'rocket_0', 'rocket_1', 'explosion_0', 'explosion_1',
    'reload_out', 'reload_in', 'reload_bolt', 'shell_0', 'hit_enemy_0', 'hit_wall_0', 'step_0', 'step_1', 'ui_click', 'alert_0', 'hurt', 'land', 'jump'];
  for (const f of files) {
    if (this.pools.has(f)) continue;
    const p = { els: [], idx: 0, last: 0 };
    try { const a = new Audio(this.base + f + '.wav'); a.preload = 'auto'; p.els.push(a); } catch (e) {}
    this.pools.set(f, p);
  }
};
/* 语义音效 → 几猫音效文件 */
Sfx.playKind = function (kind) {
  if (!this._ready()) return true;
  const R = (a) => this._pick(a);
  switch (kind) {
    case 'rifle': this.play(R(['rifle_0', 'rifle_1', 'rifle_2', 'rifle_3']), .62, .97 + Math.random() * .06); break;
    case 'rocket': this.play(R(['rocket_0', 'rocket_1']), .9, .96 + Math.random() * .06); break;
    case 'boom': this.play(R(['explosion_0', 'explosion_1']), .95); break;
    case 'remoteBoom': this.play(R(['explosion_0', 'explosion_1']), .5, 1.08); break;
    case 'empty': this.play('rifle_dry', .5); break;
    case 'reload': this.play('reload_out', .5); this.play('reload_in', .5, 1, .36); this.play('reload_bolt', .55, 1, .82); break;
    case 'reloadFast': this.play('reload_in', .5); this.play('reload_bolt', .5, 1.06, .2); break;
    case 'shell': this.play(R(['shell_0', 'shell_1', 'shell_2']), .22, 1, .3); break;
    case 'hit': this.play(R(['hit_enemy_0', 'hit_enemy_1', 'hit_enemy_2']), .52, 1.05 + Math.random() * .1); break;
    case 'kill': this.play(R(['hit_enemy_0', 'hit_enemy_1', 'hit_enemy_2']), .8, .95); this.play('ui_click', .6, 1.2, .05); break;
    case 'impact': this.play(R(['hit_wall_0', 'hit_wall_1', 'hit_wall_2']), .42, .95 + Math.random() * .12); break;
    case 'impactMetal': this.play(R(['hit_metal_0', 'hit_metal_1']), .45); break;
    case 'bulletWhiz': this.play(R(['whiz_0', 'whiz_1']), .35, 1); break;
    case 'ricochet': this.play(R(['ricochet_0', 'ricochet_1']), .35, 1); break;
    case 'hurt': this.play('hurt', .85); break;
    case 'siren': this.play(R(['alert_0', 'alert_1']), .62); break;
    case 'wantedDown': this.play('relay_cut', .5); break;
    case 'spawn': this.play('objective', .42, 1.25); break;
    case 'ui': this.play('ui_click', .45); break;
    case 'hover': this.play('ui_hover', .35); break;
    case 'repair': this.play('reload_in', .32, 1.1); break;
    case 'step': this.play(R(['step_0', 'step_1', 'step_2', 'step_3']), .3, .92 + Math.random() * .16); break;
    case 'jump': this.play('jump', .4); break;
    case 'land': this.play('land', .5); break;
    case 'win': this.play('complete', .78); break;
    case 'lose': this.play('death', .7); break;
    case 'earRing': this.play('ear_ring', .35); break;
    default: return false;
  }
  return true;
};
