'use strict';
/* =====================================================================
 * 圆梦楼 · 33 间独立毕业班级教室（按 index.html 旧版教室设计重建）
 *  - 每间教室与旧版 A13/B11 完全同款：推拉黑板（粉笔字 long time no see）、
 *    大理石讲台、课桌椅与文具、梁上红色标语、走廊门 + 单/双窗洞、真实窗外景、
 *    后墙大幅毕业合影 + 竖幅 + 射灯 + 矮柜绿植、12 盏日光灯
 *  - 教室长边沿教学楼 U 方向：2F~5F 每层 7 间（两侧 7m、中间 12m），
 *    6F 5 间居中，楼体两端保留实墙
 *  - 1F↔2F 楼梯可正常上下；3F~6F 用楼梯间电梯面板换层
 * ===================================================================== */

// 旧生日幻灯片全局状态桩：保持其余模块的只读引用安全（永远为 false）
const bd = { active: false };

const YM_FLOORS = 6;                       // 1F..6F
const YM_B = -5.25, YM_F = 5.85;           // 楼体进深范围（V）
const YM_W = YM_F - YM_B;                  // 11.1
const YM_MID = (YM_B + YM_F) / 2;          // 0.30
const YM_SLOTS = [
  [-38.2, -31.2], [-31.2, -24.2],
  [-18.0, -6.0], [-6.0, 6.0], [6.0, 18.0],
  [24.2, 31.2], [31.2, 38.2]
];
// 每层使用的槽位：2F~5F 七间，6F 五间（跳过两端，楼体那两段保持实墙+外窗）
const YM_FLOOR_SLOTS = {
  1: [0, 1, 2, 3, 4, 5, 6],
  2: [0, 1, 2, 3, 4, 5, 6],
  3: [0, 1, 2, 3, 4, 5, 6],
  4: [0, 1, 2, 3, 4, 5, 6],
  5: [1, 2, 3, 4, 5]
};

const ClassRooms = {
  rooms: [], byIdMap: new Map(), built: false,
  boardTex: null, boardMat: null, mottoMat: null, clockMat: null, paneMat: null
};
window.ClassRooms = ClassRooms;

/* ---------- 教室平面参数：进深 11.1 固定，长度 L 随槽位变化 ---------- */
function ymSplitSpan(a, b, gap, target) {
  if (b - a < .7) return [];
  const n = Math.max(1, Math.round((b - a + gap) / (target + gap)));
  const w = (b - a - (n - 1) * gap) / n;
  const out = [];
  for (let i = 0; i < n; i++) { const s = a + i * (w + gap); out.push([s, s + w]); }
  return out;
}
function ymRoomPlan(L) {
  const wide = L >= 9.4;
  const dw = .45, doorW = 1.74;
  // 旧版：走廊侧长墙两端各一扇门（窄教室只留前门），中间为走廊窗
  const doors = wide ? [[dw, dw + doorW], [L - dw - doorW, L - dw]] : [[dw, dw + doorW]];
  const corrWin = ymSplitSpan(doors[0][1] + .34, wide ? doors[1][0] - .34 : L - .42, .34, 2.1);
  const outerWin = ymSplitSpan(.73, L - .73, .30, 2.4);
  const rows = wide ? 7 : 4, r0 = wide ? 3.15 : 2.62;
  const p1 = r0 - .41;
  const p2 = wide ? r0 + 4 * 1.134 + .24 : r0 + 1.134 * 1.5 + .16;
  const lightV = wide ? [1.5, 4.5, 7.5, 10.5] : [1.35, 3.75, 6.15];
  return { wide, doors, corrWin, outerWin, rows, r0, pillars: [p1, p2], lightV };
}

/* ---------- 黑板：粉笔字 long time no see ---------- */
function ymBoardTexture() {
  return tex(canvas(1792, 512, (g, w, h) => {
    const fade = g.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0, '#41655e'); fade.addColorStop(.56, '#2b514d'); fade.addColorStop(1, '#2b4745');
    g.fillStyle = fade; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 385; i++) {
      g.save(); g.translate(R(0, w), R(0, h)); g.rotate(R(-.36, .34));
      g.fillStyle = 'rgba(223,241,215,' + R(.007, .037) + ')';
      g.beginPath(); g.ellipse(0, 0, R(28, 174), R(1, 21), 0, 0, TAU); g.fill(); g.restore();
    }
    g.fillStyle = '#efeacb'; g.fillRect(23, 22, 119, 71);
    g.fillStyle = '#808f7c'; for (let i = 0; i < 6; i++) g.fillRect(34, 32 + i * 10, 91, 2);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(255,255,235,.3)'; g.shadowBlur = 5;
    g.fillStyle = 'rgba(245,242,222,.95)';
    g.font = 'bold 150px "Segoe Script", "Brush Script MT", "KaiTi", Georgia, serif';
    g.fillText('long time no see', w / 2, h * .47);
    g.shadowBlur = 0;
    g.fillStyle = 'rgba(235,232,205,.55)'; g.font = 'italic 34px Georgia, serif';
    g.fillText('— 商城高中 · 滨河路本部 —', w / 2, h * .8);
    for (let k = 0; k < 4700; k++) {
      g.fillStyle = 'rgba(255,255,220,' + R(.018, .151) + ')';
      g.fillRect(R(0, w), R(0, h), R(.5, 2.9), R(.5, 2));
    }
  }));
}

