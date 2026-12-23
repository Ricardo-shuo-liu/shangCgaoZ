/* =====================================================================
 * 人物与 NPC 信息：玩家昵称/称号、NPC 名字/血量/显示开关
 *  - 默认值来自 shared/characters.json（window.CAMPUS_CHARACTERS）
 *  - 玩家在「角色」面板里可修改昵称、称号、保安名字与 NPC 名字显示开关，
 *    保存在 localStorage，联机时随 hello.ti 同步称号给其他玩家
 *  - 漫游中在 16m 内为附近的学生 NPC、保安、追捕单位显示头顶信息牌
 * ===================================================================== */
'use strict';
const Characters = {
  cfg: window.CAMPUS_CHARACTERS || {},
  profile: { title: '' },
  prefs: {},
  inited: false,
  layer: null,
  crowdTags: new Map(),
  guardEl: null,
  policeTags: new Map(),
  _pv: null
};
window.Characters = Characters;
Characters._pv = new T.Vector3();

Characters.load = function () {
  const npc = this.cfg.npc || {};
  this.prefs = {
    showStudents: npc.showStudentNames !== false,
    showPolice: npc.showPoliceNames !== false,
    showGuard: npc.showGuardName !== false,
    guardName: (npc.guard && npc.guard.name) || '校门保安'
  };
  try {
    const p = JSON.parse(localStorage.getItem('sg_profile_v1') || '{}');
    if (p && typeof p.title === 'string') this.profile.title = p.title;
    const n = JSON.parse(localStorage.getItem('sg_npc_prefs_v1') || '{}');
    if (n && typeof n === 'object') {
      if (typeof n.showStudents === 'boolean') this.prefs.showStudents = n.showStudents;
      if (typeof n.showPolice === 'boolean') this.prefs.showPolice = n.showPolice;
      if (typeof n.showGuard === 'boolean') this.prefs.showGuard = n.showGuard;
      if (typeof n.guardName === 'string' && n.guardName.trim()) this.prefs.guardName = n.guardName.trim();
    }
  } catch (e) {}
};

Characters.titles = function () {
  return (this.cfg.player && this.cfg.player.titles) || ['商高同学'];
};
Characters.title = function () {
  return (this.profile.title && this.profile.title.trim()) || (this.cfg.player && this.cfg.player.defaultTitle) || '商高同学';
};
Characters.guardName = function () {
  return (this.prefs.guardName && this.prefs.guardName.trim()) || (this.cfg.npc && this.cfg.npc.guard && this.cfg.npc.guard.name) || '校门保安';
};
Characters.guardLabel = function () {
  return (this.cfg.npc && this.cfg.npc.guard && this.cfg.npc.guard.label) || '保安';
};
Characters.guardHp = function () {
  const hp = this.cfg.npc && this.cfg.npc.guard && this.cfg.npc.guard.hp;
  return (typeof hp === 'number' && hp > 0) ? hp : 150;
};
Characters.studentHp = function () {
  const hp = this.cfg.npc && this.cfg.npc.students && this.cfg.npc.students.hp;
  return (typeof hp === 'number' && hp > 0) ? hp : 45;
};
Characters.greeting = function (dz, driving) {
  const g = (this.cfg.npc && this.cfg.npc.guard && this.cfg.npc.guard.greetings) || [];
  if (driving) return g[2] || '慢点开，注意行人！';
  return dz > 0 ? (g[0] || '同学，欢迎回校！') : (g[1] || '路上注意安全！');
};
Characters.studentName = function (i) {
  const pool = (this.cfg.npc && this.cfg.npc.students && this.cfg.npc.students.names) || [];
  if (!pool.length) return '同学 ' + (i + 1);
  return pool[((i * 7 + 3) % pool.length + pool.length) % pool.length];
};
Characters.policeDef = function (key) {
  const list = (this.cfg.npc && this.cfg.npc.police) || [];
  return list.find(p => p.key === key) || list.find(p => p.role === key) || { key, names: [key], hp: 70, damage: 5, interval: 1.4, speed: 5.0, color: '#1c3250' };
};
Characters.policeName = function (def, idx) {
  const names = def.names && def.names.length ? def.names : [def.key || '追捕人员'];
  return names[((idx | 0) % names.length + names.length) % names.length];
};
Characters.tagDistance = function () {
  const d = this.cfg.npc && this.cfg.npc.nameTagDistance;
  return (typeof d === 'number' && d > 4) ? d : 16;
};

