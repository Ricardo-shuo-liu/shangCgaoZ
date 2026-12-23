/* =====================================================================
 * 视觉与画质系统（借鉴《几猫国产3A大作》的画质分档与电影化后处理）
 *  - 低 / 中 / 高 / 极高 四档：分辨率缩放、MSAA、阴影精度、后处理强度
 *  - 线性 HDR 渲染 → ACES Filmic 色调映射 → 泛光 / 暗角 / 胶片颗粒 /
 *    轻微色散 / 对比与饱和度提升 / 受击红晕
 *  - 阴影相机跟随玩家：近景阴影更锐利，移动超过阈值才刷新
 *  - 自动按设备与 GPU 选择初始档位，支持设置面板实时切换
 * ===================================================================== */
'use strict';
const Visual = {
  tier: 'high',
  presets: {
    low:   { name: '低',   scale: .72, bloom: 0,     ca: 0,      grain: .015, vignette: .22, shadow: 1024, post: false },
    medium:{ name: '中',   scale: .92, bloom: 0,     ca: 0,      grain: .018, vignette: .26, shadow: 1792, post: false },
    high:  { name: '高',   scale: 1.0, bloom: .16,   ca: .0007,  grain: .02,  vignette: .30, shadow: 2048, post: true  },
    ultra: { name: '极高', scale: 1.0, bloom: .24,   ca: .0012,  grain: .022, vignette: .32, shadow: 3072, post: true  }
  },
  sensitivity: 1, fov: 74, invertY: false,
  rt: null, postScene: null, postCam: null, postMat: null,
  shadowAnchor: new T.Vector3(1e5, 0, 1e5), shadowTime: 0, dpr: 1,
  inited: false
};
window.Visual = Visual;

Visual.detectTier = function () {
  try {
    const saved = localStorage.getItem('sg_visual_tier');
    if (saved && this.presets[saved]) return saved;
  } catch (e) {}
  const mobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) < 900);
  if (mobile) return 'low';
  let gpu = '';
  try {
    const c = document.createElement('canvas'), gl = c.getContext('webgl2') || c.getContext('webgl');
    if (gl) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      gpu = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch (e) {}
  if (/SwiftShader|llvmpipe|Software|Mali|Adreno|PowerVR/i.test(gpu) || (/Intel/i.test(gpu) && !/Arc/i.test(gpu))) return 'low';
  return 'medium';
};