function ymMottoMat() {
  if (ClassRooms.mottoMat) return ClassRooms.mottoMat;
  return ClassRooms.mottoMat = mat(0xffffff, {
    map: tex(canvas(1792, 168, (g, w, h) => {
      g.fillStyle = '#fff0bc'; g.fillRect(0, 0, w, h); g.fillStyle = '#d33525'; g.fillRect(742, 0, 308, h);
      g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = 'bold 96px KaiTi, STKaiti, serif';
      for (let i = 0; i < 10; i++) {
        let left = i < 5 ? i * 148.4 : 1050 + (i - 5) * 148.4;
        g.strokeStyle = '#ce9250'; g.lineWidth = 3; g.strokeRect(left + 3, 3, 142, 162);
        g.fillStyle = '#b43829'; g.fillText('你有多自律就有多优秀'[i], left + 74, 86);
      }
      function star(x, y, r, a = 0) {
        g.beginPath();
        for (let i = 0; i < 10; i++) { let t = i * PI / 5 - PI / 2 + a, Rr = r * (i % 2 ? .388 : 1); g.lineTo(x + Math.cos(t) * Rr, y + Math.sin(t) * Rr); }
        g.closePath(); g.fillStyle = '#ffdc52'; g.fill();
      }
      star(792, 57, 30); for (let [x, y] of [[842, 21], [864, 43], [861, 74], [842, 96]]) star(x, y, 10, Math.atan2(57 - y, 792 - x) + PI / 2);
    }))
  });
}
function ymClockMat() {
  if (ClassRooms.clockMat) return ClassRooms.clockMat;
  return ClassRooms.clockMat = mat(0xffffff, {
    map: tex(canvas(256, 256, (g, w, h) => {
      g.fillStyle = '#384048'; g.fillRect(0, 0, w, h); g.fillStyle = '#f9f9ef'; g.fillRect(14, 14, w - 28, h - 28);
      g.translate(128, 128); g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#3c4651'; g.font = 'bold 27px Arial';
      for (let i = 0; i < 12; i++) { let a = i * PI / 6; g.fillText(i || 12, Math.sin(a) * 88, -Math.cos(a) * 88); }
      for (let [a, r, t, c] of [[-1.03, 57, 9, '#252e33'], [.49, 84, 6, '#354047'], [2.37, 96, 2.8, '#b72416']]) {
        g.save(); g.rotate(a); g.fillStyle = c; g.fillRect(-t / 2, -r, t, r + 15); g.restore();
      }
    }))
  });
}
function ymPostMat(room) {
  return mat(0xffffff, {
    map: tex(canvas(400, 510, (g, w, h) => {
      g.fillStyle = '#ece4d0'; g.fillRect(0, 0, w, h); g.fillStyle = '#b33029'; g.fillRect(0, 0, w, 81);
      g.textAlign = 'center'; g.fillStyle = '#ffefb3'; g.font = 'bold 42px Microsoft YaHei, PingFang SC'; g.fillText(room.name, 200, 57);
      g.fillStyle = '#405350'; g.font = 'bold 37px KaiTi, STKaiti'; g.fillText('课　程　表', 200, 132); g.strokeStyle = '#a9b0a1';
      for (let k = 0; k <= 7; k++) { g.beginPath(); g.moveTo(25 + 50 * k, 158); g.lineTo(25 + 50 * k, 478); g.stroke(); }
      for (let k = 0; k <= 10; k++) { g.beginPath(); g.moveTo(25, 158 + 32 * k); g.lineTo(375, 158 + 32 * k); g.stroke(); }
      g.font = '18px Microsoft YaHei, PingFang SC';
      for (let i = 0; i < 7; i++) for (let j = 0; j < 10; j++) g.fillText('语数外物化生体'[(i * 2 + j * 3) % 7], 50 + 50 * i, 181 + 32 * j);
    }))
  });
}
function ymPane() {
  return ClassRooms.paneMat || (ClassRooms.paneMat = mat(0x9ac8d6, { transparent: true, opacity: .14, depthWrite: false, side: T.DoubleSide }));
}

/* ---------- 前墙：推拉黑板（long time no see）、标语、钟表、课程表、角落细节 ---------- */
function ymBoard(room) {
  const boardMap = ClassRooms.boardMat || (ClassRooms.boardMat = mat(0xffffff, { map: ClassRooms.boardTex }));
  box(0, 1.677, .174, 7.23, 2.004, .145, 0x2c3336);
  face(0, 1.665, .26, 7.055, 1.846, boardMap);
  for (let x of [-3.575, -1.77, 1.77, 3.575]) {
    box(x, 1.675, .277, x ? .059 : .086, 1.976, .078, 0x777c75);
    box(x + .008, 1.674, .318, .016, 1.971, .013, 0xd2c8a7);
  }
  for (let h of [.695, 2.646]) box(0, h, .264, 7.232, .075, .11, 0xc5c0ae);
  box(0, .65, .316, 7.29, .065, .213, 0x747b78);
  // 粉笔槽里的小东西与板擦——跟着推拉扇移动
  for (let i = 0; i < 13; i++) box(1.87 + .072 * i, .704, .367, .065, .034, .036, [0xf9f4e6, 0xffc1bf, 0xffe6a8][i % 3]);
  box(-2.22, .733, .326, .316, .072, .135, 0x8b6251);
  // 标语、国旗和方形挂钟
  const motto = ymMottoMat();
  box(0, 3.025, .156, 7.323, .678, .074, 0xd9aa60); face(0, 3.025, .205, 7.287, .654, motto);
  const clock = ymClockMat();
  box(.267, 2.917, .268, .419, .419, .092, 0x37434b); face(.267, 2.917, .317, .406, .406, clock);
  for (let s of [-1, 1]) {
    box(4.902 * s, 2.737, .239, .373, .449, .23, 0x454750);
    box(4.902 * s, 2.737, .364, .317, .383, .038, 0x30343c);
    for (let i = 0; i < 3; i++) {
      let x = s * (3.911 + i * .394);
      box(x, 1.993, .131, .347, .594, .04, 0xf5f2e4);
      box(x, 2.202, .157, .301, .056, .009, i % 2 ? 0x45728a : 0xbe5144);
      for (let j = 0; j < 6; j++) box(x, 2.123 - j * .064, .154, .252, .009, .009, 0xa2a397);
    }
  }
  face(-4.389, 1.84, .202, .878, 1.12, ymPostMat(room));
  // 三角板、挂板、洗手池、凳子与红旗
  for (let [a, b] of [[[3.845, 2.345], [4.41, 2.345]], [[3.845, 2.345], [3.845, 2.806]], [[4.41, 2.345], [3.845, 2.806]]]) bar([...a, .205], [...b, .205], .046, 0xd6a75f, 'box');
  box(4.28, 1.595, .195, .979, .744, .044, 0x363841);
  for (let i = 0; i < 8; i++) box(3.991 + (i % 4) * .189, 1.435 + Math.floor(i / 4) * .279, .224, .124, .174, .015, i % 3 ? 0xffeed8 : 0xb4dfdd, 0, 0, .21 * Math.cos(i));
  box(4.881, .405, .51, .788, .806, .658, 0xb9cccb);
  cyl(4.881, .898, .51, .556, .197, 0xb995c3);
  shape('ring', 4.881, 1, .51, .604, .604, .604, 0xdcc1e2, PI / 2);
  box(3.976, .478, .581, .459, .065, .397, 0x824336);
  for (let s of [-1, 1]) for (let k of [-1, 1]) box(3.976 + s * .161, .233, .581 + k * .151, .05, .478, .052, 0x694133);
  ymSolid(4.478, .508, 1.63, .826, room.floor, 1.12, false);
  bar([-4.851, .017, .3], [-4.683, 2.523, .327], .039, 0xb2996b);
  box(-4.625, 1.56, .408, .321, 1.716, .052, 0xca342e, 0, .228, -.072);
  box(-4.475, 1.558, .397, .05, 1.73, .049, 0xf1bd42, 0, .228, -.072);
}

