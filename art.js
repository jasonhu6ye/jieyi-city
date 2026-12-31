// 借忆之城：全部画面由代码绘制（低分辨率像素画布）
const H = 300, G = 205;               // 画布高度、地面线
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let FLASH = null;                     // 受击时整个角色涂成单色
const R = (c, x, y, w, h, col) => { c.fillStyle = FLASH || col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const DISPLAY = '"ZCOOL QingKe HuangYou","PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';

function sky(w, h, stops) {           // 抖动渐变天空
  const cv = mk(w, h), c = cv.getContext('2d'), im = c.createImageData(w, h), N = 14, pal = [];
  for (let i = 0; i <= N; i++) { const p = i / N * (stops.length - 1), k = Math.min(p | 0, stops.length - 2); pal.push(hex(mix(stops[k], stops[k + 1], p - k))); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = y / h * N, col = pal[Math.min(N, (v | 0) + ((v % 1) * 16 > BAYER[(y & 3) * 4 + (x & 3)] ? 1 : 0))], i = (y * w + x) * 4;
    im.data[i] = col[0]; im.data[i + 1] = col[1]; im.data[i + 2] = col[2]; im.data[i + 3] = 255;
  }
  c.putImageData(im, 0, 0); return cv;
}
function glow(c, x, y, r, col, a = .5) {
  const g = c.createRadialGradient(x, y, 0, x, y, r), [p, q, s] = hex(col);
  g.addColorStop(0, `rgba(${p},${q},${s},${a})`); g.addColorStop(1, `rgba(${p},${q},${s},0)`);
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
function ptext(txt, size, col) {      // 硬边像素文字
  const t = mk(size * txt.length + 4, size + 6), c = t.getContext('2d', { willReadFrequently: true });
  c.font = `${size}px ${DISPLAY}`; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(txt, 1, t.height / 2 + 1);
  const im = c.getImageData(0, 0, t.width, t.height), d = im.data; let m = 0;
  for (let i = 3; i < d.length; i += 4) { d[i] = d[i] > 105 ? 255 : 0; if (d[i]) m = Math.max(m, (i >> 2) % t.width); }
  c.putImageData(im, 0, 0); t.tw = m + 2; return t;
}
function sign(c, x, y, txt, col, o = {}) {
  const z = o.size || 14, v = o.v, w = v ? z + 7 : ptext(txt, z, col).tw + 8, h = v ? txt.length * (z + 1) + 7 : z + 7;
  if (o.solid) { R(c, x, y, w, h, col); R(c, x, y + h - 2, w, 2, mix(col, '#000000', .4)); }
  else { R(c, x, y, w, h, '#0b1116'); c.strokeStyle = col; c.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3); }
  const ink = o.solid ? '#0b1116' : mix(col, '#ffffff', .45);
  if (v) [...txt].forEach((ch, i) => c.drawImage(ptext(ch, z, ink), x + 3, y + 1 + i * (z + 1)));
  else c.drawImage(ptext(txt, z, ink), x + 4, y + 1);
  glow(c, x + w / 2, y + h / 2, Math.max(w, h) * 1.05, col, .34);
  return { x, y, w, h };
}
function skyline(c, w, base, r, o) {
  let x = -10;
  while (x < w) {
    const bw = o.w[0] + r() * o.w[1], bh = o.h[0] + r() * o.h[1], y = base - bh, tone = mix(o.col, o.col2 || o.col, r());
    R(c, x, y, bw, bh, tone); R(c, x + bw - 3, y, 3, bh, mix(tone, o.lit, .28));
    if (r() < .5) { R(c, x + bw * .3, y - 10 - r() * 14, 2, 24, tone); R(c, x + bw * .3, y - 10, 2, 2, '#ff5a4a'); }
    if (r() < .4) R(c, x + bw * .15, y - 6, bw * .6, 6, tone);
    for (let j = y + 5; j < base - 4; j += o.step || 6) for (let i = x + 3; i < x + bw - 5; i += o.step || 5)
      if (r() < (o.win ?? .3)) R(c, i, j, 2, 2, r() < .75 ? o.lit : o.lit2 || o.lit);
    x += bw + (r() < .3 ? r() * 16 : -2);
  }
}
function facade(c, x, w, top, col, r, lit) {
  R(c, x, top, w, G - top, col); R(c, x + w - 4, top, 4, G - top, mix(col, lit, .22)); R(c, x, top, 3, G - top, mix(col, '#000000', .35));
  R(c, x - 2, top, w + 4, 4, mix(col, '#ffffff', .12));
  for (let j = top + 14; j < G - 74; j += 24) {
    R(c, x, j + 18, w, 1, mix(col, '#000000', .35));
    for (let i = x + 9; i < x + w - 16; i += 20) {
      const on = r() < .45, wc = on ? [lit, '#f7d38a', '#7fd8cf'][r() * 3 | 0] : mix(col, '#000000', .4);
      R(c, i - 1, j - 1, 13, 15, mix(col, '#000000', .3)); R(c, i, j, 11, 13, wc);
      if (on) { R(c, i, j + 9, 11, 4, mix(wc, '#000000', .3)); if (r() < .5) R(c, i, j, 4, 13, mix(wc, '#ffffff', .3)); if (r() < .25) { R(c, i + 6, j + 5, 3, 8, '#1a1a22'); R(c, i + 6, j + 3, 3, 3, '#1a1a22'); } }
      R(c, i + 5, j, 1, 13, mix(col, '#000000', .3));
      const q = r();
      if (q < .2) { R(c, i, j + 14, 11, 7, '#8f9a9a'); R(c, i + 2, j + 16, 5, 4, '#4c5658'); R(c, i + 10, j + 14, 1, 7, '#c9d3cf'); }
      else if (q < .34) for (let k = 0; k < 4; k++) R(c, i - 3 + k * 4, j + 15, 3, 5 + r() * 3, ['#d8d2bf', '#c2503f', '#3e7f86', '#d9a23c'][r() * 4 | 0]);
    }
  }
  R(c, x + 5, top + 6, 2, G - top - 60, mix(col, '#ffffff', .1));
}
function shop(c, x, w, name, col, inner, r, o = {}) {
  const y = G - 48;
  R(c, x, y, w, 48, mix(inner, '#000000', .1)); R(c, x, y, w, 15, mix(inner, '#ffffff', .35)); R(c, x, G - 14, w, 14, mix(inner, '#000000', .45));
  for (let i = x + 4; i < x + w - 6; i += 5 + r() * 4) { const h = 4 + r() * 8; R(c, i, G - 24 - h, 4, h, ['#c2503f', '#23404a', '#e0b04a', '#efe7d0', '#2f7d74'][r() * 5 | 0]); }
  R(c, x, G - 24, w, 2, mix(inner, '#000000', .6)); R(c, x, y, 2, 48, '#10181d'); R(c, x + w - 2, y, 2, 48, '#10181d');
  for (let i = 0; i < w + 6; i += 6) { const s = (i / 6) & 1 ? col : mix(col, '#ffffff', .75); R(c, x - 3 + i, y - 5, 6, 9, s); R(c, x - 3 + i, y + 4, 6, 2, mix(s, '#000000', .35)); }
  glow(c, x + w / 2, y + 22, w * .8, inner, .3);
  sign(c, x + 3, y - 27, name, col, { size: 14, solid: o.solid });
}
function metro(c, x) {
  R(c, x, G - 58, 58, 58, '#17242a'); R(c, x + 4, G - 42, 50, 42, '#0a1013');
  for (let i = 0; i < 6; i++) R(c, x + 6 + i * 2, G - 7 * (i + 1) + 1, 46 - i * 4, 2, mix('#f2efe0', '#0a1013', i / 7));
  R(c, x + 25, G - 42, 2, 42, '#53666b'); R(c, x - 2, G - 60, 62, 16, '#e6ff3d'); c.drawImage(ptext('地铁', 13, '#0b1116'), x + 15, G - 61); glow(c, x + 29, G - 40, 44, '#e6ff3d', .25);
}
function lamp(c, x, col) { R(c, x, G - 84, 2, 84, '#0d151a'); R(c, x - 10, G - 86, 14, 3, '#0d151a'); R(c, x - 9, G - 83, 9, 2, '#fff4cf'); glow(c, x - 5, G - 76, 34, col, .5); }
function vend(c, x, col) { R(c, x, G - 34, 18, 34, mix(col, '#000000', .3)); R(c, x + 2, G - 31, 11, 21, '#eafff8'); for (let i = 0; i < 12; i++) R(c, x + 3 + i % 3 * 3, G - 29 + (i / 3 | 0) * 5, 2, 3, ['#c2503f', '#e0b04a', '#2f7d74', '#23404a'][i % 4]); R(c, x + 14, G - 28, 2, 8, '#e6ff3d'); R(c, x + 2, G - 8, 11, 4, '#0b1116'); glow(c, x + 8, G - 20, 22, col, .35); }
function container(c, x, y, w, col, txt) { R(c, x, y, w, 30, col); for (let i = 3; i < w - 2; i += 4) R(c, x + i, y + 3, 1, 24, mix(col, '#000000', .3)); R(c, x, y, w, 2, mix(col, '#ffffff', .35)); R(c, x, y + 28, w, 2, mix(col, '#000000', .5)); if (txt) c.drawImage(ptext(txt, 13, mix(col, '#ffffff', .7)), x + 10, y + 5); }
function cable(c, x1, y1, x2, y2, sag, col = '#0a1115') { c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2); c.stroke(); }