Visual.init = function () {
  if (this.inited) return;
  this.inited = true;
  try {
    const s = JSON.parse(localStorage.getItem('sg_visual_opts') || '{}');
    if (typeof s.sensitivity === 'number') this.sensitivity = clamp(s.sensitivity, .2, 3);
    if (typeof s.fov === 'number') this.fov = clamp(s.fov, 60, 95);
    this.invertY = !!s.invertY;
  } catch (e) {}
  this.tier = this.detectTier();

  const postMat = new T.ShaderMaterial({
    uniforms: {
      tScene: { value: null },
      uExposure: { value: 1.06 },
      uBloom: { value: .16 },
      uCA: { value: .0007 },
      uGrain: { value: .02 },
      uVignette: { value: .30 },
      uDamage: { value: 0 },
      uTime: { value: 0 },
      uTexel: { value: new T.Vector2(1 / 1280, 1 / 720) }
    },
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D tScene;
      uniform float uExposure,uBloom,uCA,uGrain,uVignette,uDamage,uTime;
      uniform vec2 uTexel;

      vec3 aces(vec3 x){
        const float a=2.51,b=.03,c=2.43,d=.59,e=.14;
        return clamp((x*(a*x+b))/(x*(c*x+d)+e),0.,1.);
      }
      vec3 sampleCA(vec2 uv){
        vec2 d=(uv-.5)*uCA;
        return vec3(texture2D(tScene,uv+d).r,texture2D(tScene,uv).g,texture2D(tScene,uv-d).b);
      }
      void main(){
        vec3 col=sampleCA(vUv);
        if(uBloom>.001){
          vec3 glow=vec3(0.);
          vec2 o=uTexel*3.2;
          glow+=max(vec3(0.),texture2D(tScene,vUv+vec2( o.x,0.)).rgb-.72);
          glow+=max(vec3(0.),texture2D(tScene,vUv+vec2(-o.x,0.)).rgb-.72);
          glow+=max(vec3(0.),texture2D(tScene,vUv+vec2(0., o.y)).rgb-.72);
          glow+=max(vec3(0.),texture2D(tScene,vUv+vec2(0.,-o.y)).rgb-.72);
          glow+=max(vec3(0.),texture2D(tScene,vUv+vec2( o.x, o.y)*1.7).rgb-.72)*.6;
          glow+=max(vec3(0.),texture2D(tScene,vUv+vec2(-o.x,-o.y)*1.7).rgb-.72)*.6;
          glow+=max(vec3(0.),texture2D(tScene,vUv+vec2(-o.x, o.y)*1.7).rgb-.72)*.6;
          glow+=max(vec3(0.),texture2D(tScene,vUv+vec2( o.x,-o.y)*1.7).rgb-.72)*.6;
          col+=glow*(uBloom*.42);
        }
        col*=uExposure;
        col=aces(col);
        // 轻微电影感调色：抬亮中间调、含蓄饱和
        float l=dot(col,vec3(.2126,.7152,.0722));
        col=mix(vec3(l),col,1.10);
        col=pow(max(col,0.),vec3(.96));
        float vig=1.-uVignette*smoothstep(.28,.86,length((vUv-.5)*vec2(1.12,1.0)));
        col*=vig;
        if(uDamage>.001){
          float edge=smoothstep(.18,.82,length((vUv-.5)*vec2(1.2,1.0)));
          col=mix(col,col*vec3(1.35,.42,.34),edge*uDamage*.85);
        }
        float n=fract(sin(dot(vUv*vec2(1920.,1080.)+uTime*61.,vec2(12.9898,78.233)))*43758.5453);
        col+=(n-.5)*uGrain;
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }
    `,
    depthTest: false, depthWrite: false
  });
  this.postMat = postMat;
  this.postScene = new T.Scene();
  this.postCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  this.postScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), postMat));
  this.applyQuality(this.tier);
};

Visual.applyQuality = function (tier) {
  const p = this.presets[tier] || this.presets.high;
  this.tier = tier;
  try { localStorage.setItem('sg_visual_tier', tier); } catch (e) {}
  const mobile = document.body.classList.contains('mobile');
  const maxDpr = mobile ? 1.25 : (tier === 'ultra' ? 1.65 : 1.45);
  this.dpr = Math.min(devicePixelRatio || 1, maxDpr);
  renderer.toneMapping = p.post ? T.NoToneMapping : (T.ACESFilmicToneMapping || T.NoToneMapping);
  renderer.toneMappingExposure = 1.07;
  document.body.classList.toggle('cinematic-post', !!p.post);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = mobile ? T.PCFShadowMap : T.PCFSoftShadowMap;
  const sm = Math.min(renderer.capabilities.maxTextureSize, p.shadow);
  if (sun.shadow.mapSize.x !== sm) {
    sun.shadow.mapSize.setScalar(sm);
    sun.shadow.map?.dispose(); sun.shadow.map = null;
    renderer.shadowMap.needsUpdate = true;
  }
  this.postMat.uniforms.uBloom.value = mobile ? 0 : p.bloom;
  this.postMat.uniforms.uCA.value = mobile ? 0 : p.ca;
  this.postMat.uniforms.uGrain.value = p.grain;
  this.postMat.uniforms.uVignette.value = p.vignette;
  if (typeof resize === 'function') resize();
  if (typeof lastYaw !== 'undefined') { lastYaw = lastPitch = 999; }
};

Visual.saveOpts = function () {
  try {
    localStorage.setItem('sg_visual_opts', JSON.stringify({
      sensitivity: this.sensitivity, fov: this.fov, invertY: this.invertY
    }));
  } catch (e) {}
};

/* 主循环渲染入口：线性离屏 → 电影化后处理 */
Visual.render = function (t, dt) {
  const p = this.presets[this.tier], w = screenCrop.width, h = screenCrop.height;
  // 阴影相机跟随玩家：始终覆盖近景 110m，显著提升阴影锐度
  if (!airborne) {
    const moved = Math.hypot(player.x - this.shadowAnchor.x, player.z - this.shadowAnchor.z);
    if (moved > 16 && t - this.shadowTime > 2.2) {
      this.shadowAnchor.set(player.x, 0, player.z);
      this.shadowTime = t;
      const [sx, , sz] = dayPresets[period].slice(9, 12);
      sun.target.position.set(player.x - 71, 0, player.z - 65);
      sun.position.set(sx * 1.83 + player.x - 71, sz * 1.83, -268 * 1.83 + player.z - 65);
      Object.assign(sun.shadow.camera, { left: -122, right: 122, top: 122, bottom: -122, near: 3, far: 720 });
      sun.shadow.camera.updateProjectionMatrix();
      skyMat.uniforms.sun.value.copy(sun.position).sub(sun.target.position).normalize();
      renderer.shadowMap.needsUpdate = true;
    }
  }
  const dmg = (typeof Wanted !== 'undefined' && Wanted.hp < 45) ? (1 - Wanted.hp / 45) * .5 : 0;
  this.postMat.uniforms.uDamage.value = feDamp(this.postMat.uniforms.uDamage.value, dmg, 6, dt);
  this.postMat.uniforms.uTime.value = t;
  if (!p.post || w < 2 || h < 2) {
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
    return;
  }
  if (!this.rt || this.rt.width !== w || this.rt.height !== h) {
    this.rt?.dispose();
    this.rt = new T.WebGLRenderTarget(w, h, {
      minFilter: T.LinearFilter, magFilter: T.LinearFilter,
      type: T.UnsignedByteType, depthBuffer: true, stencilBuffer: false,
      colorSpace: T.LinearSRGBColorSpace
    });
    this.postMat.uniforms.tScene.value = this.rt.texture;
    this.postMat.uniforms.uTexel.value.set(1 / w, 1 / h);
  }
  renderer.setRenderTarget(this.rt);
  renderer.clear();
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  renderer.render(this.postScene, this.postCam);
};

Visual.initSettings = function () {
  const panel = $('settingsPanel'); if (!panel || panel.dataset.ready) return;
  panel.dataset.ready = '1';
  const tiers = ['low', 'medium', 'high', 'ultra'];
  const qseg = $('qualitySeg');
  if (qseg) {
    qseg.innerHTML = tiers.map(k => '<button type="button" data-tier="' + k + '">' + this.presets[k].name + '</button>').join('');
    const sync = () => qseg.querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.tier === this.tier));
    sync();
    qseg.addEventListener('click', e => {
      const b = e.target.closest('[data-tier]'); if (!b) return;
      this.applyQuality(b.dataset.tier); sync();
      toast('画质已切换 · ' + this.presets[this.tier].name);
    });
  }
  const sens = $('setSens'), fov = $('setFov'), invert = $('setInvert');
  if (sens) {
    sens.value = this.sensitivity; $('setSensVal').textContent = this.sensitivity.toFixed(2) + 'x';
    sens.oninput = () => { this.sensitivity = +sens.value; $('setSensVal').textContent = this.sensitivity.toFixed(2) + 'x'; this.saveOpts(); };
  }
  if (fov) {
    fov.value = this.fov; $('setFovVal').textContent = this.fov + '°';
    fov.oninput = () => {
      this.fov = +fov.value; $('setFovVal').textContent = this.fov + '°';
      camera.fov = clamp(this.fov + Math.max(0, 1.34 - camera.aspect) * 14, this.fov, 98);
      camera.updateProjectionMatrix(); this.saveOpts();
    };
  }
  if (invert) {
    invert.classList.toggle('sel', this.invertY);
    invert.textContent = this.invertY ? '开启' : '关闭';
    invert.onclick = () => { this.invertY = !this.invertY; invert.classList.toggle('sel', this.invertY); invert.textContent = this.invertY ? '开启' : '关闭'; this.saveOpts(); };
  }
  const sb = $('settingsBtn');
  if (sb) sb.onclick = () => { if (modal === 'settings') showModal(); else showModal('settings'); };
};