/* ---------- 课桌椅、桌面书本与文具（旧版同款） ---------- */
function ymDesks(room, plan) {
  const metal = 0x7e8d90, bookColors = [0x457d9c, 0x76b2ba, 0xcb5c54, 0x4a8079, 0xf0c674, 0x8ba3cf, 0xc987a3, 0xe2b082, 0x4c716e];
  const fl = room.floor;
  for (let row = 0; row < plan.rows; row++) for (let pair of [-2, -1, 1, 2]) {
    let v = plan.r0 + row * 1.134, c = Math.sign(pair) * (Math.abs(pair) === 1 ? 1.53 : 3.961);
    ymSolid(c, v + .259, 1.694, 1.033, fl, 1.376, false);
    blob(c, v + .193, 2.732, 1.644, .016);
    for (let s of [-1, 1]) {
      let u = c + s * .427, table = choose([0xe6c996, 0xe1c595, 0xdcb989, 0xe5d3b0]);
      const n = (row * 4 + [-2, -1, 1, 2].indexOf(pair)) * 2 + (s > 0 ? 1 : 0);
      box(u, .751, v, .843, .071, .543, table);
      box(u, .706, v, .836, .038, .548, 0x969d94);
      box(u, .612, v - .046, .724, .168, .361, 0x9caba7);
      box(u, .627, v + .146, .673, .105, .027, 0x434e51);
      for (let a of [-1, 1]) {
        let x = u + a * .306;
        box(x, .351, v, .048, .667, .069, metal);
        box(x, .043, v, .065, .067, .477, metal);
        box(u + a * .202, .234, v + .471, .044, .456, .062, 0x6c7476);
        box(u + a * .202, .051, v + .47, .052, .053, .35, 0x717d7d);
        box(u + a * .192, .694, v + .68, .039, .511, .046, 0x6c7479, -.09);
      }
      box(u, .447, v + .476, .483, .052, .403, 0xb99c78);
      box(u, .808, v + .692, .493, .238, .053, 0xc8b089, -.076);
      // 摊开的练习本、两侧书堆与个人文具
      let stackHeight = R(.074, .231), l = s > 0 ? 1 : -1, edge = u + .218 * l;
      for (let i = 0; i < 4; i++) {
        let dh = stackHeight / 4, y = .788 + (i + .5) * dh, x = edge + R(-.027, .027), z = v - .067 + R(-.018, .019), a = R(-.16, .16);
        box(x, y, z, .298, dh * .832, .346, 0xf1ecd8, 0, a);
        box(x, y + dh * .411, z, .311, dh * .201, .352, choose(bookColors), 0, a);
      }
      let xx = u - .148 * l;
      box(xx, .799, v + .042, .377, .029, .299, choose(bookColors), 0, .042 * l);
      for (let k of [-1, 1]) {
        box(xx + k * .089, .822, v + .04, .178, .014, .284, 0xf7f0d8, 0, 0, .060 * k);
        for (let a = 0; a < 4; a++) box(xx + k * .089, .832, v - .05 + a * .047, .12, .003, .005, 0xaab5b6);
      }
      box(xx - .076, .854, v + .018, .016, .018, .201, n % 3 ? 0x3c657a : 0xb84d3e, 0, .381);
      if (n % 3 === 0 || n % 7 === 1) {
        let x = u + l * .363, z = v - .154, bottle = choose([0x4c7185, 0x8ca5ac, 0xe3b65b, 0xa1b0a9, 0xe78a84, 0xe9e0ca]), h = R(.186, .294);
        cyl(x, .787 + h * .5, z, .09, h, bottle); cyl(x, .788 + h, z, .092, .041, 0x34464a); cyl(x, .773 + h, z, .094, .018, 0xe4dabc);
      }
      if (n % 6 === 0) box(u - .051, .827, v - .194, .234, .075, .097, 0x326e7a, 0, .087);
      if (n % 4 === 2) {
        let x = u + s * .281, z = v + .526;
        box(x, .504, z, .251, .436, .272, 0x354457);
        box(x, .443, z + .138, .224, .163, .061, 0x485c6b);
        box(x, .563, z + .152, .109, .043, .023, 0xf0bc74);
      }
    }
  }
}

/* ---------- 讲台：红木讲桌 + 书本 / 笔筒 / 花瓶 ---------- */
function b11Lectern(room) {
  const wood = 0x8f5139, dark = 0x6c3a2a, rim = 0xb37656;
  box(0, 1.02, 1.62, 2.5, .085, .86, wood);
  box(0, .585, 1.62, 2.32, .79, .74, dark);
  box(0, 1.072, 1.62, 2.58, .045, .94, rim);
  for (let s of [-1, 1]) box(s * 1.05, .512, 1.62, .26, .93, .76, dark);
  box(0, .14, 1.62, 2.1, .16, .1, 0x5a3224);
  ymSolid(0, 1.62, 2.62, .96, room.floor, 1.12, false);
  blob(0, 1.65, 3.9, 1.7, .018);
  for (let i = 0; i < 4; i++) box(-.62 + i * .03, 1.118 + i * .055, 1.56, .44, .05, .32, [0x457d9c, 0xcb5c54, 0x76b2ba, 0xf0c674][i], 0, .1 * i);
  box(-.42, 1.05, 1.9, .36, .035, .25, 0xf3eedc, 0, -.12);
  cyl(.72, 1.22, 1.76, .2, .3, 0x4d7c8f); cyl(.72, 1.39, 1.76, .175, .05, 0xe9dfc8);
  for (let i = 0; i < 4; i++) { let a = i * 1.6; bar([.72, 1.38, 1.76], [.72 + Math.cos(a) * .11, 1.72, 1.76 + Math.sin(a) * .08], .016, [0xc54b3f, 0x3f6f94, 0xe3a53a, 0x4f8a66][i]); }
  cyl(.28, 1.2, 1.8, .24, .31, 0xf4f0e4); cyl(.28, 1.36, 1.8, .22, .045, 0xfaf8f0, 'round');
  for (let i = 0; i < 5; i++) { let a = i * 2.3; ball(.28 + Math.cos(a) * .08, 1.52 + .05 * (i % 2), 1.8 + Math.sin(a) * .08, .14, .13, .14, [0xe2473c, 0xf7c04b, 0xf08a9b, 0xf4e7c6, 0xe6704a][i]); }
}

