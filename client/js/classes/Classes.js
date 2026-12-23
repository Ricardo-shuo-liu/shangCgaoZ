/* =====================================================================
 * 毕业班级系统：读取 assets/ 下每个班级文件夹的毕业照（tools/sync_assets.py 生成
 * client/js/classes.js 与 client/assets/classes/*.jpg）。
 *  - 圆梦楼 2F~6F 共有 33 间独立班级教室，每间门牌与毕业合影固定不换皮；
 *  - 顶部「班级」按钮（或按 C）打开班级相册，点击任意班级即可走进该班独立教室；
 *  - 走廊贯通，可步行到任意教室门口进入；E 可查看本班毕业合影。
 * ===================================================================== */
'use strict';
const Classes = {
  list: [], currentId: '', cur: null, inited: false
};
window.Classes = Classes;

Classes.init = function () {
  if (this.inited) return; this.inited = true;
  this.list = Array.isArray(window.CAMPUS_CLASSES) ? window.CAMPUS_CLASSES.slice() : [];
  const grid = $('classGrid');
  if (grid) {
    grid.innerHTML = this.list.map(c =>
      '<button class="classCard" data-cls="' + this._esc(c.id) + '" title="进入' + this._esc(c.name) + '教室">' +
      '<img src="' + this._esc(c.photo) + '" loading="lazy" alt="' + this._esc(c.name) + '毕业合影">' +
      '<b>' + this._esc(c.name) + '</b></button>').join('');
    grid.addEventListener('click', e => {
      const b = e.target.closest('[data-cls]'); if (!b) return;
      this.enter(b.dataset.cls);
    });
  }
  const sub = $('classSub'); if (sub) sub.textContent = '共 ' + this.list.length + ' 个独立班级教室 · 点击进入或沿走廊漫步';
  const cb = $('classBtn');
  if (cb) cb.onclick = () => { if (Battle.active) { toast('对局中不可打开班级相册'); return; } showModal(modal === 'class' ? '' : 'class'); };
  this.apply('b11', true);
};
Classes._esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); };
Classes.byId = function (id) { return this.list.find(c => c.id === id) || null; };
Classes.current = function () { return this.cur || this.list.find(c => c.id === 'b11') || this.list[0]; };
Classes.apply = function (id) {
  const cls = this.byId(id) || this.list[0];
  if (!cls) return null;
  this.currentId = cls.id; this.cur = cls;
  this.syncPhotoModal(cls);
  return cls;
};
Classes.setCurrentSilent = function (id) {
  const cls = this.byId(id);
  if (cls) { this.currentId = cls.id; this.cur = cls; }
};
Classes.photoUrl = function () { return this.current() ? this.current().photo : (window.B11_PHOTO_SRC || 'assets/classes/b11.jpg'); };
Classes.syncPhotoModal = function (cls) {
  cls = cls || this.current(); if (!cls) return;
  const p = $('b11PhotoLarge');
  if (p) { if (p.getAttribute('src') !== cls.photo) p.setAttribute('src', cls.photo); p.alt = cls.name + '毕业师生合影'; }
  const t = $('b11PhotoTitle'); if (t) t.textContent = cls.name + ' · 毕业合影';
  const cap = $('b11PhotoCap'); if (cap) cap.textContent = cls.name + ' · 毕业师生合影';
  const panel = $('b11PhotoPanel'); if (panel) panel.classList.remove('zoomed');
};
Classes.enter = function (id) {
  const cls = this.apply(id);
  if (!cls) return;
  try {
    if (window.ClassRooms && ClassRooms.byId(id)) {
      ClassRooms.enter(id);
    } else {
      if (modal) showModal();
      const [x, z] = ymWorld(29.5, ym.mid);
      arrive(cls.name, x, z, ymHeading(-PI / 2), .045);
    }
  } catch (e) { console.warn('Classes.enter', e); }
};