// ---------- 场景 ----------
const ART = {
  street(w, r) {
    const S = sky(700, G, ['#17303a', '#4b3d4a', '#b9503f', '#f0a060']), s = S.getContext('2d');
    s.fillStyle = '#ffd9a0'; s.beginPath(); s.arc(250, 138, 27, 0, 7); s.fill(); for (let i = 0; i < 5; i++) R(s, 215, 138 + i * 6, 70, 1 + i / 2, '#dd7d50');
    const far = mk(900, G), f = far.getContext('2d'); skyline(f, 900, G, r, { col: '#9c5149', col2: '#874a4c', lit: '#ffc27a', w: [18, 26], h: [50, 80], win: .2 });
    R(f, 170, 12, 26, 200, '#7c4449'); R(f, 190, 12, 6, 200, '#c9705a'); f.strokeStyle = '#7c4449'; f.lineWidth = 6; f.beginPath(); f.arc(183, 42, 32, 0, 7); f.stroke(); f.strokeStyle = '#ffd9a0'; f.lineWidth = 1; f.beginPath(); f.arc(183, 42, 32, 0, 7); f.stroke();
    const mid = mk(1300, G), m = mid.getContext('2d'); skyline(m, 1300, G, r, { col: '#4a3743', col2: '#3a3340', lit: '#f59a5c', lit2: '#7fd8cf', w: [34, 34], h: [70, 95], win: .3, step: 7 });
    sign(m, 120, 74, '天穹生命', '#ff7a5c', { size: 18 }); sign(m, 420, 60, '借忆', '#e6ff3d', { size: 22, v: 1 }); sign(m, 700, 80, '典当', '#7fd8cf', { size: 20, v: 1 });
    const cv = mk(w, G), c = cv.getContext('2d');
    facade(c, 0, 116, -4, '#1c2a33', r, '#f59a5c'); facade(c, 150, 104, 50, '#22303a', r, '#f59a5c'); facade(c, 254, 118, 12, '#1a262f', r, '#f7d38a');
    facade(c, 416, 120, 36, '#243039', r, '#f59a5c'); facade(c, 536, 96, -4, '#1b2831', r, '#7fd8cf'); facade(c, 664, 126, 26, '#212f38', r, '#f7d38a'); facade(c, 790, 110, -4, '#1a262f', r, '#f59a5c');
    R(c, 116, G - 70, 34, 70, '#0e171c'); R(c, 372, G - 52, 44, 52, '#0e171c'); R(c, 632, G - 60, 32, 60, '#0e171c');
    metro(c, 22); shop(c, 160, 84, '老秦面档', '#e2553f', '#f7c067', r); shop(c, 268, 92, '白鸢诊所', '#49d6c6', '#bdeee2', r); shop(c, 430, 92, '军火五金', '#e6ff3d', '#d98a45', r); shop(c, 548, 74, '借忆典当', '#ff7a5c', '#e8a08a', r); shop(c, 680, 94, '归家公寓', '#7fd8cf', '#7aa9a4', r);
    sign(c, 120, 60, '雨棚街', '#e6ff3d', { v: 1, size: 18 }); sign(c, 384, 78, '麻将', '#ff7a5c', { v: 1, size: 18 }); sign(c, 636, 52, '足浴按摩', '#ff7a5c', { v: 1, size: 14 }); sign(c, 520, 40, '酒', '#ffd15c', { v: 1, size: 22, solid: 1 });
    for (const [a, b] of [[110, 260], [250, 420], [410, 540], [630, 800]]) { cable(c, a, 58, b, 66, 26); cable(c, a, 64, b, 60, 38); }
    lamp(c, 146, '#ffcf8a'); lamp(c, 412, '#ffcf8a'); lamp(c, 660, '#ffcf8a'); vend(c, 384, '#e2553f'); vend(c, 808, '#49d6c6');
    return { S, far, mid, main: cv };
  },
  dock(w, r) {
    const S = sky(700, G, ['#0c2529', '#1a4c4c', '#4e8c7c', '#b9d6a8']);
    const far = mk(900, G), f = far.getContext('2d'); skyline(f, 900, G, r, { col: '#4c8577', col2: '#40756c', lit: '#d8ecc0', w: [16, 30], h: [24, 56], win: .15 });
    for (const x of [90, 330, 560]) { R(f, x, 50, 5, 160, '#356560'); R(f, x + 34, 50, 5, 160, '#356560'); R(f, x - 60, 50, 150, 6, '#356560'); cable(f, x + 18, 20, x - 58, 50, -20, '#356560'); R(f, x + 16, 20, 5, 32, '#356560'); R(f, x - 40, 56, 1, 50, '#356560'); R(f, x - 50, 104, 22, 12, '#c2603f'); }
    const mid = mk(1300, G), m = mid.getContext('2d');
    for (const x of [40, 620]) { m.fillStyle = '#173a3d'; m.beginPath(); m.moveTo(x, 128); m.lineTo(x + 420, 118); m.lineTo(x + 380, G); m.lineTo(x + 36, G); m.fill(); R(m, x + 20, 168, 370, 5, '#a8432f'); R(m, x + 280, 66, 84, 56, '#d3dcc4'); R(m, x + 280, 66, 84, 6, '#f2f5dd'); for (let i = 0; i < 7; i++) R(m, x + 286 + i * 11, 80, 7, 6, '#173a3d'); for (let i = 0; i < 7; i++) for (let j = 0; j < 1 + r() * 3; j++) R(m, x + 26 + i * 34, 108 - j * 15, 32, 14, ['#b5533a', '#2f7d74', '#d0a042', '#44626b'][r() * 4 | 0]); }
    const cv = mk(w, G), c = cv.getContext('2d'), C = ['#a8452f', '#256b68', '#c08f35', '#3d535c'];
    metro(c, 22);
    for (const [x, n] of [[120, 3], [250, 2], [420, 4], [560, 3], [700, 5], [850, 5]]) for (let j = 0; j < n; j++) container(c, x + (j % 2) * 8, G - 30 * (j + 1), 104, C[(x + j * 3) % 4], j == 1 ? ['天穹', '危险品', '冷链'][x % 3] : '');
    lamp(c, 236, '#d8ecc0'); lamp(c, 545, '#d8ecc0'); lamp(c, 690, '#d8ecc0'); sign(c, 370, G - 78, '沉塘码头', '#ffd15c', { v: 1, size: 15 });
    for (let i = 0; i < 9; i++) { const x = 380 + r() * 460; R(c, x, G - 11, 9, 11, '#28383c'); R(c, x, G - 11, 9, 2, '#708a86'); }
    return { S, far, mid, main: cv };
  },
  market(w, r) {
    const S = sky(700, G, ['#240d22', '#64183c', '#d23d57', '#ffa070']);
    const far = mk(900, G), f = far.getContext('2d'); skyline(f, 900, G, r, { col: '#a8324e', col2: '#8f2b4a', lit: '#ffd08a', w: [14, 24], h: [60, 90], win: .28 });
    const mid = mk(1300, G), m = mid.getContext('2d'); skyline(m, 1300, G, r, { col: '#551a38', col2: '#431731', lit: '#ff8a6a', lit2: '#ffe08a', w: [36, 30], h: [70, 90], win: .42, step: 7 });
    sign(m, 60, 66, '不夜里', '#ffe08a', { size: 26 }); sign(m, 360, 56, '忘忧', '#6fe8dc', { v: 1, size: 24 }); sign(m, 640, 70, '记忆九折', '#ffe08a', { size: 20 });
    const cv = mk(w, G), c = cv.getContext('2d');
    facade(c, 90, 110, 30, '#2a1626', r, '#ffb06a'); facade(c, 230, 100, -4, '#25131f', r, '#ff7a6a'); facade(c, 370, 190, 34, '#2d1828', r, '#ffb06a'); facade(c, 600, 110, -4, '#25131f', r, '#ff7a6a'); facade(c, 740, 160, 20, '#2a1626', r, '#ffe08a');
    metro(c, 22); shop(c, 98, 92, '烧鸟屋', '#ff5a4a', '#ffbe62', r); shop(c, 240, 82, '改装铺', '#6fe8dc', '#7fbdb6', r); shop(c, 610, 90, '催眠舱', '#ff8ab0', '#d890a8', r); shop(c, 756, 100, '讨债公司', '#ffe08a', '#c98a52', r);
    R(c, 400, G - 76, 126, 76, '#12090f'); R(c, 440, G - 52, 46, 52, '#ffdf9a'); R(c, 462, G - 52, 2, 52, '#12090f'); R(c, 440, G - 14, 46, 14, '#c9673f'); glow(c, 463, G - 26, 70, '#ff8a5a', .5);
    for (let i = 0; i < 126; i += 6) R(c, 400 + i, G - 78, 3, 3, '#ffe08a'); sign(c, 424, 64, '蜃楼', '#ff5a7a', { size: 34 });
    for (let x = 90; x < 890; x += 24) { const y = 142 + Math.sin(x / 40) * 5; if (x > 390 && x < 540) continue; R(c, x, y, 9, 9, '#e8432f'); R(c, x + 6, y, 3, 9, '#ff9a5a'); R(c, x + 2, y - 2, 5, 2, '#ffe08a'); R(c, x + 4, y + 9, 1, 4, '#ffe08a'); glow(c, x + 4, y + 4, 13, '#ff6a3a', .35); }
    sign(c, 206, 40, '占卜', '#ffe08a', { v: 1, size: 18 }); sign(c, 716, 54, '生发', '#6fe8dc', { v: 1, size: 18 });
    return { S, far, mid, main: cv, koi: 1 };
  },
  club(w, r) {
    const S = sky(700, G, ['#12060d', '#3a0d1e', '#7a1c2a']), far = mk(900, G), f = far.getContext('2d');
    for (let i = 0; i < 9; i++) { R(f, i * 100 + 10, 0, 16, G, '#2a0b18'); R(f, i * 100 + 22, 0, 4, G, '#a8323a'); }
    const mid = mk(1300, G), m = mid.getContext('2d');
    for (let i = 0; i < 80; i++) { const x = r() * 1300, h = 34 + r() * 12; R(m, x, G - h, 11, h, '#1d0912'); R(m, x + 2, G - h - 9, 7, 9, '#1d0912'); if (r() < .5) R(m, x + (r() < .5 ? -2 : 10), G - h - 12, 3, 18, '#1d0912'); R(m, x + 10, G - h, 1, h, '#c8433f'); }
    const cv = mk(w, G), c = cv.getContext('2d');
    R(c, 0, 0, w, 22, '#0b0408'); for (let i = 20; i < w; i += 60) { R(c, i, 22, 12, 8, '#231018'); R(c, i + 2, 29, 8, 2, '#ffe08a'); }
    R(c, 30, G - 66, 40, 66, '#1a0a10'); R(c, 34, G - 60, 32, 60, '#ffcf8a'); sign(c, 32, G - 84, '出口', '#6fe8dc', { size: 13 });
    R(c, 170, G - 96, 190, 60, '#1c0b12'); for (let j = 0; j < 3; j++) { R(c, 174, G - 80 + j * 18, 182, 2, '#ffbe62'); for (let i = 178; i < 350; i += 7) R(c, i, G - 80 + j * 18 - 6 - r() * 6, 4, 12, ['#6fe8dc', '#ff8a5a', '#ffe08a', '#c9f2d0'][r() * 4 | 0]); }
    glow(c, 265, G - 60, 100, '#ff9a5a', .35); R(c, 160, G - 24, 210, 24, '#5a2020'); R(c, 160, G - 27, 210, 4, '#ffbe62'); sign(c, 200, 62, '醉生梦死', '#ff5a7a', { size: 24 });
    R(c, 450, G - 12, 130, 12, '#3a1018'); R(c, 450, G - 13, 130, 2, '#ffe08a'); for (const x of [470, 560]) { R(c, x - 14, G - 70, 26, 57, '#12060b'); c.strokeStyle = '#6a2a34'; for (const y of [54, 30]) { c.beginPath(); c.arc(x - 1, G - y, 9, 0, 7); c.stroke(); } }
    R(c, 630, G - 80, 110, 80, '#170810'); R(c, 640, G - 40, 90, 24, '#a8323a'); R(c, 640, G - 20, 90, 20, '#6a1c26'); R(c, 640, G - 40, 90, 3, '#e8655a'); for (let i = 0; i < 3; i++) { R(c, 646 + i * 30, G - 76, 24, 16, '#0d1c1e'); R(c, 648 + i * 30, G - 74, 20, 12, '#2f8d84'); R(c, 650 + i * 30, G - 71, 12, 1, '#c9fff2'); R(c, 650 + i * 30, G - 68, 8, 1, '#c9fff2'); }
    return { S, far, mid, main: cv, beams: 1, indoor: 1 };
  },
  well(w, r) {
    const S = sky(700, G, ['#03100f', '#07231f', '#0f4a3e']), far = mk(900, G), f = far.getContext('2d'), mid = mk(1300, G), m = mid.getContext('2d');
    const rack = (c, x, y, ww, h, b, l, d) => { R(c, x, y, ww, h, b); R(c, x + ww - 2, y, 2, h, mix(b, l, .4)); for (let j = y + 5; j < y + h - 4; j += 5) { R(c, x + 3, j, ww - 8, 3, mix(b, '#000000', .35)); for (let i = x + 4; i < x + ww - 7; i += 3) if (r() < d) R(c, i, j + 1, 1, 1, r() < .85 ? l : '#ff6a4a'); } };
    for (let x = 0; x < 900; x += 34) rack(f, x, 20 + r() * 50, 26, 200, '#123f37', '#6fe0b8', .3);
    for (let x = 0; x < 1300; x += 74) rack(m, x, 40 + r() * 60, 42, 200, '#0b2b27', '#8ff5cc', .4);
    const cv = mk(w, G), c = cv.getContext('2d'); R(c, 0, 0, w, 14, '#04100f'); for (let i = 0; i < 40; i++) { const x = r() * w; cable(c, x, 10, x + 60 + r() * 90, 10, 60 + r() * 130, r() < .2 ? '#2f7d62' : '#051412'); }
    metro(c, 22); for (const x of [120, 178, 330, 388, 560]) rack(c, x, G - 104, 48, 104, '#0a201e', '#7ff0c4', .5);
    R(c, 440, G - 62, 80, 62, '#10302b'); R(c, 446, G - 56, 68, 34, '#021210'); for (let j = 0; j < 6; j++) R(c, 450, G - 52 + j * 5, 14 + r() * 42, 2, '#8ff5cc'); R(c, 446, G - 18, 68, 6, '#2f6a5a'); glow(c, 480, G - 40, 60, '#5ff0b8', .4);
    for (const x of [650, 850]) { R(c, x, 14, 12, G, '#0a201e'); R(c, x + 9, 14, 3, G, '#3f9a7c'); } R(c, 662, G - 8, 190, 8, '#1a4a40'); c.fillStyle = '#c9fff0'; c.beginPath(); c.ellipse(756, G - 60, 34, 46, 0, 0, 7); c.fill(); c.fillStyle = '#3fae90'; c.beginPath(); c.ellipse(752, G - 60, 30, 42, 0, 0, 7); c.fill(); c.fillStyle = '#06201c'; c.beginPath(); c.ellipse(748, G - 60, 25, 37, 0, 0, 7); c.fill(); glow(c, 756, G - 60, 100, '#5ff0b8', .45);
    sign(c, 270, 70, '旧网深井', '#8ff5cc', { v: 1, size: 18 }); sign(c, 590, 40, '禁止下行', '#ff6a4a', { v: 1, size: 14 });
    return { S, far, mid, main: cv, indoor: 1 };
  },
  tower(w, r) {
    const S = sky(700, G, ['#9fb4ba', '#cddadb', '#f4f5ef']), far = mk(900, G), f = far.getContext('2d'); skyline(f, 900, G, r, { col: '#b4c6c9', col2: '#a7bcc1', lit: '#ffffff', w: [22, 30], h: [30, 70], win: .2 });
    const mid = mk(1300, G), m = mid.getContext('2d'); for (let x = 0; x < 1300; x += 130) { R(m, x, 0, 26, G, '#e9eeea'); R(m, x, 0, 8, G, '#c3cfce'); R(m, x + 24, 0, 2, G, '#ffffff'); }
    R(m, 0, 0, 1300, 18, '#d5dedb'); 
    const cv = mk(w, G), c = cv.getContext('2d'); R(c, 0, 0, w, 10, '#f7f8f3'); R(c, 0, 10, w, 2, '#d6402f'); for (let x = 0; x < w; x += 150) { R(c, x, 12, 4, G, '#8ea2a5'); R(c, x + 4, 12, 1, G, '#ffffff'); }
    metro(c, 22); R(c, 180, G - 30, 100, 30, '#f7f8f3'); R(c, 180, G - 30, 100, 3, '#d6402f'); R(c, 180, G - 8, 100, 8, '#b7c6c6'); c.drawImage(ptext('接待', 14, '#7c9092'), 214, G - 26);
    c.strokeStyle = '#d6402f'; c.lineWidth = 7; c.beginPath(); c.arc(230, 84, 30, 0, 7); c.stroke(); c.lineWidth = 1; c.drawImage(ptext('天穹生命', 20, '#39494d'), 190, 122);
    for (const x of [350, 640]) { R(c, x, G - 84, 8, 84, '#5d7175'); R(c, x + 62, G - 84, 8, 84, '#5d7175'); R(c, x, G - 88, 70, 8, '#39494d'); R(c, x + 8, G - 80, 54, 2, '#d6402f'); }
    for (const x of [470, 540, 780]) { R(c, x, G - 78, 34, 78, '#dfe8e6'); R(c, x + 3, G - 74, 28, 62, '#8ed0cf'); R(c, x + 3, G - 74, 8, 62, '#c4f0ea'); R(c, x + 13, G - 52, 9, 38, '#3f7d80'); R(c, x + 14, G - 60, 7, 8, '#3f7d80'); }
    R(c, 870, G - 90, 72, 90, '#39494d'); R(c, 876, G - 80, 29, 80, '#c8d4d3'); R(c, 907, G - 80, 29, 80, '#eef2ef'); R(c, 896, G - 100, 20, 8, '#d6402f');
    return { S, far, mid, main: cv, indoor: 1 };
  },
  core(w, r) {
    const S = sky(700, G, ['#04070d', '#0a2030', '#1c5a72', '#8fd8d0']), far = mk(900, G), f = far.getContext('2d'), mid = mk(1300, G), m = mid.getContext('2d');
    for (let i = 0; i < 150; i++) { const x = r() * 900, y = r() * 200, h = 10 + r() * 60; R(f, x, y, 1, h, '#2f7d92'); R(f, x, y + h, 1, 2, '#d8fff4'); }
    for (let i = 0; i < 44; i++) { const x = r() * 1280, y = 20 + r() * 140, k = 14 + r() * 24; R(m, x, y, k, k * .72, '#0f3344'); R(m, x + 1, y + 1, k - 2, k * .72 - 2, r() < .3 ? '#e8b48a' : '#3f97a4'); R(m, x + k * .4, y + k * .28, k * .2, k * .42, '#0f3344'); R(m, x + k * .43, y + k * .14, k * .14, k * .14, '#0f3344'); }
    const cv = mk(w, G), c = cv.getContext('2d'); for (let i = 0; i < 24; i++) { const x = i * 40; R(c, x, G - 3, 38, 3, '#d8fff4'); }
    return { S, far, mid, main: cv, indoor: 1, core: 1 };
  }
};
function koi(c, x, y, t, s = 1) {     // 全息锦鲤
  c.save(); c.globalAlpha = .62; c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i++) { const u = i / 46, yy = y + Math.sin(t * 1.6 + u * 4.5) * 8 * u * s, h = (Math.sin(Math.min(1, u * 1.25) * Math.PI) * 15 + 2 + (u > .82 ? (u - .82) * 90 : 0)) * s, blot = Math.sin(i * .9) > .35; R(c, x + i * 2 * s, yy - h / 2, 2 * s - .5, h, blot ? '#ff5a3a' : '#ffc9a0'); R(c, x + i * 2 * s, yy - h / 2, 2 * s, 1, '#fff2d8'); }
  R(c, x + 9 * s, y - 3, 3, 3, '#fff'); for (let k = 0; k < 9; k++) R(c, x + 34 * s + k * 2, y + 7 * s + k + Math.sin(t * 3) * 3, 3, 9 - k, '#ff8a5a');
  c.restore();
}

