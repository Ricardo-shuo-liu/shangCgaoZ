/* =====================================================================
 * 指定区域跳舞玩法：篮球场 / 体育馆前广场 / 前后操场
 *  - 按 B 或点右下角「跳舞」开关；离开区域、上车、进入对战自动结束
 *  - 纯程序化节奏动作 + 光环粒子 + 轻量合成节拍，无外部资源下载
 * ===================================================================== */
'use strict';
const Dance = {
  active: false, zone: '', t: 0, beat: -1, hintAt: -99,
  fx: null, notes: [], ring: null, ring2: null
};
window.Dance = Dance;

Dance.zoneAt = function (x, z) {
  if (typeof sportsCourts !== 'undefined') {
    for (const c of sportsCourts) {
      const [u, v] = toLocal(c, x, z);
      if (Math.abs(u) < 9.8 && Math.abs(v) < 16.8) return '篮球场';
    }
  }
  // 体育馆前广场（体育馆主体 z∈[-344,-257]，前方空地可站立）
  if (Math.abs(x + 67.4) < 24 && z > -258 && z < -238) return '体育馆';
  if (typeof fieldPlans !== 'undefined') {
    for (const f of fieldPlans) {
      const [u, v] = toLocal(f, x, z);
      if (Math.abs(u) < 46 && Math.abs(v) < 88) return f.name;
    }
  }
  return '';
};

Dance._ensureFx = function () {
  if (this.fx) return;
  const fx = new T.Group();
  const mat1 = new T.MeshBasicMaterial({ color: 0xffd15c, transparent: true, opacity: .72, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending });
  const mat2 = new T.MeshBasicMaterial({ color: 0x72e6ff, transparent: true, opacity: .55, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending });
  const ring = new T.Mesh(new T.RingGeometry(.82, 1.05, 36), mat1);
  ring.rotation.x = -PI / 2; ring.position.y = .08; fx.add(ring);
  const ring2 = new T.Mesh(new T.RingGeometry(1.18, 1.28, 36), mat2);
  ring2.rotation.x = -PI / 2; ring2.position.y = .05; fx.add(ring2);
  const noteGeo = new T.OctahedronGeometry(.12, 0);
  const notes = [];
  for (let i = 0; i < 8; i++) {
    const m = new T.Mesh(noteGeo, new T.MeshBasicMaterial({
      color: [0xffd15c, 0x72e6ff, 0xff7ab8, 0x8dff9e][i % 4],
      transparent: true, opacity: .85, depthWrite: false, blending: T.AdditiveBlending
    }));
    fx.add(m); notes.push(m);
  }
  fx.visible = false;
  scene.add(fx);
  this.fx = fx; this.ring = ring; this.ring2 = ring2; this.notes = notes;
};

Dance.toggle = function () {
  if (this.active) { this.stop('已结束跳舞'); return; }
  const z = this.zoneAt(player.x, player.z);
  if (!z) { toast('💃 请到篮球场、体育馆前广场或操场再跳舞'); return; }
  if (typeof driving !== 'undefined' && driving) { toast('先下车再跳舞吧'); return; }
  if (typeof Battle !== 'undefined' && Battle.active) return;
  this.active = true; this.zone = z; this.t = 0; this.beat = -1;
  this._ensureFx(); this.fx.visible = true;
  toast('💃 在' + z + '开跳！按 B 或点「跳舞」结束');
  this.refreshBtn();
};

Dance.stop = function (msg) {
  if (!this.active) return;
  this.active = false; this.zone = '';
  if (this.fx) this.fx.visible = false;
  if (msg) toast(msg);
  this.refreshBtn();
};

Dance.refreshBtn = function () {
  const btn = $('danceBtn'), txt = $('danceTxt');
  if (!btn) return;
  const inZone = !!this.zoneAt(player.x, player.z);
  btn.classList.toggle('ready', inZone);
  btn.classList.toggle('on', this.active);
  if (txt) txt.textContent = this.active ? '停舞' : '跳舞';
};

/* 独立舞蹈姿势，覆盖正常 pose()；兼容 GLB 整体模型与骨骼角色 */
Dance.pose = function (rig, t) {
  const b = t * 6.4, s2 = Math.sin(b * 2), c2 = Math.cos(b * 2);
  if (rig.naiwa) {
    rig.naiwa.position.y = .06 * Math.abs(Math.sin(b));
    rig.naiwa.rotation.z = .13 * Math.sin(b * .5);
    rig.naiwa.rotation.x = -.06 * Math.abs(Math.cos(b));
    return;
  }
  if (!rig.body || !rig.head) return;
  rig.body.position.y = .817 + .105 * Math.abs(Math.sin(b));
  rig.body.rotation.x = -.05 + .05 * Math.cos(b * 2);
  rig.body.rotation.y = .34 * Math.sin(b * .5);
  rig.body.rotation.z = .11 * Math.sin(b);
  rig.head.rotation.x = -.07 + .11 * Math.sin(b * 2);
  rig.head.rotation.y = .24 * Math.sin(b * .5);
  if (rig.pony) rig.pony.rotation.x = -.13 + .22 * Math.sin(b);
  for (const { hip, knee, s } of rig.legs) {
    const ph = b + (s > 0 ? 0 : PI);
    hip.rotation.x = .28 * Math.sin(ph);
    hip.rotation.z = .04 * s;
    knee.rotation.x = -.22 - .34 * Math.max(0, Math.sin(ph));
  }
  for (const { arm, elbow, s } of rig.arms) {
    arm.rotation.x = -2.05 + .46 * Math.sin(b * 2 + (s > 0 ? 0 : PI));
    arm.rotation.z = s * (1.05 + .32 * c2);
    elbow.rotation.x = .42 + .48 * Math.sin(b * 2 + s);
  }
};

Dance.tick = function (t, dt) {
  const z = this.zoneAt(player.x, player.z);
  if (this.active) {
    if (!z || (typeof driving !== 'undefined' && driving) || (typeof airborne !== 'undefined' && airborne) ||
        (typeof Battle !== 'undefined' && Battle.active)) this.stop();
    else this.zone = z;
  }
  if (z && !this.active && t - this.hintAt > 22 && typeof modal !== 'undefined' && !modal) {
    this.hintAt = t;
    toast('💃 已进入' + z + '，按 B 或点「跳舞」开跳');
  }
  this.refreshBtn();
  if (!this.active) return;
  this.t += dt;
  const b = this.t * 6.4;
  const beat = Math.floor(this.t * 1.02);
  if (beat !== this.beat) {
    this.beat = beat;
    if (typeof soundOn !== 'undefined' && soundOn && typeof chirp === 'function') {
      chirp(beat % 4 === 0 ? 108 : 92, .16, .055, 'sine', 46);
      if (beat % 2 === 1) chirp(620, .06, .022, 'triangle', 360);
    }
  }
  this._ensureFx();
  this.fx.position.set(player.x, player.y, player.z);
  this.ring.scale.setScalar(1 + .14 * Math.sin(b));
  this.ring2.scale.setScalar(1 + .2 * Math.sin(b + 1.2));
  this.ring.rotation.z += dt * 1.6;
  this.ring2.rotation.z -= dt * 1.1;
  for (let i = 0; i < this.notes.length; i++) {
    const a = b * .35 + i * TAU / this.notes.length;
    const m = this.notes[i];
    m.position.set(Math.cos(a) * 1.28, .35 + 1.05 * Math.abs(Math.sin(b + i * .8)), Math.sin(a) * 1.28);
    m.rotation.y += dt * 3;
    m.scale.setScalar(.75 + .35 * Math.sin(b * 2 + i));
  }
};
