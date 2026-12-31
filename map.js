// 借忆之城：城市地图、图标、居民长相
// ---------- 图标：10×10 点阵，# 主色，o 亮色，x 暗色 ----------
const ICO = {
  knife: '.......oo.|......o##|.....o##.|....o##..|...o##...|..x##....|.xx#.....|xxx......|xx.......|..........',
  katana: '.........o|........o#|.......o#.|......o#..|.....o#...|....o#....|.x.o#.....|..x#......|.x.x......|x.........',
  saw: '..........|..........|xx.#o#o#o#|xxx#######|xxxx######|xxx#######|xx.#o#o#o#|x.........|xx........|..........',
  fist: '..........|.oo.oo.o..|.##.##.##.|.##.##.##.|.########.|x########.|x#######..|.xxxxxx...|..xxxx....|..........',
  pistol: '..........|..........|oooooooo#.|##########|########..|.xx#x.....|.xx.......|xxx.......|xx........|..........',
  smg: '..........|....x.....|oooooooooo|######x###|x######...|x..#.xx...|...#..x...|...##.....|...##.....|..........',
  rifle: '..........|...xxx....|....x.....|ooooooooo#|xx######..|xxx##.x...|xx.##.....|x..#......|..........|..........',
  cross: '....##....|....##....|..oooooo..|..o####o..|####xx####|####xx####|..o####o..|..oooooo..|....##....|....##....',
  helmet: '..........|...oooo...|..o#####..|.o#######.|.########.|.#oooooox.|.#ooooox..|.########.|..######..|..........',
  coat: '..#o..o#..|.###oo###.|####xx####|##.#xx#.##|##.#xx#.##|##.#xx#.##|...#xx#...|...#xx#...|..##xx##..|..........',
  glove: '..o.o.o...|..#.#.#...|..#.#.#.o.|..#####.#.|..#######.|..######..|..#####...|...xxxx...|...oooo...|..........',
  pants: '..oooooo..|..######..|..######..|..##xx##..|..##..##..|..##..##..|..##..##..|..##..##..|..xx..xx..|..........',
  boot: '..........|...ooo....|...###....|...###....|...###....|...####...|...######.|..#######.|..xxxxxxx.|..........',
  cloak: '...oooo...|..o####o..|..#xxxx#..|..##xx##..|.########.|.########.|.###..###.|.##....##.|.#......#.|..........',
  metal: '..........|..........|...oooooo.|..o#####x.|.o#####xx.|.######xx.|.######x..|.xxxxxx...|..........|..........',
  wire: '..oooo....|.#....#...|#..oo..#..|#.#..#.#..|#.#..#.#..|.#.##..#..|..#...##..|...###.#..|.......#..|.......xx.',
  chipm: '...#.#.#..|..ooooooo.|.#o#####o#|..o#xxx#o.|.#o#xxx#o#|..o#xxx#o.|.#o#####o#|..ooooooo.|...#.#.#..|..........',
  neuro: '....#.....|.#..#..#..|..#.#.#...|...ooo....|.##oxo##..|...ooo....|..#.#.#...|.#..#..#..|....#.....|..........',
  poly: '..........|...oooo...|..o####o..|.o##xx##o.|.o#x..x#o.|.o#x..x#o.|.o##xx##o.|..o####o..|...oooo...|..........',
  optic: '..........|...oooo...|.oo####oo.|o###oo###o|##o#xx#o##|##o#xx#o##|x###oo###x|.xx####xx.|...xxxx...|..........',
  power: '...xxxx...|..oooooo..|..######..|..###o##..|..##oo##..|..#oooo#..|..##oo##..|..##o###..|..######..|..xxxxxx..',
  chem: '....xx....|...oooo...|....##....|....##....|...#..#...|..#....#..|..#ooo.#..|.########.|.########.|..xxxxxx..',
  cloth: '..........|.oooooooo.|.#x#x#x##.|.x#x#x#x#.|.#x#x#x##.|.x#x#x#x#.|.#x#x#x##.|.oooooooo.|..x..x..x.|..........',
  gear: '....##....|.#.####.#.|.########.|..##oo##..|###o..o###|###o..o###|..##oo##..|.########.|.#.####.#.|....##....',
  bio: '......ooo.|...oo####.|..o##x###.|.o##x####.|.##x####..|.#x####...|.x####....|x.........|x.........|..........',
  memo: '..........|.oooooooo.|.o######o.|.o#xx###o.|.o#xx#o#o.|.o###ooo#.|.oooooooo.|.oooooooo.|..........|..........',
  sound: '......#...|.....##.o.|...oo##..o|.oo####o.o|.######o.o|.######o.o|.xx####o.o|...xx##..o|.....##.o.|......#...',
  ore: '..........|....oo....|...o##o...|..o###xo..|.o###xxx..|.###xxxxx.|.##xxxxxx.|..xxxxxx..|..........|..........',
  bowl: '...o..o...|....o..o..|...o..o...|..........|oooooooooo|##########|.########.|..xxxxxx..|...xxxx...|..........',
  can: '...oooo...|..######..|..#oo###..|..#oo###..|..xxxxxx..|..xx##xx..|..xxxxxx..|..#oo###..|..######..|...xxxx...',
  spray: '...xx.....|..oooo.o.o|...##.....|..####..o.|..####....|..#oo#....|..oooo....|..#oo#....|..####....|..xxxx....',
  cup: '..........|.oooooo...|.######xx.|.######.x.|.######.x.|.######xx.|.######...|..####....|.xxxxxx...|..........',
  vase: '...oooo...|....##....|....##....|...####...|..#o####..|.#o##x###.|.########.|..######..|...####...|...xxxx...',
  crate: '..........|.oooooooo.|.#x####x#.|.##x##x##.|.###xx###.|.###xx###.|.##x##x##.|.#x####x#.|.xxxxxxxx.|..........',
  key: '..........|.ooo......|o#.#o.....|o...oooooo|o#.#o##.#.|.ooo..#.#.|..........|..........|..........|..........',
  tag: '....ooooo.|...o#####.|..o###..#.|.o####..#.|o########.|#######x..|.#####x...|..###x....|...#x.....|..........',
  brief: '..........|...oooo...|...#..#...|oooooooooo|##########|####oo####|xxxxooxxxx|##########|##########|..........',
  house: '....oo....|...o##o...|..o####o..|.o######o.|o########o|.########.|.##xx#oo#.|.##xx#oo#.|.##xx####.|..........',
  chart: '.........o|........o.|..o....o..|.o.o..o...|o...oo....|..........|#...#...#.|#.#.#.#.#.|#.#.#.#.#.|xxxxxxxxxx',
  skull: '..oooooo..|.o######o.|.########.|.#xx##xx#.|.#xx##xx#.|.###xx###.|..######..|..#x##x#..|..#x##x#..|..........',
  dice: '..........|.oooooooo.|.#x####x#.|.########.|.###xx###.|.###xx###.|.########.|.#x####x#.|.xxxxxxxx.|..........',
  arm: '.ooo......|.###o.....|..x##o....|...x##....|..x##x....|.x##x..#.#|.##x..##.#|.###o####.|..######..|..........',
  book: '..........|.ooo..ooo.|o###oo###o|o#x#oo#x#o|o###oo###o|o#x#oo#x#o|o###oo###o|xxxxooxxxx|....xx....|..........',
  flag: 'xx........|xxoooo....|xx####ooo.|xx#######.|xx#####...|xx#######.|xx########|xx........|xx........|xx........',
  train: '..oooooo..|.########.|.#oo##oo#.|.#oo##oo#.|.########.|.########.|.#x####x#.|.########.|..x....x..|.x......x.',
  bars: 'oooooooooo|.#.#..#.#.|.#.#..#.#.|.#.#..#.#.|.#.#..#.#.|.#.#..#.#.|.#.#..#.#.|.#.#..#.#.|xxxxxxxxxx|..........',
  mapi: '....oo....|..oo##oo..|oo######oo|.xoo##oox.|.#.xoox.#.|.#x.xx.x#.|.##x..x##.|...##.##..|....##....|..........',
  bolt: '......oo..|.....o#...|....o#....|...o##....|..o######.|.oooo##...|....##....|....#.....|...#......|..x.......',
  folks: '..........|..oo...oo.|.o##o.o##o|.o##o.o##o|..##...##.|.####.####|##########|##########|x###xx###x|..........',
  bag: '...oooo...|...#..#...|.oooooooo.|.########.|o########o|####oo####|####oo####|##########|xxxxxxxxxx|..........',
  id: '..........|oooooooooo|##########|#oo###xxx#|#oo#######|#oo###xxx#|oooo######|oooo##xxx#|##########|..........',
  star: '....oo....|....##....|...o##o...|oooo##oooo|.########.|..######..|..######..|.###..###.|.#......#.|..........',
  boat: '..........|....o.....|....#o....|....##o...|....###o..|....x.....|ooooxooooo|.########.|..######..|..........',
  chatb: '..........|.oooooooo.|o########o|o#xx##xx#o|o########o|o#xxxx###o|.oooooooo.|..##......|..#.......|..........'
};
const WICO = 'knife katana saw fist pistol smg rifle rifle rifle rifle saw knife'.split(' '), AICO = 'helmet coat glove pants boot cloak'.split(' ');
const icoOf = id => { const i = ITEMS[id]; if (!i) return id; if (i.slot) return i.ki < 12 ? WICO[i.ki] : AICO[i.ki - 12]; return i.mat || (i.use ? { h: 'bowl', e: 'can', n: 'cup', l: 'spray' }[i.use] : i.cur ? 'vase' : i.trade ? 'crate' : { drink: 'can', candy: 'bowl', med: 'spray', key: 'key', scrap: 'gear', chip: 'chipm', nerve: 'neuro', mem: 'memo' }[id]); };
function icon(cv, id, col) { const m = ICO[icoOf(id)] || ICO.crate, b = col || (ITEMS[id]?.g != null ? GCOL[ITEMS[id].g] : '#f6e34a'), c = cv.getContext('2d'); cv.width = cv.height = 10; m.split('|').forEach((l, y) => [...l].forEach((q, x) => { if (q != '.') R(c, x, y, 1, 1, q == '#' ? b : q == 'o' ? mix(b, '#ffffff', .55) : mix(b, '#000000', .5)); })); }