/* ---------- 后墙：大幅毕业合影 + 竖幅 + 射灯 + 矮柜绿植（旧版 B11 后墙同款） ---------- */
function b11BackWall(room, L, W, U, wall) {
  const cy = 1.92, iw = 5.25, ih = 3.0, pmat = .065, fr = .095;
  const ow = iw + 2 * (pmat + fr), oh = ih + 2 * (pmat + fr), faceZ = L - .245;
  // 相框、金色内衬、米白卡纸
  box(0, cy, L - .115, ow, oh, .13, 0x2f2019);
  box(0, cy, L - .185, ow - .07, oh - .07, .035, 0xc89a52);
  box(0, cy, L - .205, iw + 2 * pmat + .012, ih + 2 * pmat + .012, .032, 0xf6efdd);
  // 照片贴图：先用占位画布，靠近后再加载真实合影替换
  const ph = canvas(945, 540, (g, w, h) => {
    let gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#8f2b25'); gr.addColorStop(1, '#b84a3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffe9b0'; g.textAlign = 'center'; g.font = 'bold 62px KaiTi, STKaiti, serif'; g.fillText('商城高中 ' + room.name, w / 2, h * .43);
    g.font = 'bold 44px KaiTi, STKaiti, serif'; g.fillText('毕业师生合影 · 正在展开…', w / 2, h * .62);
  });
  const pm = new T.CanvasTexture(ph); pm.colorSpace = T.SRGBColorSpace; pm.anisotropy = 4; pm.minFilter = T.LinearMipmapLinearFilter;
  room.photoMap = pm;
  const photoMat = mat(0xffffff, { map: pm }); room.photoMat = photoMat;
  face(0, cy, faceZ, iw, ih, photoMat, PI);
  // 相框下沿铜牌
  ymSign(room.name + ' · 毕业师生合影', 0, cy - oh / 2 + .075, L - .205, 3.35, .118, '#ffe9b2', null, PI, 'Microsoft YaHei, PingFang SC, sans-serif');
  // 两侧竖幅
  for (let s of [-1, 1]) {
    box(s * 4.38, 2.06, L - .115, .72, 2.42, .10, 0xa62a24);
    box(s * 4.38, 3.30, L - .178, .84, .10, .07, 0xc9984d);
    box(s * 4.38, .82, L - .178, .84, .10, .07, 0xc9984d);
  }
  ymSign('青春不散场', -4.38, 2.06, L - .185, .52, 2.18, '#ffe39a', null, PI, 'KaiTi, STKaiti, serif', true);
  ymSign('归来仍少年', 4.38, 2.06, L - .185, .52, 2.18, '#ffe39a', null, PI, 'KaiTi, STKaiti, serif', true);
  // 顶部小射灯
  for (let x of [-2.2, -.75, .75, 2.2]) {
    box(x, cy + oh / 2 + .105, L - .3, .42, .075, .2, 0x8c8f8a);
    box(x, cy + oh / 2 + .058, L - .33, .34, .04, .15, lampMat);
  }
  // 两侧矮柜与绿植
  for (let s of [-1, 1]) {
    const x = s * 4.38;
    box(x, .315, L - .42, 1.15, .63, .52, 0x8a6a48);
    box(x, .648, L - .42, 1.2, .07, .56, 0xb08a5d);
    for (let k = 0; k < 2; k++) {
      const fx = x + s * (.2 + .32 * k);
      cyl(fx, .86, L - .42, .27, .34, 0xb8724c);
      cyl(fx, 1.035, L - .42, .3, .05, 0xcf8e5e);
      for (let i = 0; i < 4; i++) {
        const a = i * 1.9 + .4 * s;
        shape('leaf', fx + Math.sin(a) * .11, 1.05 + .075 * i, L - .42 + Math.cos(a) * .06, .21, .28, .19, [0x3d7a4f, 0x4d8b52, 0x609a5e][i % 3], .15, a, .2);
      }
    }
  }
}

/* ---------- 教室专用材质：旧版烘焙式室内光（墙面遮蔽 + 窗边柔光 + 地面反光 + 讲台暖光） ---------- */
function ymRoomMaterial(base, room) {
  const m = base.clone();
  m.onBeforeCompile = s => {
    s.uniforms.ymDim = room.dim; s.uniforms.ymGlow = room.glow; s.uniforms.ymDay = room.dapple;
    s.uniforms.ymToRoom = { value: room.roomInverse };
    s.uniforms.ymLen = { value: room.len };
    s.vertexShader = 'varying vec3 ymWorld;\n' + s.vertexShader.replace('#include <project_vertex>', [
      '#include <project_vertex>',
      'vec4 ymP=vec4(transformed,1.);',
      '#ifdef USE_INSTANCING', 'ymP=instanceMatrix*ymP;', '#endif',
      'ymWorld=(modelMatrix*ymP).xyz;'].join('\n'));
    s.fragmentShader = 'varying vec3 ymWorld;\nuniform mat4 ymToRoom;\nuniform float ymDim,ymGlow,ymDay,ymLen;\n' + s.fragmentShader.replace('#include <opaque_fragment>', [
      'vec3 p=(ymToRoom*vec4(ymWorld,1.)).xyz;',
      'float a=clamp(min(min(p.z,ymLen-p.z),5.55-abs(p.x)),0.,1.);',
      'float wallAO=1.-.165*exp(-max(.0,p.y)*4.)-.126*exp(-a*4.2);',
      'float upward=clamp((vec4(normal,0.)*viewMatrix).y,-1.,1.);',
      'float windowGlow=smoothstep(2.4,5.62,abs(p.x))*ymDay;',
      'vec3 lit=outgoingLight*.33+diffuseColor.rgb*(vec3(.523,.543,.56)+upward*.147+windowGlow*vec3(.092,.097,.106));',
      'float stripe=1.-smoothstep(.28,.46,abs(fract((p.z-.54*p.x)/2.91)-.5));',
      'lit+=diffuseColor.rgb*vec3(.156,.123,.078)*stripe*ymDay*smoothstep(-1.,4.5,p.x)*max(.0,upward);',
      'vec3 delta=vec3(.0,1.431,1.675)-p;',
      'float d2=max(.012,dot(delta,delta));',
      'vec3 wn=normalize(mat3(ymToRoom)*(vec4(normal,0.)*viewMatrix).xyz);',
      'float lightSide=max(.0,dot(wn,normalize(delta)));',
      'vec3 wax=vec3(1.,.474,.163)*ymGlow*(.37+lightSide*1.43)/(.49+d2*1.62);',
      'vec3 dusk=diffuseColor.rgb*(vec3(.056,.069,.109)+vec3(.119,.161,.225)*windowGlow+wax)+outgoingLight*.027;',
      'outgoingLight=mix(lit,dusk,ymDim)*wallAO;',
      '#include <opaque_fragment>'].join('\n'));
  };
  m.customProgramCacheKey = () => 'ym-classroom-lit-v3';
  return m;
}

