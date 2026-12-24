/* =====================================================================
 * 五星通缉角色外观：詹姆丝 / 海花 / 冰冰（二阶段光头）/ 双双 + 掉落武器
 *  - 指定素材来自 cgmodel.com（需登录购买后下载，WAF 拦截匿名访问）：
 *      把下载的 GLB 转存为 assets/roles/<key>.glb，本模块自动按需加载
 *  - 未放入 GLB 时使用统一校服骨骼重染色兜底，零下载、不穿模
 *  - 所有 GLB 统一归一化到 1.72m、脚底贴 y=0、朝向 -Z，装饰件按真实包围盒定位
 *  - 旧保安 / 校警 / 特勤人物素材已彻底移除，不再参与刷新
 * ===================================================================== */
'use strict';
const BossModels = {
  roles: {
    zhamsi: {
      name: '詹姆丝', stars: [1, 2],
      cgmodel: 'https://www.cgmodel.com/model/464839.html',
      glb: 'assets/roles/zhamsi.glb',
      palette: { shirt: 0x6b3fa0, navy: 0x2d1b47, navyDark: 0x1d1130, hair: 0x1b1326, skin: 0xf0be9a, accent: 0xb478ff },
      aura: 0x9b5cff
    },
    haihua: {
      name: '海花', stars: [3],
      cgmodel: 'https://www.cgmodel.com/model/241559.html',
      glb: 'assets/roles/haihua.glb',
      palette: { shirt: 0x1c9fb5, navy: 0x0d4559, navyDark: 0x092e3d, hair: 0x123b52, skin: 0xf3c6a8, accent: 0x4ee2ec },
      aura: 0x2fd9e8
    },
    bingbing: {
      name: '冰冰', stars: [4], boss: true,
      cgmodel: 'https://www.cgmodel.com/model/635380.html',
      glb: 'assets/roles/bingbing.glb',
      palette: { shirt: 0x8fd8ff, navy: 0x2c6b9c, navyDark: 0x183f66, hair: 0xe6f6ff, skin: 0xf7d5c2, accent: 0xa8ecff },
      aura: 0x7fd6ff
    },
    shuangshuang: {
      name: '双双', stars: [5], boss: true,
      cgmodel: 'https://www.cgmodel.com/model/363006.html',
      glb: 'assets/roles/shuangshuang.glb',
      palette: { shirt: 0xd83b3b, navy: 0x36121e, navyDark: 0x200a12, hair: 0x1a1014, skin: 0xf4c5a3, accent: 0xffc84a },
      aura: 0xff7a3c
    },
    dropWeapon: {
      name: '双星裁决',
      cgmodel: 'https://www.cgmodel.com/model/455007.html',
      glb: 'assets/roles/drop_weapon.glb'
    },
    playerFemale: {
      name: '女性主角',
      cgmodel: 'https://www.cgmodel.com/model/588407.html',
      glb: 'assets/roles/player_female.glb',
      palette: { shirt: 0xe33c52, navy: 0x1c304b, navyDark: 0x15263d, hair: 0x2a2028, skin: 0xf3bc96, accent: 0xffd27a }
    },
    playerMale: {
      name: '男性主角',
      cgmodel: 'https://www.cgmodel.com/model/207326.html',
      glb: 'assets/roles/player_male.glb',
      palette: { shirt: 0xe93332, navy: 0x1c304b, navyDark: 0x15263d, hair: 0x232028, skin: 0xf3bc96, accent: 0xffd27a }
    }
  },
  templates: {}, loading: {}, drops: [], _t: 0, _manifest: null, _manifestP: null, _heroSeq: 0,
  // 低端手机用轻量程序化造型，避免高面数 GLB 造成卡顿
  // 模型已大幅减面压缩，手机与低配设备同样加载真实 GLB，避免出现「只有部分设备有建模」
  useGlb: true
};
window.BossModels = BossModels;

/* 统一 GLB 归一化：1.72m 高、脚底贴地、不穿门框、不穿插装饰件 */
BossModels.normalizeGlb = function (g, targetH, faceFlip) {
  g.updateMatrixWorld(true);
  let box = new T.Box3().setFromObject(g);
  const h = Math.max(.001, box.max.y - box.min.y);
  g.scale.multiplyScalar(targetH / h);
  if (faceFlip) g.rotation.y = PI;
  g.updateMatrixWorld(true);
  box = new T.Box3().setFromObject(g);
  g.position.y -= box.min.y;
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
  return g;
};

