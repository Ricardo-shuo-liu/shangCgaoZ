/* =====================================================================
 * GLB 2.0 轻量解析器 + 学生 NPC 奶娃资产
 *  - parse(): 解析 GLB 2.0（POSITION / NORMAL / TEXCOORD_0 / COLOR_0、
 *    内嵌贴图、节点层级、emissive / unlit 材质）为 Three.js 网格
 *  - 7 个奶娃资产统一到 1.5m、脚底贴地、整体挂载，pose() 走整体起伏与轻微侧摆
 *  - load(): 本地 7 个 naiwahub 奶娃 GLB，供门卫保安 NPC 使用；
 *    学生 crowd NPC 保持原校服骨骼，不被替换
 * ===================================================================== */
'use strict';
const NaiwaModels = {
  files: ['frog', 'little', 'egg', 'mouse', 'soy', 'bull', 'kangaroo'],
  base: 'assets/models/',
  templates: [], byName: {}, ready: false, failed: 0, applied: 0
};
window.NaiwaModels = NaiwaModels;

const GLB_COMP = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const GLB_SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const GLB_ATTR = { POSITION: 'position', NORMAL: 'normal', TEXCOORD_0: 'uv', COLOR_0: 'color' };

NaiwaModels.parse = function (buf) {
  const dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x46546c67) throw Error('not glb');
  let off = 12, json = null, bin = null;
  while (off + 8 <= buf.byteLength) {
    const len = dv.getUint32(off, true), type = dv.getUint32(off + 4, true);
    const start = off + 8;
    if (type === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, start, len)));
    else if (type === 0x004e4942) bin = new Uint8Array(buf, start, len);
    off = start + len;
  }
  if (!json || !bin) throw Error('glb chunks');
  const views = json.bufferViews || [], accs = json.accessors || [];
  const attrSize = (i) => GLB_SIZE[accs[i].type] || 3;
  const read = (idx) => {
    const a = accs[idx], v = views[a.bufferView];
    const C = GLB_COMP[a.componentType], n = GLB_SIZE[a.type] || 1;
    const stride = v.byteStride || n * C.BYTES_PER_ELEMENT;
    const base = (v.byteOffset || 0) + (a.byteOffset || 0);
    if (!v.byteStride) return new C(bin.buffer, bin.byteOffset + base, a.count * n);
    const out = new C(a.count * n);
    const src = new C(bin.buffer, bin.byteOffset + base, (a.count - 1) * stride / C.BYTES_PER_ELEMENT + n);
    const step = stride / C.BYTES_PER_ELEMENT;
    for (let i = 0; i < a.count; i++) for (let k = 0; k < n; k++) out[i * n + k] = src[i * step + k];
    return out;
  };
  const imageTasks = [];
  // 仅 baseColor / emissive 贴图是 sRGB；法线、金属度粗糙度贴图必须是线性空间
  const srgbIdx = new Set();
  for (const m of json.materials || []) {
    const p = m.pbrMetallicRoughness || {};
    if (p.baseColorTexture) srgbIdx.add(p.baseColorTexture.index);
    if (m.emissiveTexture) srgbIdx.add(m.emissiveTexture.index);
  }
  const textures = (json.textures || []).map((t, ti) => {
    const img = json.images[t.source === undefined ? 0 : t.source];
    if (!img || img.bufferView === undefined) return null;
    const v = views[img.bufferView];
    const blob = new Blob([bin.slice(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength)], { type: img.mimeType || 'image/png' });
    const url = URL.createObjectURL(blob);
    const tex = new T.Texture();
    tex.flipY = false;                       // glTF UV 原点在左上
    if (T.SRGBColorSpace) tex.colorSpace = srgbIdx.has(ti) ? T.SRGBColorSpace : T.NoColorSpace;
    tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping;
    imageTasks.push(new Promise(res => {
      const el = new Image();
      el.onload = () => { tex.image = el; tex.needsUpdate = true; URL.revokeObjectURL(url); res(); };
      el.onerror = () => { URL.revokeObjectURL(url); res(); };
      el.src = url;
    }));
    return tex;
  });
  const texAt = (o) => (o && textures[o.index]) || null;
  // 同一材质可能被多个 primitive 共用：只要其中一个用 COLOR_0 就开顶点色
  const colorMats = new Set();
  for (const m of json.meshes || []) for (const pr of m.primitives)
    if (pr.attributes.COLOR_0 !== undefined) colorMats.add(pr.material === undefined ? 0 : pr.material);
  const unlitExt = (json.extensionsUsed || []).indexOf('KHR_materials_unlit') >= 0;
  const mats = (json.materials || []).map((m, i) => {
    const p = m.pbrMetallicRoughness || {};
    const unlit = unlitExt || (m.extensions && m.extensions.KHR_materials_unlit);
    const opts = { side: m.doubleSided ? T.DoubleSide : T.FrontSide };
    const f = p.baseColorFactor;
    if (f) opts.color = new T.Color(f[0], f[1], f[2]);
    const map = texAt(p.baseColorTexture);
    if (map) opts.map = map;
    if (colorMats.has(i)) opts.vertexColors = true;
    if (unlit) return new T.MeshBasicMaterial(opts);   // 照片烘焙色，不受光照影响
    opts.roughness = p.roughnessFactor === undefined ? .82 : p.roughnessFactor;
    opts.metalness = p.metallicFactor || 0;
    // frog / egg 把颜色烘焙在 emissiveTexture 上（frog 的 baseColorFactor 是纯黑）
    const ef = m.emissiveFactor || [0, 0, 0], em = texAt(m.emissiveTexture);
    if (em) { opts.emissiveMap = em; opts.emissive = new T.Color(ef[0], ef[1], ef[2]); }
    else if (ef[0] || ef[1] || ef[2]) opts.emissive = new T.Color(ef[0], ef[1], ef[2]);
    return new T.MeshStandardMaterial(opts);
  });
  const meshes = (json.meshes || []).map(m => {
    const g = new T.Group();
    for (const pr of m.primitives) {
      const geo = new T.BufferGeometry();
      for (const key in pr.attributes) {
        const name = GLB_ATTR[key];
        if (!name) continue;
        const ai = pr.attributes[key];
        geo.setAttribute(name, new T.BufferAttribute(read(ai), attrSize(ai)));
      }
      if (pr.indices !== undefined) geo.setIndex(new T.BufferAttribute(read(pr.indices), 1));
      if (!geo.attributes.normal) geo.computeVertexNormals();
      const mat = mats[pr.material === undefined ? 0 : pr.material] || mats[0] || new T.MeshStandardMaterial();
      g.add(new T.Mesh(geo, mat));
    }
    return g;
  });
  const node = (i) => {
    const n = json.nodes[i], g = n.mesh === undefined ? new T.Group() : meshes[n.mesh];
    if (n.name) g.name = n.name;
    if (n.translation) g.position.set(n.translation[0], n.translation[1], n.translation[2]);
    if (n.rotation) g.quaternion.set(n.rotation[0], n.rotation[1], n.rotation[2], n.rotation[3]);
    if (n.scale) g.scale.set(n.scale[0], n.scale[1], n.scale[2]);
    if (n.matrix) { const m = new T.Matrix4().fromArray(n.matrix); m.decompose(g.position, g.quaternion, g.scale); }
    for (const c of n.children || []) g.add(node(c));
    return g;
  };
  const root = new T.Group();
  const sc = json.scenes ? json.scenes[json.scene || 0] : { nodes: [] };
  for (const i of sc.nodes || []) root.add(node(i));
  return { root, imageTasks };
};