/* ---------- 单间教室建造：旧版 buildClassroom 的室内全套，按槽位长度 L 参数化 ---------- */
ClassRooms.buildRoom = function (ymRef, cls, floor, u0, u1) {
  const L = u1 - u0, uc = (u0 + u1) / 2;
  const y = ymRef.base + ymRef.rise * floor;
  const plan = ymRoomPlan(L);
  const room = {
    id: cls.id, name: cls.name, photo: cls.photo, folder: cls.folder,
    floor, u0, u1, uc, rw: L, len: L, wide: plan.wide, y, plan,
    group: new T.Group(), visible: false,
    photoMap: null, photoMat: null, photoLoaded: false, photoLoading: false,
    dim: { value: 0 }, glow: { value: .265 }, dapple: { value: 1 },
    center: ymWorld(uc, YM_MID)
  };
  this.rooms.push(room);
  this.byIdMap.set(cls.id, room);
  room.group.name = 'classroom:' + room.name;
  scene.add(room.group);

  const begin = staticGroup.children.length;
  ymPlace(u0, y, ymRef.mid, PI / 2, () => {
    room.roomInverse = placementMatrix.clone().invert();
    const W = YM_W, U = W / 2, wall = 0xf8f7ed, lower = 0xded6bf, fl = floor;
    // 浅色水磨石地面与两段式墙面
    const groundMat = mat(0xffffff, { map: repeatMap(grain('#d6d0c3', 8, 7, 1), W / 4.85, L / 4.85) });
    flat(0, .006, L * .5, W, L, groundMat);
    box(0, 3.562, L * .5, W, .093, L, 0xf6f6ef);
    // 前墙（黑板）与后墙（毕业合影）
    for (let v of [0, L]) {
      let s = v ? -1 : 1;
      box(0, 1.811, v, W, 3.62, .192, wall);
      box(0, .526, v + s * .085, W, 1.051, .096, lower);
      box(0, .063, v + s * .135, W, .126, .045, 0x979489);
      box(0, 1.061, v + s * .145, W, .051, .043, 0xe7e1d0);
      ymSolid(0, v, W, .221, fl, 3.7);
    }
    // 两侧长墙：走廊侧是门 + 走廊窗，另一侧是外墙窗，玻璃后能直接看到窗外
    for (let s of [-1, 1]) {
      const u = U * s;
      const openings = s < 0 ? plan.doors : [];
      ymSplit(0, L, openings, (v, w) => {
        box(u, .465, v, .185, .931, w, lower);
        box(u - s * .063, .075, v, .127, .15, w, 0x8d9188);
        box(u - s * .061, .934, v, .176, .064, w, 0xd1cfc2);
        ymSolid(u, v, .189, w, fl, 3.6);
      });
      box(u, 3.237, L / 2, .188, .76, L, wall);
      const windows = s < 0 ? plan.corrWin : plan.outerWin;
      ymSplit(0, L, [...windows, ...openings].sort((a, b) => a[0] - b[0]), (v, w) => box(u, 1.891, v, .186, 1.965, w, wall));
      for (let [i, [a, b]] of windows.entries()) {
        let m = (a + b) / 2, w = b - a, al = 0x879999;
        for (let d of [a, m, b]) box(u, 1.878, d, .119, 1.922, .058, al);
        for (let h of [.957, 2.374, 2.846]) box(u, h, m, .117, .067, w, al);
        box(u, 1.904, m, .021, 1.871, w - .036, ymPane());
        box(u - s * .057, .957, m, .321, .081, w + .125, 0xe1ded1);
        box(u - s * .146, 2.97, m, .129, .125, w + .22, 0x77878c);
        let amount = s === 1 ? [.78, .24, .97, .39][i % 4] : [.335, .182, .682][i % 3];
        box(u - s * .158, 2.883 - amount / 2, m, .043, amount, w + .077, 0x8799ad);
        box(u - s * .161, 2.881 - amount, m, .063, .052, w + .098, 0x606e80);
        for (let q of [-1, 1]) box(u - s * .189, 2.77 - amount * .5, m + q * (w / 2 + .037), .019, .28 + amount, .02, 0xece5d5);
        if (s > 0) {
          for (let k = -2; k <= 2; k++) box(u + s * .132, 1.898, m + k * w / 5.04, .027, 1.855, .023, 0x6f8588);
          box(u + s * .129, 1.634, m, .021, .031, w, 0x788789);
        }
      }
      if (s < 0) for (let [i, [a, b]] of openings.entries()) {
        let v = (a + b) / 2;
        for (let z of [a, b]) box(u, 1.406, z, .279, 2.812, .106, 0xe8e0c8);
        box(u, 2.826, v, .26, .104, b - a + .11, 0xe2d9c5);
        box(u, 2.478, v, .158, .082, b - a + .09, 0xe4dacc);
        box(u, 2.65, v, .063, .32, b - a - .06, 0x8099a4);
        box(u, 2.66, v, .079, .339, .047, 0xf6efd4);
        // 门扇折叠后贴在内墙，门下留出通行口
        const hinge = i ? b + .167 : a - .167;
        box(u + .463, 1.224, hinge, .884, 2.437, .076, 0xe5ddc5);
        box(u + .463, 1.945, hinge, .674, .593, .094, 0x81919c);
        box(u + .463, 1.945, hinge, .035, .592, .11, 0xe7e3d7);
        for (let h of [.308, .883, 1.395]) box(u + .465, h, hinge, .687, .323, .087, 0xcecab7);
        ball(u + .809, 1.109, hinge, .109, .115, .147, 0xaf8852);
        ymSolid(u + .46, hinge, .936, .105, fl, 2.44);
        // 班牌：门头横匾 + 门侧竖牌（窄教室只留门头匾）
        box(u - .125, 3.122, v, .091, .404, 1.978, 0x316966);
        ymSign(room.name, u - .179, 3.122, v, 1.695, .342, '#fffdf0', null, -PI / 2);
        if (plan.wide || i > 0) {
          const signZ = i ? v - 1.08 : v + 1.085;
          box(u - .142, 2.288, signZ, .111, .385, 1.246, 0x255469);
          ymSign(room.name, u - .201, 2.291, signZ, 1.142, .314, '#fff8dc', null, -PI / 2);
        }
      }
    }
    ymBoard(room);
    ymDesks(room, plan);
    b11Lectern(room);
    // 梁上红色标语（旧版两根梁的位置）
    for (let i = 0; i < 2; i++) {
      const v = plan.pillars[i];
      box(0, 3.326, v, W - .135, .365, .333, 0xf1f0e9);
      for (let s of [-1, 1]) {
        box(s * 5.338, 1.794, v, .337, 3.562, .389, 0xeeeede);
        ymSolid(s * 5.34, v, .327, .391, fl);
      }
      ymSign(i ? '心有多大　舞台就有多大' : '三年磨一剑　今朝试锋芒', 0, 3.322, v - .179, 9.791, .353, '#ffe194', '#b62426', PI);
      ymSign(i ? '把握今天　成就明天' : '自信自强　无悔青春', 0, 3.326, v + .18, 9.791, .35, '#ffe5ac', '#bf302a', 0);
    }
    // 日光灯管（三列，沿教室长度均分）
    room.tubes = new T.MeshBasicMaterial({ color: 0xfffef0 });
    for (let u of [-3.6, 0, 3.6]) for (let v of plan.lightV) {
      box(u, 3.472, v, 1.763, .081, .279, 0xadc0c9);
      for (let s of [-1, 1]) box(u, 3.414, v + s * .069, 1.639, .041, .068, room.tubes);
    }
    b11BackWall(room, L, W, U, wall);
  });

  const lists = [...batches.values()].map(b => ({ b, n: b.a.length / 16 }));
  if (!lists.length) return;
  suppressLotCapture = true; flush(); suppressLotCapture = false;
  const finished = staticGroup.children.slice(begin);
  const patched = new Map();
  for (const m of finished) {
    m.castShadow = false; m.receiveShadow = false;
    const base = m.material;
    if (base && base.isMeshStandardMaterial) {
      if (!patched.has(base)) patched.set(base, ymRoomMaterial(base, room));
      m.material = patched.get(base);
    }
    room.group.add(m);
  }
  // 前后门坐标：门开在走廊墙（V=YM_F）靠黑板一端
  const doorZ = plan.doors[0][0] + .87;
  room.doorU = doorZ - L / 2;
  const [dx, dz] = ymWorld(u0 + doorZ, YM_F);
  room.doorWorld = [dx, y, dz];
  const [sx, sz] = ymWorld(u0 + L * .55, YM_MID);
  room.spawnWorld = [sx, sz];
};