// ---------- 角色小人（脚底坐标，约 40px 高） ----------
const LOOK = {
  me: { skin: '#d9a07c', hair: '#101418', hs: 'crop', coat: '#e6c229', coat2: '#a8821a', pants: '#1d2830', acc: '#49e0d0', eye: '#49e0d0', bg: ['#2b4a50', '#e6c229'] },
  hong: { name: '红姐', skin: '#e6b594', hair: '#7a1420', hs: 'bun', coat: '#b8242c', coat2: '#7a1420', pants: '#231318', acc: '#ffd15c', eye: '#3a1a14', lips: '#c2202c', ear: '#ffd15c', bg: ['#4a1a20', '#e2553f'] },
  qin: { name: '老秦', skin: '#c98f6a', hair: '#c9cdc4', hs: 'bald', coat: '#efe9d6', coat2: '#b9b196', pants: '#3a4448', acc: '#e2553f', eye: '#2a1c14', beard: '#c9cdc4', bg: ['#6a3420', '#f7c067'] },
  bai: { name: '白鸢', skin: '#efc9ae', hair: '#e8efe9', hs: 'long', coat: '#dfeeea', coat2: '#8fb4ae', pants: '#2a4a4c', acc: '#49d6c6', eye: '#1f6a66', glasses: '#49d6c6', bg: ['#1f4a4a', '#8fe0d2'] },
  tie: { name: '铁算盘', skin: '#a8714f', hair: '#1a1210', hs: 'mohawk', coat: '#5a4030', coat2: '#38281e', pants: '#20282a', acc: '#e6ff3d', eye: '#e6ff3d', visor: '#e6ff3d', beard: '#1a1210', bg: ['#3a2a1c', '#d98a45'] },
  ge: { name: '老葛', skin: '#b58c72', hair: '#5a5a55', hs: 'crop', coat: '#4a6a62', coat2: '#2c423e', pants: '#28342f', acc: '#c2503f', eye: '#2a1c14', scar: 1, bg: ['#1a4c4c', '#7fb59a'] },
  afu: { name: '阿雾', skin: '#bff5ee', hair: '#2f9aa8', hs: 'bob', coat: '#6fd8d8', coat2: '#2f8a98', pants: '#2f8a98', acc: '#ffffff', eye: '#0d4a5a', ghost: 1, bg: ['#0a3040', '#6fd8d8'] },
  door: { name: '石头', skin: '#8f5f44', hair: '#0f0c0c', hs: 'bald', coat: '#241c22', coat2: '#120d11', pants: '#120d11', acc: '#ff5a7a', eye: '#ff5a4a', visor: '#ff5a4a', big: 1, bg: ['#3a0d1e', '#d23d57'] },
  mian: { name: '眠', skin: '#f0c4b0', hair: '#ff7a9a', hs: 'long', coat: '#2a1a3a', coat2: '#1a0f26', pants: '#1a0f26', acc: '#ffe08a', eye: '#5a1a3a', choker: '#ffe08a', lips: '#e0406a', bg: ['#4a1230', '#ffa070'] },
  gui: { name: '灰鸽', skin: '#cfa78c', hair: '#7a8488', hs: 'hood', coat: '#59656a', coat2: '#384246', pants: '#232b2e', acc: '#8ff5cc', eye: '#8ff5cc', mask: '#232b2e', bg: ['#1c2a2c', '#8ff5cc'] },
  shen: { name: '沈砚', skin: '#e8cdb8', hair: '#14181c', hs: 'slick', coat: '#f2f4ee', coat2: '#b4c2c2', pants: '#dfe6e2', acc: '#d6402f', eye: '#d6402f', bg: ['#8ea2a5', '#f4f5ef'] },
  sky: { name: '天听', skin: '#0f3344', hair: '#d8fff4', hs: 'halo', coat: '#0a2030', coat2: '#04070d', pants: '#04070d', acc: '#d8fff4', eye: '#ffffff', ghost: 1, bg: ['#04070d', '#1c5a72'] },
  debt: { name: '讨债人', skin: '#c49a7a', hair: '#1a1210', hs: 'slick', coat: '#3a2a4a', coat2: '#241a30', pants: '#1a1420', acc: '#ffe08a', eye: '#2a1c14', glasses: '#ffe08a', bg: ['#3a1a2a', '#c98a52'] },
  thug: { skin: '#b0866a', hair: '#e2553f', hs: 'mohawk', coat: '#5a3a2c', coat2: '#38241c', pants: '#20282a', acc: '#e2553f', eye: '#ff5a4a', mask: '#23282a', wp: 'bat' },
  gun: { skin: '#a87a5c', hair: '#1a1a1a', hs: 'hood', coat: '#3f4a3a', coat2: '#283024', pants: '#1a201a', acc: '#e6ff3d', eye: '#e6ff3d', mask: '#1a201a', wp: 'gun' },
  guard: { skin: '#cfd8d6', hair: '#e8eeea', hs: 'helm', coat: '#e8eeea', coat2: '#9fb0b0', pants: '#5d7175', acc: '#d6402f', eye: '#d6402f', wp: 'gun', big: 1 }
};
function man(c, x, y, L, o = {}) {
  const d = o.dir || 1, w = o.walk ? Math.sin(o.t * 11) : 0, b = o.walk ? Math.abs(Math.round(w)) : Math.sin(o.t * 2.2 + x) > .4 ? 1 : 0, k = L.big ? 2 : 0;
  c.save(); c.translate(Math.round(x), Math.round(y)); if (d < 0) c.scale(-1, 1); if (L.ghost) c.globalAlpha *= .8;
  const l = Math.round(w * 4);
  R(c, -3 - l - k, -14, 4, 12, L.coat2 == L.pants ? L.pants : mix(L.pants, '#000000', .3)); R(c, -3 - l - k, -3, 6, 3, '#0a0e10');
  R(c, 0 + l, -14, 4, 12, L.pants); R(c, 0 + l, -3, 6, 3, '#0a0e10'); R(c, 3 + l, -14, 1, 11, L.acc);
  const T = -30 - b - k;
  R(c, -5 - k, T, 10 + k * 2, 17 + b + k, L.coat); R(c, -5 - k, T, 4, 17 + b + k, L.coat2); R(c, -6 - k, T + 13, 12 + k * 2, 5 + b + k, L.coat); R(c, -6 - k, T + 13, 4, 5 + b + k, L.coat2);
  R(c, 4 + k, T + 1, 1, 15, mix(L.coat, '#ffffff', .5)); R(c, 1, T + 2, 1, 14, L.acc); R(c, -3, T - 1, 7, 2, L.acc);
  if (o.pose == 'aim') { R(c, 2, T + 4, 11, 3, L.coat); R(c, 12, T + 4, 3, 3, L.skin); R(c, 14, T + 2, 8, 3, '#0a0e10'); R(c, 15, T + 5, 2, 3, '#0a0e10'); R(c, 20, T + 2, 2, 1, L.acc); }
  else if (o.pose == 'slash') { R(c, 2, T + 3, 9, 3, L.coat); R(c, 10, T + 2, 3, 3, L.skin); for (let i = 0; i < 15; i++) R(c, 12 + i, T + 1 - i * .5, 2, 2, '#eafff8'); }
  else { const a = Math.round(w * 3); R(c, -1 - a, T + 3, 4, 11, L.coat2); R(c, -1 - a, T + 14, 3, 3, L.skin); if (L.wp == 'bat') { R(c, 1 - a, T - 4, 2, 19, '#9aa6a4'); R(c, 0 - a, T - 6, 4, 9, '#c9d3cf'); } if (L.wp == 'gun') { R(c, 0, T + 11, 11, 3, '#0a0e10'); R(c, 9, T + 11, 2, 1, L.acc); } }
  const h = T - 10; R(c, -2, T - 3, 4, 3, mix(L.skin, '#000000', .3));
  R(c, -4, h, 8, 9, L.skin); R(c, -4, h, 3, 9, mix(L.skin, '#000000', .25)); R(c, 4, h + 4, 1, 2, L.skin);
  if (L.mask) R(c, -1, h + 5, 6, 4, L.mask); if (L.beard) R(c, -1, h + 7, 5, 3, L.beard);
  if (L.visor) R(c, 0, h + 3, 5, 2, L.visor); else R(c, 2, h + 3, 2, 2, L.eye); if (L.glasses) R(c, 0, h + 3, 5, 1, L.glasses);
  const q = L.hair, hi = mix(q, '#ffffff', .25);
  if (L.hs == 'crop' || L.hs == 'slick') { R(c, -5, h - 2, 9, 4, q); R(c, -5, h, 3, 6, q); R(c, 0, h - 2, 4, 1, hi); if (L.hs == 'crop') R(c, 2, h - 3, 4, 3, q); }
  if (L.hs == 'bun') { R(c, -5, h - 2, 9, 4, q); R(c, -5, h, 3, 6, q); R(c, -7, h - 5, 5, 5, q); R(c, -8, h - 4, 8, 1, L.acc); }
  if (L.hs == 'long') { R(c, -5, h - 2, 9, 4, q); R(c, -6, h, 4, 15, q); R(c, -6, h + 2, 1, 12, hi); }
  if (L.hs == 'bob') { R(c, -5, h - 2, 9, 4, q); R(c, -5, h, 4, 9, q); }
  if (L.hs == 'mohawk') { R(c, -4, h - 5, 6, 5, q); R(c, -5, h - 2, 3, 5, q); }
  if (L.hs == 'hood') { R(c, -6, h - 2, 10, 4, L.coat); R(c, -6, h, 4, 11, L.coat); R(c, -2, h - 2, 6, 1, mix(L.coat, '#ffffff', .3)); }
  if (L.hs == 'helm') { R(c, -5, h - 3, 10, 6, q); R(c, -5, h, 4, 9, L.coat2); R(c, 0, h + 3, 5, 2, L.eye); }
  if (L.hs == 'bald') R(c, 0, h, 3, 1, mix(L.skin, '#ffffff', .4));
  if (L.hs == 'halo') R(c, -7, h - 5, 14, 1, q);
  c.restore();
}
const MON = {
  thug: (c, x, y, o) => man(c, x, y, LOOK.thug, o), gun: (c, x, y, o) => man(c, x, y, LOOK.gun, o), guard: (c, x, y, o) => man(c, x, y, LOOK.guard, o),
  shen: (c, x, y, o) => { man(c, x, y, LOOK.shen, o); if (o.pose != 'slash') for (let i = 0; i < 22; i++) R(c, x - 6 - i * .5, y - 18 + i * .8, 1, 2, '#eafff8'); },
  door: (c, x, y, o) => man(c, x, y, LOOK.door, o),
  drone(c, x, y, o) { const b = y - 26 + Math.sin(o.t * 3 + x) * 3; R(c, x - 11, b - 5, 22, 11, '#43555a'); R(c, x - 11, b - 5, 22, 3, '#8fa5a8'); R(c, x - 11, b + 4, 22, 2, '#1d282c'); R(c, x - 6, b - 1, 8, 6, '#0a0e10'); R(c, x - 5, b, 5, 4, '#ff5a4a'); R(c, x - 5, b, 2, 2, '#ffd9c0'); for (const s of [-1, 1]) { R(c, x + s * 13 - 1, b - 9, 2, 8, '#1d282c'); const w = Math.sin(o.t * 60) > 0 ? 8 : 5; R(c, x + s * 13 - w, b - 10, w * 2, 1, '#cfe0de'); } R(c, x - 3, b + 6, 3, 6, '#1d282c'); },
  hound(c, x, y, o) { const w = Math.sin(o.t * 5) * 1; R(c, x - 14, y - 20 + w, 25, 10, '#4a4038'); R(c, x - 14, y - 20 + w, 25, 3, '#8a7a64'); for (const i of [-12, -6, 4, 8]) { R(c, x + i, y - 11, 3, 6, '#2a241f'); R(c, x + i - 1, y - 6, 3, 6, '#8a7a64'); } R(c, x - 23, y - 27 + w, 13, 9, '#5d5044'); R(c, x - 27, y - 22 + w, 7, 4, '#5d5044'); R(c, x - 21, y - 25 + w, 5, 2, '#ff5a4a'); R(c, x - 14, y - 32 + w, 3, 6, '#5d5044'); R(c, x - 26, y - 18 + w, 5, 1, '#eafff8'); R(c, x + 10, y - 26 + w, 2, 8, '#2a241f'); },
  bun(c, x, y, o) { const w = Math.sin(o.t * 6) > 0 ? 1 : 0; R(c, x - 6, y - 11, 13, 7, '#f2ead6'); R(c, x - 6, y - 6, 13, 2, '#c9b996'); for (const i of [-5, 4]) R(c, x + i, y - 4, 2, 4, '#c9b996'); R(c, x + 5, y - 16, 8, 8, '#f2ead6'); R(c, x + 6, y - 14, 6, 3, '#1d282c'); R(c, x + 7, y - 14, 1, 2, '#e6ff3d'); R(c, x + 10, y - 14, 1, 2, '#e6ff3d'); R(c, x + 5, y - 18, 2, 3, '#e2553f'); R(c, x + 11, y - 18, 2, 3, '#e2553f'); R(c, x - 8, y - 14 - w * 2, 2, 5, '#e2553f'); },
  warden(c, x, y, o) {   // 守井者
    const b = Math.sin(o.t * 2) * 2; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = 12 + i * 11; for (let k = 0; k <= 10; k++) { const u = k / 10; R(c, x + s * (8 + a * u) - 1, y - 34 + b * (1 - u) - Math.sin(u * 2.4) * 16 + u * 34, 3, 4, k % 3 ? '#1d4a42' : '#6fb89c'); } }
    R(c, x - 17, y - 58 + b, 34, 30, '#163a35'); R(c, x + 12, y - 58 + b, 5, 30, '#4f9a84'); R(c, x - 17, y - 58 + b, 34, 3, '#8ff5cc'); R(c, x - 13, y - 51 + b, 22, 13, '#04100f'); for (let i = 0; i < 3; i++) R(c, x - 11 + i * 7, y - 47 + b, 4, 5, '#ff6a4a'); for (let i = 0; i < 5; i++) { R(c, x - 12 + i * 5, y - 32 + b, 3, 6, '#0a201e'); cable(c, x - 14 + i * 7, y - 58 + b, x - 26 + i * 13, y - 100, -4, '#2f7d62'); } R(c, x - 8, y - 66 + b, 16, 8, '#0f2a27'); R(c, x - 6, y - 64 + b, 4, 3, '#8ff5cc');
  },
  sky(c, x, y, o) {      // 天听：由面孔组成的环
    const t = o.t, cy = y - 58; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + t * .3, X = x + Math.cos(a) * 33, Y = cy + Math.sin(a) * 40; R(c, X - 5, Y - 6, 10, 12, i % 3 ? '#3f97a4' : '#e8b48a'); R(c, X - 5, Y - 6, 3, 12, '#0f3344'); R(c, X - 2, Y - 2, 2, 1, '#04070d'); R(c, X + 2, Y - 2, 2, 1, '#04070d'); R(c, X, Y + 3, 3, 1, '#04070d'); }
    c.fillStyle = FLASH || '#d8fff4'; c.beginPath(); c.ellipse(x, cy, 19, 12, 0, 0, 7); c.fill(); c.fillStyle = FLASH || '#0a2030'; c.beginPath(); c.arc(x - 3, cy + Math.sin(t) * 2, 9, 0, 7); c.fill(); R(c, x - 6, cy - 3, 5, 5, '#ff6a4a'); R(c, x - 5, cy - 3, 2, 2, '#ffffff');
  }
};