/* 从真实前后端读取已放置的角色 GLB 清单，避免空插槽产生 404 噪声 */
BossModels.fetchManifest = function () {
  if (this._manifest) return Promise.resolve(this._manifest);
  if (location.protocol === 'file:') return Promise.resolve(null);
  if (!this._manifestP) {
    // 静态托管/离线没有 /api/roles 时返回 null，让 loadGlb 直接按文件名请求；
    // 不能把空清单当成「所有插槽为空」，否则新角色与太刀 GLB 会被全部跳过
    this._manifestP = fetch('/api/roles', { cache: 'no-store' })
      .then(r => r.ok ? r.json() : null)
      .then(j => (this._manifest = (j && Array.isArray(j.files)) ? new Set(j.files) : null))
      .catch(() => (this._manifest = null));
  }
  return this._manifestP;
};

/* 按需加载外部 GLB（文件不存在时静默回退到程序化造型，不报错）
 *  - 同一个 key 的并发请求共享同一个 Promise，避免 loading 竞态丢掉性别切换 */
BossModels.loadGlb = function (key) {
  if (!this.useGlb) return Promise.resolve(null);
  if (this.templates[key]) return Promise.resolve(this.templates[key]);
  if (this.loading[key]) return this.loading[key];
  const role = this.roles[key];
  if (!role || !role.glb) return Promise.resolve(null);
  const file = role.glb.split('/').pop();
  const p = this.fetchManifest().then(list => {
    // 前后端提供清单时，只请求确实存在的插槽；离线 file:// 仍直接尝试
    if (list && !list.has(file)) throw Error('slot empty');
    const fetchOne = (attempt) => fetch(role.glb, { cache: 'no-store' }).then(r => {
      if (!r.ok) throw Error('no glb ' + r.status);
      return r.arrayBuffer();
    }).catch(e => {
      if (attempt >= 2) throw e;
      return new Promise(res => setTimeout(res, 400 * (attempt + 1))).then(() => fetchOne(attempt + 1));
    });
    return fetchOne(0);
  }).then(buf => {
    if (typeof NaiwaModels === 'undefined') throw Error('no parser');
    const parsed = NaiwaModels.parse(buf);
    return Promise.all(parsed.imageTasks).then(() => {
      const g = this.normalizeGlb(parsed.root, key === 'dropWeapon' ? .95 : 1.72, false);
      this.templates[key] = g;
      if (key === 'dropWeapon') {
        if (typeof WeaponModels !== 'undefined' && WeaponModels.onKatanaLoaded) WeaponModels.onKatanaLoaded(g);
      } else if (typeof Wanted !== 'undefined' && Wanted.police) {
        // 首次刷出时 GLB 尚未到达，模板就绪后把场上对应抓人单位升级为新资源
        for (const u of Wanted.police) {
          if (u.kind === key && u.rig && !u.rig.naiwa) {
            u.rig.setNaiwa(g.clone(), key);
            u.rig._modelHeight = 1.72;
            this.syncAura(u.rig, !!u.boss);
          }
        }
      }
      if (typeof Remotes !== 'undefined' && Remotes.map) {
        for (const r of Remotes.map.values()) {
          if (r._remoteModelKey === key && r.rig && !r.rig.naiwa) {
            r.rig.setNaiwa(g.clone(), key);
            r.rig._modelHeight = 1.72;
          }
        }
      }
      return g;
    });
  }).catch(() => null).finally(() => { delete this.loading[key]; });
  this.loading[key] = p;
  return p;
};

/* student() 把人物烘焙成顶点色网格，改顶点色即可染色且不影响其他学生 */
BossModels.recolor = function (rig, pal) {
  if (!pal || !rig || !rig.skinMeshes) return;
  rig._pal = pal;
  const map = [
    [0xe93332, pal.shirt], [0xd13b32, pal.shirt], [0xcd352c, pal.shirt], [0xb62824, pal.shirt],
    [0x1c304b, pal.navy], [0x15263d, pal.navyDark], [0x142941, pal.navyDark],
    [0x28222a, pal.hair], [0x3d2c27, pal.hair],
    [0xf3bc96, pal.skin], [0xe5a57f, pal.skinShade || pal.skin]
  ].map(([src, dst]) => [new T.Color(src), new T.Color(dst)]);
  for (const m of rig.skinMeshes) {
    const a = m.geometry && m.geometry.attributes && m.geometry.attributes.color;
    if (!a) continue;
    for (let i = 0; i < a.count; i++) {
      const r = a.getX(i), g = a.getY(i), b = a.getZ(i);
      let best = null, bd = .012;
      for (const [s, d] of map) {
        const q = (r - s.r) ** 2 + (g - s.g) ** 2 + (b - s.b) ** 2;
        if (q < bd) { bd = q; best = d; }
      }
      if (best) a.setXYZ(i, best.r, best.g, best.b);
    }
    a.needsUpdate = true;
  }
};