/* 页面空闲后再拉取，避免影响首屏与角色 GLB 加载；加载完立即给学生 NPC 换装 */
NaiwaModels.load = async function () {
  this.files = ['frog', 'little', 'egg', 'mouse', 'soy', 'bull', 'kangaroo'];
  // 低带宽公网下限制并发 3 并重试，避免单条连接超时导致整批模型缺失
  const queue = this.files.slice();
  const worker = async () => {
    while (queue.length) {
      const name = queue.shift();
      let ok = false;
      for (let attempt = 0; attempt < 3 && !ok; attempt++) {
        try {
          const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
          const timer = ac ? setTimeout(() => ac.abort(), 25000) : null;
          const r = await fetch(this.base + name + '.glb', { cache: 'no-store', signal: ac ? ac.signal : undefined });
          if (timer) clearTimeout(timer);
          if (!r.ok) throw Error(r.status);
          const parsed = this.parse(await r.arrayBuffer());
          await Promise.all(parsed.imageTasks);
          const g = parsed.root;
          g.updateMatrixWorld(true);
          const box = new T.Box3().setFromObject(g);
          const h = Math.max(.001, box.max.y - box.min.y);
          g.scale.multiplyScalar(1.5 / h);
          g.updateMatrixWorld(true);
          const b2 = new T.Box3().setFromObject(g);
          g.position.y -= b2.min.y;
          g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
          const tpl = { name, group: g };
          this.templates.push(tpl);
          this.byName[name] = tpl;
          ok = true;
        } catch (e) {
          if (attempt === 2) { this.failed++; console.warn('NaiwaModels.load', name, e); }
          else await new Promise(res => setTimeout(res, 400 * (attempt + 1)));
        }
      }
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  this.ready = this.templates.length > 0;
  if (this.ready) this.applyCrowd();
  return this.ready;
};

/* 随机取一个奶娃模型；clone 共享几何与材质，避免重复上传 GPU */
NaiwaModels.random = function () {
  if (!this.templates.length) return null;
  return this.clone(this.templates[(Math.random() * this.templates.length) | 0]);
};
NaiwaModels.clone = function (t) {
  const g = t.group.clone();
  g.scale.multiplyScalar(.9 + Math.random() * .2);
  return g;
};
NaiwaModels.attachByName = function (rig, name) {
  const t = this.byName[name];
  if (!t || !rig || typeof rig.setNaiwa !== 'function') return null;
  rig.setNaiwa(this.clone(t), t.name);
  this.applied++;
  return t;
};
NaiwaModels.clear = function (rig, restoreSkin = true) {
  if (!rig) return;
  if (rig.naiwa && rig.root) rig.root.remove(rig.naiwa);
  rig.naiwa = null; rig.naiwaName = '';
  if (restoreSkin) for (const m of rig.skinMeshes || []) m.visible = true;
};

/* 学生 NPC：7 种奶娃资产随机分配（洗牌牌堆保证 7 种全部登场） */
NaiwaModels.applyCrowd = function () {
  if (!this.ready || !this.templates.length || typeof crowd === 'undefined' || !crowd.length) return 0;
  const bag = this.templates.slice();
  for (let i = bag.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [bag[i], bag[j]] = [bag[j], bag[i]]; }
  let n = 0;
  for (const o of crowd) {
    if (!o || !o.a || typeof o.a.setNaiwa !== 'function' || o.a.naiwa) continue;
    const t = bag.length ? bag.pop() : this.templates[(Math.random() * this.templates.length) | 0];
    o.a.setNaiwa(this.clone(t), t.name);
    n++;
  }
  this.applied += n;
  return n;
};

NaiwaModels.stats = function () {
  return { ready: this.ready, failed: this.failed, loaded: this.templates.map(t => t.name), applied: this.applied,
    crowd: typeof crowd === 'undefined' ? -1 : crowd.length,
    used: typeof crowd === 'undefined' ? [] : [...new Set(crowd.filter(o => o.a && o.a.naiwaName).map(o => o.a.naiwaName))] };
};

if (typeof window !== 'undefined') {
  const start = () => NaiwaModels.load().catch(e => console.warn('NaiwaModels.load', e));
  if (window.requestIdleCallback) requestIdleCallback(start, { timeout: 3500 });
  else setTimeout(start, 2600);
}