Characters.saveProfile = function (name, title) {
  name = String(name || '').trim().slice(0, 12) || Net.defaultName();
  title = String(title || '').trim().slice(0, 16) || ((this.cfg.player && this.cfg.player.defaultTitle) || '商高同学');
  this.profile.title = title;
  try {
    localStorage.setItem('sg_online_name', name);
    localStorage.setItem('sg_profile_v1', JSON.stringify({ title }));
  } catch (e) {}
  if (typeof Net !== 'undefined') {
    Net.name = name;
    if (Net.connected && !Battle.active) Net.connect(Net.lastAddr || Net.defaultAddr(), name, true);
  }
  return { name, title };
};
Characters.saveNpcPrefs = function (obj) {
  if (obj) {
    if (typeof obj.showStudents === 'boolean') this.prefs.showStudents = obj.showStudents;
    if (typeof obj.showPolice === 'boolean') this.prefs.showPolice = obj.showPolice;
    if (typeof obj.showGuard === 'boolean') this.prefs.showGuard = obj.showGuard;
    if (typeof obj.guardName === 'string' && obj.guardName.trim()) this.prefs.guardName = obj.guardName.trim().slice(0, 16);
  }
  try { localStorage.setItem('sg_npc_prefs_v1', JSON.stringify(this.prefs)); } catch (e) {}
  this.applyStatic();
};
Characters.applyStatic = function () {
  const gt = document.querySelector('#guardTip strong');
  if (gt) gt.textContent = this.guardName();
};

/* ------------------------- 头顶信息牌 ------------------------- */
Characters._makeTag = function (cls, name, withHp) {
  const el = document.createElement('div');
  el.className = 'ntag ' + cls;
  const b = document.createElement('b'); b.textContent = name;
  const hp = document.createElement('i'); hp.className = 'nhp'; hp.style.display = 'none';
  const hb = document.createElement('b'); hp.appendChild(hb);
  el.appendChild(b); el.appendChild(hp);
  el.style.display = 'none';
  this.layer.appendChild(el);
  return { el, nameEl: b, hpEl: hp, hpBar: hb };
};
Characters._setHp = function (t, cur, max, force) {
  if (!t.hpEl) return;
  if (cur === undefined || max === undefined) { t.hpEl.style.display = 'none'; return; }
  const pct = Math.max(0, Math.min(1, cur / Math.max(1, max)));
  if (pct >= 0.999 && !force) { t.hpEl.style.display = 'none'; return; }
  t.hpEl.style.display = 'block';
  t.hpBar.style.transform = 'scaleX(' + pct + ')';
  t.hpEl.classList.toggle('low', pct <= .35);
};
Characters._hide = function (el) { if (el && el.style.display !== 'none') el.style.display = 'none'; };
Characters._place = function (el, x, y, z, maxD, hr) {
  const dx = x - player.x, dz = z - player.z;
  if (dx * dx + dz * dz > maxD * maxD) { this._hide(el); return false; }
  const pv = this._pv.set(x, y, z).project(camera);
  if (pv.z > 1 || pv.z < -1) { this._hide(el); return false; }
  const sx = (pv.x + 1) * .5 * innerWidth - hr.left;
  const sy = (1 - pv.y) * .5 * innerHeight - hr.top;
  if (sx < -70 || sx > hr.width + 70 || sy < -20 || sy > hr.height + 50) { this._hide(el); return false; }
  el.style.display = 'flex';
  el.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0) translate(-50%,-100%)';
  return true;
};