ClassRooms.build = function (ymRef) {
  if (this.built) return;
  this.built = true;
  const list = Array.isArray(window.CAMPUS_CLASSES) ? window.CAMPUS_CLASSES : [];
  if (!list.length) return;
  this.boardTex = ymBoardTexture();
  let n = 0;
  for (let floor = 1; floor < YM_FLOORS && n < list.length; floor++) {
    for (const slot of (YM_FLOOR_SLOTS[floor] || [])) {
      if (n >= list.length) break;
      const [u0, u1] = YM_SLOTS[slot];
      this.buildRoom(ymRef, list[n], floor, u0, u1);
      n++;
    }
  }
  flush();
};

ClassRooms.loadPhoto = function (room) {
  if (room.photoLoaded || room.photoLoading || !room.photoMap) return;
  room.photoLoading = true;
  const img = new Image();
  img.onload = () => {
    const pm = room.photoMap, cv = pm.image;
    try {
      if (cv && cv.getContext && cv.getContext('2d')) {          // 直接画进占位画布：贴图类型始终是 CanvasTexture
        const g = cv.getContext('2d');
        g.clearRect(0, 0, cv.width, cv.height);
        g.drawImage(img, 0, 0, cv.width, cv.height);
      } else pm.image = img;
      pm.needsUpdate = true; room.photoLoaded = true;
    } catch (e) { pm.image = img; pm.needsUpdate = true; room.photoLoaded = true; }
    room.photoLoading = false;
  };
  img.onerror = () => {
    room.photoLoading = false;
    room.photoTries = (room.photoTries || 0) + 1;
    if (room.photoTries <= 3) setTimeout(() => { if (!room.photoLoaded) ClassRooms.loadPhoto(room); }, 500 * room.photoTries);
  };
  img.src = room.photo;
};

ClassRooms.byId = function (id) { return this.byIdMap.get(id) || null; };
ClassRooms.at = function (x = player.x, z = player.z) {
  if (ym.deck < 1) return null;
  const [u, v] = ymLocal(x, z);
  if (v < YM_B + .05 || v > YM_F - .03) return null;
  for (const r of this.rooms) if (r.floor === ym.deck && u > r.u0 + .08 && u < r.u1 - .08) return r;
  return null;
};
ClassRooms.enter = function (id) {
  const room = this.byId(id);
  if (!room) return false;
  if (typeof modal !== 'undefined' && modal) showModal();
  if (typeof endTour === 'function') endTour();
  if (typeof airborne !== 'undefined' && airborne) switchAir(false);
  if (typeof driving !== 'undefined' && driving) unseat();
  ym.deck = room.floor; ym.path = null; ym.first = true;
  ym.lastCls = room; ym.target = room;
  const [x, z] = room.spawnWorld;
  arrive(room.name, x, z, ymHeading(-PI / 2), .045);
  mode = 2; ym.first = true;
  this.loadPhoto(room);
  if (typeof UI !== 'undefined' && UI.syncClassPhoto) UI.syncClassPhoto(room);
  return true;
};
ClassRooms.setFloor = function (f) {
  f = clamp(f | 0, 0, YM_FLOORS - 1);
  const [u, v] = ymLocal(player.x, player.z);
  if (f === 0) {
    const [x, z] = ymWorld(u < 0 ? -21 : 21, 7.15);
    ym.deck = 0; ym.path = null; ym.first = false;
    player.set(x, ym.base, z); hero.root.position.copy(player);
    if (mode === 2) mode = 0;
    toast('1F');
  } else {
    ym.deck = f; ym.path = null; ym.first = false;
    const [x, z] = ymWorld(clamp(u, -35, 35), 7.2);
    player.set(x, ym.base + ym.rise * f, z); hero.root.position.copy(player);
    if (mode === 2) mode = 0;
    toast((f + 1) + 'F');
  }
  cameraUpdate(); updateUi();
};
ClassRooms.nearLift = function () {
  if (ym.deck < 1) return false;
  const [u, v] = ymLocal(player.x, player.z);
  if (v < 5.85 || v > 9.1) return false;
  return Math.abs(Math.abs(u) - 21) < 3.1;
};
ClassRooms.tick = function () {
  const [u, v] = ymLocal(player.x, player.z);
  const gone = !!(ym.siteLot && ym.siteLot.gone);
  const dap = [1, .61, .14][period];
  for (const r of this.rooms) {
    const du = u - r.uc, dv = v - YM_MID, d2 = du * du + dv * dv;
    // 同层 26m 内显示；航拍时整栋可见；楼体被炸毁（复原前）时隐藏
    const near = !gone && (airborne ? d2 < 160 * 160 : (r.floor === ym.deck && d2 < 26 * 26));
    if (near !== r.visible) { r.visible = near; r.group.visible = near; }
    if (near) r.dapple.value = dap;
    // 同层教室的毕业照提前在后台加载，走进任何一间都能立刻看到合照
    if (!gone && r.floor === ym.deck && du * du < 3600 && !r.photoLoaded && !r.photoLoading) this.loadPhoto(r);
  }
};