/* 贴地光环 + 头顶信标：按真实身高定位，绝不插进模型内部 */
BossModels.syncAura = function (rig, big) {
  if (!rig || !rig._bossAura) return;
  const height = rig._modelHeight || 1.72;
  if (rig._bossRing) {
    rig._bossRing.position.y = .025;
    rig._bossRing.scale.setScalar(big ? 1.28 : 1);
  }
  if (rig._bossCrown) rig._bossCrown.position.y = height + .14;
};

BossModels.decorate = function (rig, role, key) {
  const aura = new T.Group();
  const ring = new T.Mesh(new T.RingGeometry(.68, .9, 28), new T.MeshBasicMaterial({
    color: role.aura || 0xffc84a, transparent: true, opacity: .62, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending
  }));
  ring.rotation.x = -PI / 2; ring.position.y = .025; aura.add(ring);
  const crown = new T.Mesh(new T.SphereGeometry(.085, 10, 8), new T.MeshBasicMaterial({
    color: role.accent || role.aura || 0xffc84a, transparent: true, opacity: .9, depthWrite: false
  }));
  crown.position.y = 1.86; aura.add(crown);
  rig.root.add(aura);
  rig._bossAura = aura; rig._bossRing = ring; rig._bossCrown = crown;
  rig._modelHeight = 1.72;
  // 不缩放 root：boss 靠光环/颜色/信标区分，避免身高超过门框与场景穿模
  rig.root.scale.setScalar(1);
  this.syncAura(rig, !!role.boss);
  return aura;
};

/* 真·光头：hair 已被烘进顶点色网格，直接把头发顶点改成肤色 */
BossModels.setBald = function (rig, pal) {
  if (!rig || !rig.skinMeshes || !pal) return;
  const hair = new T.Color(pal.hair || 0x28222a), skin = new T.Color(pal.skin || 0xf3bc96), c = new T.Color();
  for (const m of rig.skinMeshes) {
    const a = m.geometry && m.geometry.attributes && m.geometry.attributes.color;
    if (!a) continue;
    for (let i = 0; i < a.count; i++) {
      c.setRGB(a.getX(i), a.getY(i), a.getZ(i));
      if (Math.abs(c.r - hair.r) + Math.abs(c.g - hair.g) + Math.abs(c.b - hair.b) < .16) a.setXYZ(i, skin.r, skin.g, skin.b);
    }
    a.needsUpdate = true;
  }
};

/* 远端同步的冰冰二阶段外观（只换外观，不加属性/不弹提示） */
BossModels.setPhase2Static = function (rig) {
  if (!rig) return;
  const pal = rig._pal || (this.roles.bingbing && this.roles.bingbing.palette);
  if (rig.naiwa) {
    rig.root.remove(rig.naiwa); rig.naiwa = null; rig.naiwaName = '';
    for (const m of rig.skinMeshes) m.visible = true;
    rig._modelHeight = 1.72;
  }
  this.setBald(rig, pal);
  if (rig._bossRing) {
    rig._bossRing.material.color.setHex(0x6ce8ff);
    rig._bossRing.material.opacity = .92;
    rig._bossRing.scale.setScalar(1.35);
  }
  if (rig._bossCrown) rig._bossCrown.material.color.setHex(0xffffff);
  this.syncAura(rig, true);
};

/* 冰冰二阶段：切回可真实变光头的程序化骨骼 + 冰晶强化光环 + 属性增强 */
BossModels.setPhase2 = function (u) {
  if (!u || u.phase2) return;
  u.phase2 = true;
  const rig = u.rig;
  if (rig) {
    const pal = rig._pal || (this.roles.bingbing && this.roles.bingbing.palette);
    if (rig.naiwa && typeof NaiwaModels !== 'undefined') {
      NaiwaModels.clear(rig, true);
      rig._modelHeight = 1.72;
    }
    this.setBald(rig, pal);
    if (rig._bossRing) {
      rig._bossRing.material.color.setHex(0x6ce8ff);
      rig._bossRing.material.opacity = .92;
      rig._bossRing.scale.setScalar(1.35);
    }
    if (rig._bossCrown) rig._bossCrown.material.color.setHex(0xffffff);
    this.syncAura(rig, true);
  }
  if (u.beaconMat) u.beaconMat.color.setHex(0x6ce8ff);
  if (u.beacon) u.beacon.position.y = (rig && rig._modelHeight ? rig._modelHeight : 1.72) + .42;
  u.speed *= 1.32; u.dmg = Math.round(u.dmg * 1.45); u.interval *= .62;
  toast('❄️ 冰冰进入二阶段：光头形态，能力大幅强化！');
  feSfx('siren');
};