// ---------- 对话头像 64×64 ----------
const PCACHE = {};
function portrait(id) {
  if (PCACHE[id]) return PCACHE[id];
  const L = LOOK[id], cv = mk(64, 64), c = cv.getContext('2d'), a = mk(64, 64), p = a.getContext('2d'), dk = (h, t) => mix(h, '#000000', t), lt = (h, t) => mix(h, '#ffffff', t);
  const el = (q, x, y, rx, ry, col) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + .4)) ** 2)); R(q, x - w, y + j, w * 2 + 1, 1, col); } };
  R(c, 0, 0, 64, 64, L.bg[0]); for (let i = 0; i < 64; i++) R(c, 30 + i * .5, i, 64, 1, mix(L.bg[0], L.bg[1], .55)); for (let i = 0; i < 64; i++) R(c, 52 + i * .5, i, 64, 1, L.bg[1]);
  const W = L.big ? 4 : 0;
  if (L.hs == 'halo') for (let i = 0; i < 26; i++) { const t = i / 26 * 6.283; R(p, 32 + Math.cos(t) * 25, 28 + Math.sin(t) * 25, 4, 4, i % 3 ? '#3f97a4' : '#e8b48a'); }
  if (L.hs == 'long') { el(p, 31, 26, 17, 20, dk(L.hair, .25)); R(p, 14, 26, 35, 34, dk(L.hair, .25)); R(p, 14, 26, 3, 30, L.hair); }
  if (L.hs == 'bob') { el(p, 31, 26, 17, 19, dk(L.hair, .25)); R(p, 14, 26, 35, 17, dk(L.hair, .25)); }
  if (L.hs == 'hood') { el(p, 31, 28, 19, 24, L.coat2); }
  if (L.hs == 'bun') { el(p, 22, 7, 8, 7, L.hair); R(p, 10, 6, 26, 2, L.acc); }
  el(p, 32, 66, 25 + W, 16, L.coat); el(p, 26, 67, 19 + W, 15, L.coat2); R(p, 27, 40, 11, 13, dk(L.skin, .3)); for (let i = 0; i < 9; i++) { R(p, 23 + i, 48 + i, 3, 3, L.acc); R(p, 41 - i, 48 + i, 3, 3, lt(L.coat, .3)); }
  el(p, 32, 27, 12 + W / 2, 15, L.skin); R(p, 21 - W / 2, 26, 23 + W, 8, L.skin); el(p, 32, 37, 9 + W / 2, 6, L.skin);
  for (let j = 14; j < 43; j++) R(p, 20 - W / 2, j, 5 + Math.sin(j / 4) * 1.5, 1, dk(L.skin, .25));   // 暗面
  R(p, 43 + W / 2, 22, 1, 12, lt(L.skin, .5)); R(p, 45 + W / 2, 26, 2, 6, L.skin); R(p, 18 - W / 2, 26, 3, 6, dk(L.skin, .3)); if (L.ear) { R(p, 45, 33, 2, 6, L.ear); R(p, 18, 33, 2, 6, L.ear); }
  const eye = x => { R(p, x, 26, 6, 1, dk(L.skin, .75)); R(p, x, 27, 6, 3, '#f4f1e6'); R(p, x + 2, 27, 3, 3, L.eye); R(p, x + 3, 27, 1, 1, '#fff'); R(p, x - 1, 22, 7, 1, dk(L.hair == '#e8efe9' ? '#8fb4ae' : L.hair, .4)); };
  eye(25); eye(36); R(p, 33, 28, 1, 6, dk(L.skin, .25)); R(p, 31, 34, 4, 1, dk(L.skin, .35)); R(p, 29, 38, 7, 1, L.lips || dk(L.skin, .5)); if (L.lips) R(p, 30, 39, 5, 1, lt(L.lips, .2));
  if (L.scar) for (let i = 0; i < 9; i++) R(p, 37 + i * .4, 21 + i * 1.5, 1, 2, '#8a3a2c');
  if (L.beard) { el(p, 32, 41, 10 + W / 2, 5, L.beard); R(p, 28, 36, 9, 2, L.beard); R(p, 29, 39, 6, 1, dk(L.skin, .5)); }
  if (L.mask) { R(p, 21, 32, 23, 9, L.mask); el(p, 32, 39, 10, 5, L.mask); R(p, 24, 35, 6, 1, L.acc); R(p, 35, 35, 6, 1, L.acc); }
  if (L.visor) { R(p, 20 - W / 2, 24, 26 + W, 7, '#0b1116'); R(p, 22, 26, 22, 3, L.visor); R(p, 24, 26, 6, 1, '#fff'); }
  if (L.glasses) { p.strokeStyle = L.glasses; p.strokeRect(23.5, 24.5, 9, 7); p.strokeRect(34.5, 24.5, 9, 7); R(p, 33, 27, 2, 1, L.glasses); R(p, 25, 25, 3, 1, '#fff'); R(p, 36, 25, 3, 1, '#fff'); }
  const h = L.hair, H2 = lt(h, .25);
  if (['crop', 'slick', 'bun', 'long', 'bob'].includes(L.hs)) {
    for (let j = 0; j < 12; j++) { const w = Math.round(14 * Math.sqrt(1 - ((11 - j) / 12) ** 2)) + 1; R(p, 32 - w, 9 + j, w * 2 + 1, 1, h); }
    R(p, 18, 18, 4, L.hs == 'long' ? 34 : L.hs == 'bob' ? 24 : 9, h); R(p, 43, 18, 4, L.hs == 'long' ? 34 : L.hs == 'bob' ? 24 : 8, h); for (let i = 0; i < 9; i++) R(p, 34 + i, 11 + i * .5, 2, 1, H2);
    if (L.hs == 'crop') for (let i = 0; i < 6; i++) { R(p, 20 + i * 4, 19, 4 - i % 2, 2 + i * 5 % 4, h); R(p, 20 + i * 4, 6 + i % 2, 3, 4, h); }
    if (L.hs == 'long') for (let i = 0; i < 8; i++) R(p, 22 + i, 20, 1, 6 - i * .6, h);
    if (L.hs == 'bob') R(p, 21, 19, 23, 4, h); if (L.hs == 'bun') for (let i = 0; i < 12; i++) R(p, 32 + i, 19 + i * .3, 1, 2, h);
  }
  if (L.hs == 'mohawk') { for (let i = 0; i < 12; i++) R(p, 26 + i, 3 + Math.abs(i - 5) * .7, 1, 13, i > 8 ? H2 : h); R(p, 20, 16, 2, 8, h); R(p, 43, 16, 2, 8, h); }
  if (L.hs == 'hood') { for (let j = 0; j < 14; j++) { const w = Math.round(18 * Math.sqrt(1 - ((13 - j) / 14) ** 2)); R(p, 32 - w, 4 + j, w * 2 + 1, 1, L.coat); } R(p, 14, 18, 6, 28, L.coat); R(p, 45, 18, 5, 28, L.coat); R(p, 49, 18, 1, 26, lt(L.coat, .5)); for (let i = 0; i < 5; i++) R(p, 24 + i * 3, 17, 2, 3 + i % 3, h); }
  if (L.hs == 'bald') { R(p, 35, 14, 6, 2, lt(L.skin, .45)); if (L.beard) { R(p, 18, 20, 3, 7, h); R(p, 44, 20, 3, 7, h); } }
  if (L.choker) R(p, 27, 45, 11, 2, L.choker);
  if (id == 'me') { R(p, 20, 30, 4, 1, L.acc); R(p, 23, 30, 1, 5, L.acc); R(p, 40, 32, 4, 1, L.acc); }
  c.drawImage(a, 0, 0); if (L.ghost) for (let j = 0; j < 64; j += 3) { c.fillStyle = 'rgba(4,20,30,.28)'; c.fillRect(0, j, 64, 1); }
  return PCACHE[id] = cv;
}