// ---------- 居民长相：由代码和名字推出，每人固定 ----------
const HS = { c: 'crop', s: 'slick', b: 'bun', l: 'long', o: 'bob', m: 'mohawk', h: 'hood', d: 'bald' }, BOTS = ['福米', '七号', '小票', '邮筒', '小喇叭', '零一', '薄胎'];
{
  const SK = ['#efc9ae', '#e0ad88', '#d9a07c', '#c28a63', '#a8714f', '#835538', '#66402c'], HA = ['#101418', '#2a1a14', '#5a2f1c', '#8a4a24', '#d8b25a', '#d8425a', '#ff7a9a', '#2f9aa8', '#5d4ab0', '#e67a2c', '#3f8a5a', '#24324a'], GR = ['#c9cdc4', '#e8efe9', '#9aa3a0', '#7f7a78'],
    CO = ['#c2343c', '#d9722c', '#dcb03a', '#5b8f4a', '#2f8a83', '#2f6f9a', '#4a4f9a', '#7a4596', '#b8467a', '#8a5a3a', '#59656a', '#d8d4c6', '#2a2c38', '#7d8f3c'], AC = ['#49e0d0', '#ffd15c', '#ff5a7a', '#e6ff3d', '#ffffff', '#ff9a4a', '#9ab8ff'], seen = new Set;
  Object.values(FOLKS).forEach((p, q) => {
    for (let z = 0; ; z++) {
      const h = n => hash(q * 131 + n * 977 + z * 50021), at = (a, n) => a[h(n) * a.length | 0], old = p.code[0] < 'a', s = HS[p.code[0].toLowerCase()], coat = at(CO, 1), acc = at(AC, 2), skin = at(SK, 3), hair = at(old ? GR : HA, 4), fem = 'blo'.includes(p.code[0].toLowerCase()), bot = BOTS.includes(p.n), k = [s, coat, skin, hair].join();
      if (seen.has(k) && z < 20) continue; seen.add(k);
      LOOK[p.id] = { name: p.n, skin: bot ? '#93a6ac' : skin, hair: bot ? '#5d6f76' : hair, hs: s, coat, coat2: mix(coat, '#000000', .38), pants: mix(coat, '#12141a', .75), acc, eye: bot ? '#7dfff0' : at(['#2a1c14', '#1f4a66', '#3a5a2a', '#5a2a1c'], 5), bg: [mix(coat, '#0c0a10', .74), mix(acc, coat, .45)], ...(bot ? { visor: '#7dfff0' } : h(6) < .2 ? { glasses: acc } : h(6) < .27 ? { scar: 1 } : h(6) < .33 ? { visor: acc } : h(6) < .38 && !old ? { mask: mix(coat, '#000000', .55) } : {}), ...(old && !fem && s != 'hood' && h(7) < .6 ? { beard: hair } : {}), ...(fem && h(8) < .7 && !bot ? { lips: at(['#c2202c', '#b8456a', '#a8483a'], 9) } : {}), ...(h(10) < .2 ? { ear: acc } : {}) };
      break;
    }
  });
}