/* ---------- 与旧引擎一致的楼梯 / 楼层 / 碰撞逻辑（deck 0=1F … 5=6F） ---------- */
function ymCore(u, v) {
  if (v < .055 || v > 5.85) return 0;
  const c = u < 0 ? -21 : 21;
  return Math.abs(u - c) < 2.865 ? c : 0;
}
function ymInside(x, z) {
  const [u, v] = ymLocal(x, z);
  return Math.abs(u) < ym.site.w / 2 + .135 && v > -5.31 && v < 9.78;
}
function classAt(x = player.x, z = player.z) { return ClassRooms.at(x, z); }
function ymInClass(x = player.x, z = player.z) { return !!classAt(x, z); }
function a13InClass() { return false; }
function ymFloor(x, z) {
  const [u, v] = ymLocal(x, z);
  if (Math.abs(u) > ym.site.w / 2 + .18 || v < -5.37 || v > 10.345) return null;
  const c = ymCore(u, v);
  if (c) {
    // 右跑（u>c）自本层上行到半平台，左跑（u<c）自半平台下行回本层；v<=2.05 为半平台
    const side = u < c ? -1 : 1;
    return ym.base + ym.rise * ym.deck + side * 1.9 * clamp((5.85 - v) / 3.8, 0, 1);
  }
  if (ym.deck && v <= 9.6) return ym.base + ym.rise * ym.deck;
  if (v > 9.23) return ym.base * clamp((10.257 - v) / 1.027, 0, 1);
  return ym.base;
}
function ymBlocked(x, z, r, car) {
  const [u, v] = ymLocal(x, z);
  if (Math.abs(u) > 46 || v < -8.8 || v > 11.82) return false;
  if (car) return !(ym.siteLot && ym.siteLot.gone) && Math.abs(u) < ym.site.w / 2 + .24 + r && v < 9.64 + r && v > -5.62 - r;
  const c = u < 0 ? -21 : 21;
  if (ym.deck && (v > ym.rail - .076 - r || Math.abs(u) > ym.site.w / 2 - 3.22 - r || v < -5.23 + r)) return true;
  // 楼梯：每层右跑上行（本层→半平台）、左跑下行（本层→下一层半平台）；两跑之间不能横穿
  if (Math.abs(u - c) < 2.86 && v > 2.048 && v < 5.851) {
    const left = u < c;
    if (Math.abs(u - c) < .32) return true;
    if (left && ym.deck < 1) return true;
    if (!left && ym.deck > 4) return true;
  }
  return false;
}
function ymArea(x, z) {
  const cls = classAt(x, z);
  if (cls) return cls.name;
  return ymAreaBase(x, z);
}
function ymAreaBase(x, z) {
  const [u, v] = ymLocal(x, z);
  if (ym.deck > 0) {
    if (Math.abs(Math.abs(u) - 21) < 2.9) return '圆梦楼楼梯';
    return (ym.deck + 1) + 'F 走廊';
  }
  if (ymCore(u, v)) return '圆梦楼楼梯';
  if (Math.abs(u + 19.77) < 3.55 && v < 20.3 && v > 5.84) return '圆梦楼楼梯';
  if (Math.abs(u) < ym.site.w / 2 + .2 && v > -8.87 && v <= 13.5) return ym.site.name;
  return '';
}
function ymReset(name) {
  const room = (name && ClassRooms.byIdMap.size) ? [...ClassRooms.byIdMap.values()].find(r => r.name === name) : null;
  ym.deck = room ? room.floor : 0;
  ym.first = !!room; ym.wasInside = false; ym.path = null; ym.routeIndex = 0; ym.stall = 0;
  ym.near = false; ym.target = room || ym; ym.lastAction = ''; ym.lastCls = room || null;
}
function ymFollow(oldX, oldZ) {
  const [u, v] = ymLocal(player.x, player.z);
  if (Math.abs(u) > 46 || v < -7.42 || v > 12) {
    if (ym.wasInside && ym.first) { mode = 0; pitch = .104; ym.first = false; }
    ym.wasInside = false; ym.deck = 0; ym.lastCls = null; return;
  }
  const c = ymCore(u, v), prev = ym.deck;
  // 在楼梯半平台跨过两跑之间的中线换层：向右（u>c）下一层，向左（u<c）上一层
  if (c) {
    const ou = ymLocal(oldX, oldZ)[0], left = u < c;
    if (left !== (ou < c)) ym.deck = clamp(ym.deck + (left ? 1 : -1), 0, 5);
  }
  const cls = classAt(), inRoom = !!cls;
  const confined = c !== 0 || ym.deck > 0 || (Math.abs(Math.abs(u) - 21) < 2.74 && v < 8.56 && v > 5.61);
  if (confined && !ym.wasInside && mode === 0) { mode = 2; ym.first = true; pitch = c ? -.12 : .024; }
  if (!confined && ym.wasInside && ym.first && v > 8.22) { mode = 0; pitch = .11; ym.first = false; }
  if (!confined && ym.wasInside && ym.first && v <= 8.22) ym.wasInside = true;
  else ym.wasInside = confined;
  if (prev !== ym.deck && !ym.path && c && v < 2.14 && ym.deck) toast((ym.deck + 1) + 'F');
  if (!ym.path && inRoom && cls !== ym.lastCls) {
    toast(cls.name);
    ym.lastCls = cls;
    if (window.Classes && Classes.setCurrentSilent) Classes.setCurrentSilent(cls.id);
    if (window.UI && UI.syncClassPhoto) UI.syncClassPhoto(cls);
  }
  if (!inRoom && ym.lastCls) ym.lastCls = null;
}
function ymCameraRange(range, sp, h, dir) {
  const x = player.x, z = player.z, base = ymFloor(x, z) || 0;
  let max = ymInClass() ? 2.65 : 2.95;
  if (ymCore(...ymLocal(x, z))) max = 1.48;
  let length = Math.min(range, max);
  if (sp > 0) length = Math.min(length, Math.max(.12, (base + 3.17 - h) / sp));
  for (let a = .23; a < length; a += .105) {
    const cx = x - dir.x * a, cz = z - dir.z * a, cy = h + sp * a;
    const floor = ymFloor(cx, cz);
    if (floor !== null && ymInside(cx, cz) && (cy < floor + .32 || cy > floor + 3.33) && Math.abs(floor - base) < 2.33) return Math.max(.13, a - .108);
    if (ymInClass() && hit(cx, cz, .213) && cy < base + 1.615) return Math.max(.14, a - .141);
  }
  return length;
}
function ymCancel() { if (!ym.path) return; ym.path = null; ym.stall = 0; }
function ymWalkLine(x, z, a, b) {
  const n = Math.ceil(Math.hypot(a - x, b - z) / .16);
  for (let i = 1; i <= n; i++) if (hit(...ymWorld(mix(x, a, i / n), mix(z, b, i / n)), .309)) return false;
  return true;
}
function ymRoute(target) {
  const [u, v] = ymLocal(player.x, player.z);
  if (target && target !== ym && ClassRooms.byIdMap.size) {
    if (target.floor !== ym.deck) {
      ClassRooms.setFloor(target.floor);
      toast((target.floor + 1) + 'F · ' + target.name);
    }
    const doorU = target.uc + (target.doorU || 0), destV = YM_F + 1.4, inV = YM_F - 1.1;
    let path = [];
    if (v < YM_F) path.push([u, YM_F + 1.35]);
    path.push([doorU, destV], [doorU, inV]);
    if (ymWalkLine(u, v, ...path[0])) { ym.path = path; ym.routeIndex = 0; ym.stall = 0; ym.target = target; return true; }
    return false;
  }
  ClassRooms.setFloor(0);
  return true;
}
function ymGuide(dt) {
  const [u, v] = ymLocal(player.x, player.z);
  let point = ym.path[ym.routeIndex];
  while (point && Math.hypot(point[0] - u, point[1] - v) < .08) point = ym.path[++ym.routeIndex];
  if (!point) {
    ymCancel(); yaw = faceDir = ymHeading(PI / 2); pitch = .045;
    toast('已到 · ' + (ym.target && ym.target.name ? ym.target.name : '教室'));
    return { x: 0, z: 0 };
  }
  const [tx, tz] = ymWorld(...point);
  const a = tx - player.x, b = tz - player.z, d = Math.hypot(a, b);
  const target = Math.atan2(a, -b), angle = deltaAngle(yaw, target);
  yaw += angle * (1 - Math.exp(-9.2 * dt));
  pitch = mix(pitch, ym.deck ? .045 : .07, 1 - Math.exp(-6.9 * dt));
  if (Math.abs(angle) > .44) return { x: 0, z: 0 };
  const k = Math.min(d, (ym.deck ? 3.0 : 5.6) * dt) / d;
  return { x: a * k, z: b * k };
}
function ymContext() {
  if (driving || airborne || touring.active) return '';
  if (ym.path) return '停止带路';
  const cls = classAt();
  if (cls) return '查看毕业合照';
  if (ClassRooms.nearLift()) return '切换楼层';
  return '';
}
function ymAction() {
  const title = ymContext();
  if (!title) return false;
  if (ym.path) { ymCancel(); toast('已恢复自由漫游'); return true; }
  const cls = classAt();
  if (cls) {
    if (window.Features && Features.openClassPhoto) Features.openClassPhoto(cls);
    return true;
  }
  if (ClassRooms.nearLift()) {
    if (typeof showModal === 'function') showModal('floor');
    return true;
  }
  return false;
}
function ymUI() {
  const startBtn = $('showStart'); if (startBtn) startBtn.hidden = true;
  const title = ymContext();
  if (title !== ym.lastAction || (!title && $('ride').classList.contains('ym-action'))) {
    const svg = $('ride').querySelector('svg');
    if (svg) svg.innerHTML = title ? title === '停止带路' ? glyphs.close : title === '切换楼层' ? glyphs.air : glyphs.camera : glyphs.cart;
    $('ride').classList.toggle('ym-action', !!title); ym.lastAction = title;
  }
  if (title) { $('rideLabel').textContent = title; $('ride').title = title + ' (E)'; $('actbox').hidden = true; }
}
function ymClearAerial() { ym.beforeFlight = null; $('ymPin').hidden = true; }
function ymSwitchAerial(on) {
  if (!on) {
    if (ym.beforeFlight) Object.assign(drone, ym.beforeFlight);
    ymClearAerial(); return;
  }
  if (driving || touring.active) return;
  const here = areaName(player.x, player.z);
  if (!ymInside(player.x, player.z) && here !== ym.site.name) return;
  ym.beforeFlight = { ...drone };
  Object.assign(drone, { x: ym.site.x, z: ym.site.z - 16, yaw: -.654, pitch: .754, range: camera.aspect < .89 ? 182 : 261 });
  ym.pinPoint = new V();
}
function ymMarkRoof() {
  const p = ym.pinPoint.set(ym.site.x, ym.base + 6 * ym.rise + .39, ym.site.z - 2).project(camera);
  const x = (p.x + 1) * innerWidth / 2, y = (1 - p.y) * innerHeight / 2, tag = $('ymPin');
  tag.hidden = drone.range > 530 || p.z > 1 || p.z < -1 || x < 46 || x > innerWidth - 46 || y < 108 || y > innerHeight - 64;
  if (!tag.hidden) tag.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) translate(-50%,calc(-100% - 15px))';
}
function ymTick(t, dt) {
  if (airborne && ym.beforeFlight) ymMarkRoof();
  ClassRooms.tick(t, dt);
}
/* 旧版生日幻灯片 / 黑板拉开接口全部停用，保留空实现避免外部报错 */
function birthdayControls() {}
function birthdayKey() { return false; }
function birthdayStart() {}
function birthdayClose() {}
function birthdayStep() {}
function birthdayCamera() {}