Characters.init = function () {
  if (this.inited) return;
  this.load();
  const hud = document.getElementById('hud');
  if (hud) {
    const layer = document.createElement('div'); layer.id = 'npcLayer';
    hud.insertBefore(layer, document.getElementById('tagLayer') || null);
    this.layer = layer;
  }
  this.applyStatic();
  this.inited = true;
};

Characters.update = function (t) {
  if (!this.inited || !this.layer) return;
  const show = !Battle.active && !airborne && !bd.active;
  const hr = document.getElementById('hud').getBoundingClientRect();
  if (!show) {
    for (const tg of this.crowdTags.values()) this._hide(tg.el);
    if (this.guardEl) this._hide(this.guardEl.el);
    for (const tg of this.policeTags.values()) this._hide(tg.el);
    return;
  }
  const maxD = this.tagDistance();
  // 学生 NPC（附近才显示名字与受损血条）
  const p = this.prefs;
  if (p.showStudents) {
    for (let i = 0; i < crowd.length; i++) {
      const o = crowd[i];
      if (!o || !o.a || !o.a.root) continue;
      let tg = this.crowdTags.get(o);
      if (!tg) {
        tg = this._makeTag('student', this.studentName(i), false);
        this.crowdTags.set(o, tg);
      }
      const root = o.a.root;
      const pos = root.position;
      if (o.alive === false || !root.visible || pvHiddenTooFar(pos.x, pos.z, player.x, player.z, maxD)) { this._hide(tg.el); continue; }
      const sc = root.scale.y || 1;
      if (!this._place(tg.el, pos.x, pos.y + 1.72 * sc + .22, pos.z, maxD, hr)) continue;
      this._setHp(tg, (o.alive !== false && o.hp !== undefined && o.hp < (o.maxHp || 45)) ? o.hp : undefined, o.maxHp || 45);
    }
  } else for (const tg of this.crowdTags.values()) this._hide(tg.el);
  // 校门保安
  if (typeof watch !== 'undefined' && watch.root) {
    if (!this.guardEl) this.guardEl = this._makeTag('guard', this.guardName(), true);
    this.guardEl.nameEl.textContent = this.guardName();
    const maxHp = watch.maxHp || Characters.guardHp();
    const tipOn = typeof greeting !== 'undefined' && greeting && !greeting.hidden;
    if (p.showGuard && !watch.dead && !tipOn && this._place(this.guardEl.el, guardX, 2.72, guardZ, maxD + 8, hr)) {
      this._setHp(this.guardEl, watch.hp === undefined ? maxHp : watch.hp, maxHp, true);
    } else this._hide(this.guardEl.el);
  }
  // 追捕单位
  const seen = new Set();
  if (p.showPolice === false) {
    for (const tg of this.policeTags.values()) this._hide(tg.el);
  } else {
    for (const u of Wanted.police) {
      if (!u.alive) continue;
      seen.add(u);
      let tg = this.policeTags.get(u);
      if (!tg) {
        tg = this._makeTag('warn', u.name || u.kind || '追捕人员', true);
        this.policeTags.set(u, tg);
      }
      const nm = u.name || u.kind || '追捕人员';
      if (tg.nameEl.textContent !== nm) tg.nameEl.textContent = nm;
      if (this._place(tg.el, u.x, u.y + 2.42, u.z, maxD + 46, hr)) this._setHp(tg, u.hp, u.maxHp || 70, true);
      else this._hide(tg.el);
    }
    for (const [u, tg] of this.policeTags) if (!seen.has(u)) this._hide(tg.el);
  }
};
function pvHiddenTooFar(x, z, px, pz, maxD) { const dx = x - px, dz = z - pz; return dx * dx + dz * dz > maxD * maxD; }