// ---------- 城市地图 ----------
// 每座城市：天空上下色、水面或地面、地块、墙色、四个街区的灯色、楼高、装饰
const MAPS = {
  home: { bg: ['#1a1030', '#6a2348'], sea: '#1d3350', land: '#2b2734', wall: ['#4a3a55', '#3a4058', '#573a48'], ac: ['#ffb14a', '#45e0d6', '#ff5c8a', '#9dff7a'], h: [18, 52], deco: 'neon' },
  hill: { bg: ['#223c44', '#9fb9a4'], sea: '#7fa39a', land: '#3f6b45', wall: ['#6d5a44', '#58684c', '#7a4f3a'], ac: ['#d6f07a', '#ffc36a', '#9fe0e0', '#ffe9a8'], h: [8, 20], deco: 'tree' },
  reef: { bg: ['#0d3a5a', '#4fb3b8'], sea: '#136a86', land: '#8a6a50', wall: ['#a3583f', '#4a6f7f', '#d0a070'], ac: ['#ffb27a', '#ff7fa0', '#7dffe8', '#ffe37a'], h: [10, 28], deco: 'mast' },
  sand: { bg: ['#7a2f3a', '#f0a25a'], sea: '#c9743f', land: '#d99a58', wall: ['#e0b478', '#b86a44', '#c98a58'], ac: ['#ff5a3c', '#ffe08a', '#fff2b0', '#7fe0c8'], h: [8, 22], deco: 'dome' },
  rust: { bg: ['#2c2320', '#a0522d'], sea: '#54402f', land: '#6b4630', wall: ['#8a4a2a', '#5f5a52', '#a3622f'], ac: ['#ff8a3c', '#7fc8ff', '#ffd94a', '#b6ff4a'], h: [10, 34], deco: 'crane' },
  glass: { bg: ['#174a6a', '#b8e8ea'], sea: '#3f9fb5', land: '#cfe6e4', wall: ['#8fd0dc', '#b5e4e2', '#6fb0c8'], ac: ['#ffb870', '#ffffff', '#5cf0ff', '#d9a8ff'], h: [20, 58], deco: 'dome' },
  pole: { bg: ['#0f2144', '#5a86b0'], sea: '#a9c6dc', land: '#e6f0f5', wall: ['#6f8aa5', '#8fa8bc', '#54708f'], ac: ['#7dffef', '#9ac4ff', '#ff8f9c', '#a5ffb0'], h: [8, 26], deco: 'snow' },
  hang: { bg: ['#d99a6a', '#4a3a5a'], sea: '#7a6a80', land: '#6a5a50', wall: ['#a07050', '#7a6070', '#c09a70'], ac: ['#ffd06a', '#8fe8ff', '#d0a0ff', '#ff8a8a'], h: [10, 26], deco: 'hang' },
  bell: { bg: ['#3a1c3f', '#e07a4a'], sea: '#5f4a3a', land: '#7a5f42', wall: ['#a8743a', '#80503c', '#c79a50'], ac: ['#ffb03a', '#ffe48a', '#ff7a5a', '#b0c8d8'], h: [10, 30], deco: 'dome' },
  salt: { bg: ['#5f7f9f', '#f3d9c0'], sea: '#e6ddd4', land: '#c2bcb6', wall: ['#e8e4de', '#9aa4ac', '#b8705a'], ac: ['#ff9a5a', '#ff8fc0', '#7ad0ff', '#f0e060'], h: [6, 20], deco: 'plane' },
  alga: { bg: ['#0f3f3a', '#7fc06a'], sea: '#1f6a55', land: '#2f7a48', wall: ['#5f9a4a', '#3f7a5f', '#93b05a'], ac: ['#ffb0d0', '#c9a0ff', '#ffe27a', '#8ffff0'], h: [12, 36], deco: 'tree' },
  orbit: { bg: ['#04060e', '#142544'], sea: null, land: '#59627a', wall: ['#cfd6de', '#7f8aa0', '#a8b0c0'], ac: ['#ff9a4a', '#ffd94a', '#8fb8ff', '#ff6d9a'], h: [8, 30], deco: 'sail' }
};
const MW = 380, MH = 262, TW = 24, TH = 12, OX = MW / 2, OY = 84, ZP = [[0, 0], [7.4, 0], [0, 7.4], [7.4, 7.4]], ZN = 6.4;   // 四个地块：上、右、左、下
const iso = (i, j) => [OX + (i - j) * TW / 2, OY + (i + j) * TH / 2];
function slab(c, i, j, w, d, h, wall, o = {}) {   // 等距方块；按列画，保证边缘是硬像素
  const [bx, by] = iso(i, j), y0 = by - h, L = d * TW / 2, W = w * TW / 2, dk = mix(wall, '#0a0812', .5), lt = wall, top = o.top || mix(wall, '#ffffff', .22), x0 = Math.round(bx - L), n = Math.round(L + W);
  for (let q = 0; q <= n; q++) { const u = q < L ? y0 + (L - q) / 2 : y0 + (q - L) / 2, v = q < W ? y0 + L / 2 + q / 2 : y0 + (n - q) / 2 + W / 2 + 0; R(c, x0 + q, u, 1, Math.max(1, v - u), top); }
  const face = (sx, sy, len, dir, col, side) => { for (let q = 0; q < len; q++) { const y = sy + dir * q / 2; R(c, sx + q, y, 1, h + .5, col); if (o.win) for (let v = 4; v < h - 3; v += 5) if (q % 4 > 0 && q % 4 < 3 && q < len - 1 && hash((i * 31 + j * 57 + side * 7 + (q >> 2) * 13 + v * 3) * 10 | 0) < o.win) R(c, sx + q, y + v, 1, 2, o.lit); } };
  const [lx, ly] = iso(i, j + d), [mx, my] = iso(i + w, j + d); face(lx, ly - h, W, 1, dk, 0); face(mx, my - h, L, -1, lt, 1); if (o.edge) for (let q = 0; q < L; q++) R(c, mx + q, my - h - q / 2, 1, 1, o.edge); if (o.edge) for (let q = 0; q < W; q++) R(c, lx + q, ly - h + q / 2, 1, 1, o.edge);
}
function plate(c, z, M, col, t) { const [i, j] = ZP[z]; slab(c, i, j, ZN, ZN, t, col, { top: col }); }
const LAY = {};
function zoneLayer(k, z) {   // 一个街区一张透明图层
  const M = MAPS[k], cv = mk(MW, MH), c = cv.getContext('2d'), [zi, zj] = ZP[z], r = rng(z * 991 + Object.keys(MAPS).indexOf(k) * 77 + 3), a = M.ac[z];
  c.save(); c.translate(0, 5); slab(c, zi, zj, ZN, ZN, 6, mix(M.land, '#0a0812', .35)); c.restore(); plate(c, z, M, M.land, 1); const L = [];
  for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) L.push([x, y]); L.sort((p, q) => p[0] + p[1] - q[0] - q[1]);
  for (const [x, y] of L) {
    const i = zi + .3 + x * 2.05, j = zj + .3 + y * 2.05, mid = x == 1 && y == 1, back = 1.15 - (x + y) * .16, h = Math.round((mid ? M.h[1] : M.h[0] + r() * (M.h[1] - M.h[0]) * .8) * (mid ? 1 : back)), wall = M.wall[r() * 3 | 0], [cx, cy] = iso(i + .85, j + .85), open = !mid && r() < .18;
    if (open) { if (M.deco == 'tree' || M.deco == 'snow' || r() < .5) for (let q = 0; q < 4; q++) tree(c, cx - 9 + q * 6, cy + (q % 2) * 4 - 1, M.deco == 'snow' ? '#dff0f5' : M.deco == 'dome' || M.deco == 'crane' ? '#a08a4a' : '#4f9a58'); else { slab(c, i + .2, j + .2, 1.2, 1.2, 4, mix(a, '#20202a', .5)); } continue; }
    slab(c, i, j, 1.7, 1.7, h, wall, { win: M.deco == 'sail' ? .3 : .42, lit: r() < .7 ? a : '#fff0c0', top: M.deco == 'snow' ? '#f4fafc' : M.deco == 'tree' ? mix('#5fa050', wall, .3) : 0, edge: mid ? a : 0 });
    const ty = cy - h; if (h > 14 && r() < .6 && !mid) { slab(c, i + .3, j + .3, .7, .7, h + 5, mix(wall, '#0a0812', .2)); if (r() < .5) R(c, cx, ty - 12, 1, 9, '#c9c4d0'); }
    if (!mid && r() < .55 && M.deco == 'neon') { const [sx, sy] = iso(i + 1.7, j + 1.7); R(c, sx + 7, sy - h + 2, 4, Math.min(16, h - 4), a); R(c, sx + 8, sy - h + 4, 2, Math.min(12, h - 8), '#fff'); glow(c, sx + 9, sy - h + 9, 15, a, .35); }
    if (mid) landmark(c, k, z, cx, ty, a, M);
  }
  return cv;
}
function tree(c, x, y, g) { R(c, x, y - 2, 1, 4, '#4a3428'); R(c, x - 3, y - 6, 7, 4, mix(g, '#000000', .25)); R(c, x - 2, y - 9, 5, 4, g); R(c, x - 1, y - 11, 3, 2, mix(g, '#ffffff', .3)); }
function ball(c, x, y, q, col) { for (let j = -q; j <= 0; j++) { const w = Math.round(q * Math.sqrt(1 - (j / q) ** 2)); R(c, x - w, y + j, w * 2 + 1, 1, col); R(c, x + w * .2, y + j, w * .5, 1, mix(col, '#ffffff', .4)); } }
function landmark(c, k, z, x, y, a, M) {   // 每座城市的四个地标样式不同
  const d = M.deco; glow(c, x, y - 6, 26, a, .45);
  if (d == 'dome') { ball(c, x, y + 2, 9 - z % 2 * 2, a); R(c, x, y - 14, 1, 8, '#fff'); }
  else if (d == 'mast' || d == 'plane') { if (d == 'plane') { R(c, x - 14, y - 6, 28, 4, '#f4f1ea'); R(c, x + 10, y - 13, 4, 8, a); R(c, x - 4, y - 3, 9, 6, '#c9c6c0'); R(c, x - 12, y - 5, 3, 1, '#2a3a4a'); } else { R(c, x, y - 28, 1, 30, '#4a3428'); for (let q = 0; q < 20; q++) R(c, x + 2, y - 26 + q, q * .7, 1, q % 6 < 3 ? a : '#fff4e0'); } }
  else if (d == 'crane') { R(c, x - 1, y - 28, 3, 30, a); R(c, x - 10, y - 28, 30, 2, a); R(c, x + 16, y - 26, 1, 12, '#ddd'); R(c, x + 13, y - 14, 7, 5, '#c9c4d0'); }
  else if (d == 'tree') { R(c, x - 1, y - 16, 4, 18, '#5a3f2c'); ball(c, x, y - 10, 13, mix(a, '#3f8a4a', .55)); for (let q = 0; q < 7; q++) R(c, x - 9 + q * 3, y - 13 - (q * 5) % 8, 1, 1, '#fff'); }
  else if (d == 'sail') { for (let q = 0; q < 22; q++) R(c, x - 20 + q * .3, y - 26 + q, 40 - q * .6, 1, q % 5 == 4 ? mix(a, '#000000', .4) : a); R(c, x, y - 26, 1, 28, '#fff'); }
  else if (d == 'hang') { for (let q = 0; q < 12; q++) R(c, x - 12 + q, y - 18 + q, 24 - q * 2, 1, q % 4 < 2 ? a : mix(a, '#000000', .3)); R(c, x, y - 34, 1, 18, '#e8d8c0'); }
  else if (d == 'snow') { R(c, x - 1, y - 10, 2, 12, '#c9d6e0'); for (let q = 0; q < 8; q++) R(c, x - 8 + q, y - 18 + q, 16 - q * 2, 1, a); R(c, x, y - 23, 1, 6, '#fff'); }
  else if (z == 0) { R(c, x - 13, y - 13, 26, 11, '#1a1020'); R(c, x - 12, y - 12, 24, 9, a); for (let q = 0; q < 5; q++) R(c, x - 9 + q * 4, y - 10, 2, 5, '#5a2410'); }
  else if (z == 1) { R(c, x - 1, y - 28, 3, 30, a); R(c, x - 16, y - 28, 34, 2, a); R(c, x + 13, y - 26, 1, 10, '#fff'); R(c, x + 10, y - 16, 7, 5, '#ff5c5c'); }
  else if (z == 2) { for (let q = 0; q < 24; q++) { const t = q / 24 * 6.283; R(c, x + Math.cos(t) * 13, y - 13 + Math.sin(t) * 13, 2, 2, q % 3 ? a : '#fff'); } R(c, x - 1, y - 13, 2, 15, a); }
  else { ball(c, x, y + 1, 9, '#22303a'); R(c, x - 5, y - 3, 11, 2, a); R(c, x, y - 20, 1, 12, a); glow(c, x, y - 20, 9, a, .8); }
}
function mapBack(k) {
  const M = MAPS[k], cv = sky(MW, MH, [M.bg[0], mix(M.bg[0], M.bg[1], .5), M.bg[1], M.sea || M.bg[1]]), c = cv.getContext('2d'), r = rng(k.length * 31 + 9);
  if (!M.sea) { for (let i = 0; i < 150; i++) R(c, r() * MW, r() * MH, 1, 1, r() < .3 ? '#fff' : '#7f90b8'); ball(c, 60, MH + 40, 110, '#2f6fae'); return cv; }
  skyline(c, MW, 74, r, { col: mix(M.bg[0], M.bg[1], .35), col2: mix(M.bg[0], M.bg[1], .25), lit: M.ac[0], w: [14, 22], h: M.deco == 'neon' || M.deco == 'dome' ? [18, 40] : [5, 14], win: .12 });
  for (let y = 74; y < MH; y++) { const t = (y - 74) / (MH - 74); R(c, 0, y, MW, 1, mix(M.sea, mix(M.sea, '#0a0812', .45), t)); } for (let i = 0; i < 130; i++) { const y = 78 + r() * (MH - 80); R(c, r() * MW, y, 4 + r() * 16, 1, mix(M.sea, '#ffffff', .14 + r() * .12)); }
  return cv;
}
function drawMap(cv, t = 0) {
  const k = cv.dataset.k, z = +cv.dataset.z, M = MAPS[k], c = cv.getContext('2d'), Q = LAY[k] ||= { b: mapBack(k), z: [0, 1, 2, 3].map(z => zoneLayer(k, z)) }; if (cv.width != MW) { cv.width = MW; cv.height = MH; }
  c.drawImage(Q.b, 0, 0); if (Q.s != z) { Q.s = z; Q.o = [0, 1, 2, 3].map(q => { const o = mk(MW, MH), x = o.getContext('2d'); x.drawImage(Q.z[q], 0, 0); if (q != z) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(14,9,20,.42)'; x.fillRect(0, 0, MW, MH); } return o; }); }
  // 桥面与车流
  const road = mix(M.land, '#0a0812', .55); for (const [i, j, w, d] of [[6.4, 2.6, 1, 1.2], [2.6, 6.4, 1.2, 1], [6.4, 10, 1, 1.2], [10, 6.4, 1.2, 1]]) slab(c, i, j, w, d, 1, road);
  c.drawImage(Q.o[0], 0, 0); c.drawImage(Q.o[1], 0, 0); c.drawImage(Q.o[2], 0, 0); c.drawImage(Q.o[3], 0, 0);
  for (let q = 0; q < 9; q++) { const u = (t * .05 * (1 + q % 3 * .4) + q * .137) % 1, y = 40 + q * 9 % 38, x = q % 2 ? u * (MW + 40) - 20 : MW + 20 - u * (MW + 40); R(c, x, y + Math.sin(u * 9) * 2, 4, 1, '#fff'); R(c, x + (q % 2 ? -5 : 4), y + Math.sin(u * 9) * 2, 5, 1, M.ac[q % 4]); }
  if (M.deco == 'neon' && !calm) { c.fillStyle = 'rgba(190,220,240,.3)'; for (let q = 0; q < 70; q++) { const y = (q * 53 + t * 170) % MH; c.fillRect((q * 97 + 400 - y * .2) % MW | 0, y | 0, 1, 5); } }
  if (M.deco == 'snow') { c.fillStyle = '#ffffffb0'; for (let q = 0; q < 60; q++) c.fillRect((q * 83 + Math.sin(t + q) * 6 + MW) % MW | 0, (q * 47 + t * 14) % MH | 0, 1, 1); }
}
const ZPOS = [0, 1, 2, 3].map(z => { const [x, y] = iso(ZP[z][0] + ZN / 2, ZP[z][1] + ZN / 2); return [x / MW * 100, y / MH * 100]; });