/* 生成角色 rig：优先外部 GLB 整体模型，否则程序化造型 */
BossModels.makeRig = function (key, female) {
  const role = this.roles[key] || {};
  const rig = student(true, role.palette ? role.palette.shirt : 0xe93332, !!female);
  if (role.palette) this.recolor(rig, role.palette);
  if (role.aura) this.decorate(rig, role, key);
  if (this.templates[key]) {
    rig.setNaiwa(this.templates[key].clone(), key);
    rig._modelHeight = 1.72;
    this.syncAura(rig, !!role.boss);
  }
  return rig;
};

/* 大boss掉落武器：发光旋转的模型，走近自动拾取 */
BossModels.makeDropWeapon = function (x, y, z) {
  let g;
  if (this.templates.dropWeapon) {
    g = this.normalizeGlb(this.templates.dropWeapon.clone(), .95, false);
  } else {
    g = new T.Group();
    const body = new T.Mesh(new T.CylinderGeometry(.055, .07, .95, 8), new T.MeshStandardMaterial({ color: 0xffd257, emissive: 0x8a4a00, emissiveIntensity: .7, metalness: .75, roughness: .25 }));
    body.rotation.z = PI / 2; g.add(body);
    const blade = new T.Mesh(new T.ConeGeometry(.13, .5, 4), new T.MeshStandardMaterial({ color: 0xfff0a8, emissive: 0xff9a2e, emissiveIntensity: .9, metalness: .6, roughness: .2 }));
    blade.rotation.z = -PI / 2; blade.position.x = .68; g.add(blade);
    const core = new T.Mesh(new T.OctahedronGeometry(.14), new T.MeshBasicMaterial({ color: 0xffe07a }));
    core.position.set(-.52, 0, 0); g.add(core);
  }
  const halo = new T.Mesh(new T.RingGeometry(.72, .92, 28), new T.MeshBasicMaterial({ color: 0xffd257, transparent: true, opacity: .72, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
  halo.rotation.x = -PI / 2; halo.position.y = .03;
  const root = new T.Group(); root.add(g); root.add(halo);
  root.position.set(x, y + 1.05, z);
  scene.add(root);
  const item = { root, g, halo, x, y, z, born: this._t, taken: false };
  this.drops.push(item);
  return item;
};

BossModels.tick = function (t, dt) {
  this._t = t;
  for (let i = this.drops.length - 1; i >= 0; i--) {
    const d = this.drops[i];
    if (d.taken) { scene.remove(d.root); this.drops.splice(i, 1); continue; }
    d.g.rotation.y += dt * 2.4;
    d.g.position.y = Math.sin(t * 3.2) * .16;
    d.halo.scale.setScalar(1 + .08 * Math.sin(t * 4));
    if (typeof player !== 'undefined' && Math.hypot(player.x - d.x, player.z - d.z) < 2.4 && Math.abs(player.y - d.y) < 3.2) {
      d.taken = true;
      if (typeof Combat !== 'undefined' && Combat.grantBossWeapon) Combat.grantBossWeapon();
      if (typeof toast === 'function') toast('🔥 拾取大boss掉落武器：双星裁决（按 3 切换）');
      feSfx('reload');
    }
  }
};

BossModels.clearDrops = function () {
  for (const d of this.drops) scene.remove(d.root);
  this.drops.length = 0;
};

/* 玩家角色：按性别懒加载 GLB；若上传了自定义照片则保留照片脸 */
BossModels.applyPlayerModel = function (female) {
  if (typeof hero === 'undefined' || !hero) return;
  const seq = ++this._heroSeq;
  hero.setFemale(!!female);
  const hasPhoto = !!(hero.photo && hero.photo.visible);
  if (hasPhoto || !this.useGlb) {
    if (hero.naiwa) hero.clearNaiwa(true);
    return;
  }
  const key = female ? 'playerFemale' : 'playerMale';
  this.loadGlb(key).then(g => {
    if (seq !== this._heroSeq || !g || typeof hero === 'undefined' || (hero.photo && hero.photo.visible)) return;
    hero.clearNaiwa(true);
    hero.setNaiwa(g.clone(), key);
    hero.root.scale.setScalar(1);
  });
};

/* 角色编辑预览：与局内主角使用同一套性别 GLB，避免预览与局内不一致 */
BossModels.applyPreviewModel = function (female, model) {
  if (!model) return;
  model.setFemale(!!female);
  if (!this.useGlb) { model.clearNaiwa(true); return; }
  const key = female ? 'playerFemale' : 'playerMale';
  const apply = g => {
    model.clearNaiwa(false);
    if (g) model.setNaiwa(g.clone(), key);
    else model.clearNaiwa(true);
  };
  if (this.templates[key]) apply(this.templates[key]);
  else this.loadGlb(key).then(apply);
};
setTimeout(() => { if (typeof hero !== 'undefined') BossModels.applyPlayerModel(hero.female); }, 2600);
