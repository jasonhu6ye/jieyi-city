// 借忆之城：界面、画面与主循环
const $ = id => document.getElementById(id), KEY = 'jieyi-idle-2', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let S = null, F = null, tab = 'up', many = 1, pause = 0, cloud = null, T = 0, last = 0, camX = 0, shake = 0, raid = null, sel = null, evT = 45, curEv = null, bootLast = 0;
const fx = [], act = { me: 0, crew: 0 };

// ---------- 角色外观 ----------
const lookOf = (j, c) => ({ ...LOOK.me, coat: COATS[c] || COATS[0], coat2: mix(COATS[c] || COATS[0], '#000000', .4), bg: ['#22363c', COATS[c] || COATS[0]], ...{ blade: { hs: 'crop' }, shot: { hs: 'hood', hair: '#c9d3cf' }, hack: { hs: 'slick', visor: '#4fe3d8' } }[j] });
function face(j, c) { const k = `p_${j}_${c}`; LOOK[k] ||= lookOf(j, c); return portrait(k); }
const paint = root => root.querySelectorAll('canvas[data-p]').forEach(c => { c.width = c.height = 64; const [j, k] = c.dataset.p.split(','); c.getContext('2d').drawImage(k == null ? portrait(j) : face(j, +k), 0, 0); });

// ---------- 场景 ----------
const cv = $('cv'), g = cv.getContext('2d'); let W = 200, VH = 180, SC = 2, scene = null, sceneId = '';
const SW = { street: 900, dock: 980, market: 920, club: 800, well: 940, tower: 960, core: 960 };
function resize() { const r = $('stage').getBoundingClientRect(), d = devicePixelRatio || 1; if (!r.width) return; const px = Math.max(1, Math.round(Math.max(r.height * d / 215, r.width * d / 460))); SC = px / d; W = Math.ceil(r.width / SC); VH = Math.ceil(r.height / SC); cv.width = W; cv.height = VH; g.imageSmoothingEnabled = false; }
new ResizeObserver(resize).observe($('stage'));
function loadScene() { sceneId = S.zone; scene = ART[sceneId](SW[sceneId], rng(sceneId.length * 77 + 5)); camX = 0; }
const loop = (img, off) => { const w = img.width; let x = -((off % w + w) % w); for (; x < W; x += w) g.drawImage(img, Math.round(x), 0); };
const drops = Array.from({ length: 60 }, () => [Math.random(), Math.random(), .6 + Math.random()]);
const foeX = e => W * .63 + e.i * Math.min(34, W * .14) + (e.boss ? 8 : 0);
const heroX = () => Math.round(W * .3);
function drawMon(e, x, o) {
  const s = e.boss ? (['warden', 'sky'].includes(e.art) ? 1 : 2) : 1; g.save(); g.translate(x, G); g.scale(s, s); if (e.fl > 0) FLASH = '#ffffff';
  if (e.art == 'player') man(g, 0, 0, lookOf(e.look.j, e.look.c), { ...o, dir: -1, pose: e.at > 0 ? 'aim' : '' }); else if (['drone', 'hound', 'warden', 'sky'].includes(e.art)) MON[e.art](g, 0, 0, o); else MON[e.art](g, 0, 0, { ...o, dir: -1, pose: e.at > 0 ? 'aim' : '' });
  FLASH = null; g.restore(); if (e.stun > 0) for (let i = 0; i < 4; i++) R(g, x - 10 + Math.random() * 20, G - 40 + Math.random() * 34, 5, 1, '#4fe3d8');
}
function draw(dt) {
  if (!scene) return; const y0 = 238 - VH, walk = F.ph == 'walk' && !raid && !pause; if (walk) camX += dt * 58;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0a0e10'; g.fillRect(0, 0, W, VH); shake = Math.max(0, shake - dt * 14);
  g.translate(calm ? 0 : Math.round((Math.random() - .5) * shake), -y0);
  if (y0 < 0) { g.fillStyle = '#0a0e10'; g.fillRect(0, y0, W, -y0); }
  loop(scene.S, 0); loop(scene.far, camX * .15);
  if (scene.koi) koi(g, W * .5 - 40 + Math.sin(T * .3) * 24, 84 + Math.sin(T * .7) * 8, T, .9);
  loop(scene.mid, camX * .4); loop(scene.main, camX);
  if (scene.core) for (let i = 0; i < 12; i++) R(g, (i * 53 + T * 9) % W, 30 + (i * 37) % 150, 2, 2, '#d8fff4');
  const hx = heroX(), o = { t: T, walk };
  Net.peers.filter(p => p.z == S.zone).slice(0, 4).forEach((p, i) => { const x = hx - 30 - i * 15; man(g, x, G - 3, lookOf(p.j, p.c), { t: T + i, walk, pose: !walk && Math.sin(T * 5 + i * 2) > .5 ? 'aim' : '' }); });
  Object.keys(S.crew).slice(-3).forEach((k, i) => man(g, hx - 17 - i * 13, G - 1, LOOK[k], { t: T + i * .7, walk, pose: act.crew > 0 && i == (T * 3 | 0) % 3 ? 'aim' : '' }));
  if (F.ph != 'dead') { g.save(); g.translate(hx, G); if (F.fl > 0) FLASH = '#ff5340'; if (F.smoke) g.globalAlpha = .45; man(g, 0, 0, lookOf(S.job, S.col), { ...o, pose: act.me > 0 ? S.job == 'blade' ? 'slash' : 'aim' : '' }); FLASH = null; g.restore(); if (F.roar) for (let i = 0; i < 5; i++) R(g, hx - 9 + Math.random() * 18, G - Math.random() * 46, 1, 5, '#ffe11a'); }
  else R(g, hx - 16, G - 5, 32, 5, lookOf(S.job, S.col).coat);
  if (raid) drawMon({ art: raid.art, boss: 1, fl: raid.fl, i: 0 }, W * .7, o); else for (const e of F.foes) if (e.hp > 0) drawMon(e, foeX(e), o);
  for (let i = fx.length; i--;) {
    const f = fx[i]; f.t += dt; const u = f.t / f.d; if (u >= 1) { fx.splice(i, 1); continue; }
    if (f.k == 'num') { g.globalAlpha = Math.min(1, 2.5 - u * 2.5); g.drawImage(f.img, Math.round(f.x - f.img.tw / 2), Math.round(f.y - u * 20)); g.globalAlpha = 1; }
    if (f.k == 'shot') { const x = f.x + (f.x2 - f.x) * u; R(g, x, f.y, 10, 2, f.c); R(g, x + 7, f.y, 3, 2, '#fff'); }
    if (f.k == 'arc') for (let j = 0; j < 16; j++) R(g, f.x + Math.cos(-1.4 + j * .17 + u) * 20, f.y + Math.sin(-1.4 + j * .17 + u) * 22, 3, 3, j > 11 ? '#fff' : f.c);
    if (f.k == 'bit') { R(g, f.x + f.vx * f.t, f.y + f.vy * f.t + 160 * f.t * f.t, 2, 2, f.c); }
    if (f.k == 'glit') for (let j = 0; j < 6; j++) R(g, f.x - 14 + Math.random() * 28, f.y - 20 + Math.random() * 40, 9, 1, f.c);
  }
  if (!scene.indoor && !calm) { g.fillStyle = 'rgba(200,235,235,.34)'; for (const d of drops) { d[1] += dt * 1.9 * d[2]; if (d[1] > 1) { d[1] = 0; d[0] = Math.random(); } g.fillRect((d[0] * W - d[1] * 24 + W) % W | 0, d[1] * 205 | 0, 1, 7); } }
  g.setTransform(1, 0, 0, 1, 0, 0); const gy = G - y0;             // 湿地面倒影
  for (let j = 0; j < VH - gy; j++) { const sy = gy - 2 - j * 1.8 | 0; if (sy < 0) break; g.drawImage(cv, 0, sy, W, 1, Math.round(Math.sin(j * .9 + T * 3) * (1 + j * .06)), gy + j, W, 1); }
  g.fillStyle = scene.core ? 'rgba(4,7,13,.35)' : 'rgba(8,14,18,.55)'; g.fillRect(0, gy, W, VH - gy); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(0, gy, W, 1);
}
const pop = (x, y, t, c, z = 11) => { if (fx.length < 40) fx.push({ k: 'num', x, y, t: 0, d: .8, img: ptext(t, z, c) }); };
const bits = (x, y, c) => { for (let i = 0; i < 9; i++) fx.push({ k: 'bit', x, y, vx: (Math.random() - .5) * 90, vy: -30 - Math.random() * 60, t: 0, d: .5, c }); };

// ---------- 声音 ----------
let AC = null; function beep(f, d = .06, ty = 'square', v = .03, f2) { if (S?.mute !== false || !AC) return; const o = AC.createOscillator(), a = AC.createGain(), t = AC.currentTime; o.type = ty; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(AC.destination); o.start(); o.stop(t + d); }
let step = 0; setInterval(() => { if (S?.mute !== false || !AC || document.hidden) return; const r = { street: 55, dock: 49, market: 58.3, well: 46.2, tower: 65.4, core: 43.7 }[S.zone], b = [1, 1, 1.5, 1, 1.2, 1, 1.5, 1.78][step % 8]; beep(r * b, .22, 'sawtooth', .025); if (step % 4 == 2) beep(r * [4, 4.8, 6, 7.1][(step >> 2) % 4], .5, 'triangle', .02); step++; }, 230);
function setMute(v) { S.mute = v; if (!v) { AC ||= new (window.AudioContext || webkitAudioContext)(); AC.resume(); } }

// ---------- 战斗事件 → 画面 ----------
let toastN = 0; function toast(t, c) { const p = document.createElement('p'); p.textContent = t; if (c) p.style.borderColor = c; $('toast').append(p); while ($('toast').children.length > 3) $('toast').firstChild.remove(); setTimeout(() => p.remove(), 2600); }
const quest = (k, n = 1) => { for (const q of S.q) if (q.k == k && q.n < q.g) { q.n = Math.min(q.g, q.n + n); if (q.n >= q.g) dot('map'); } };
function em(k, o = {}) {
  const e = o.e, x = e && foeX(e), y = G - (e?.boss ? 46 : 26);
  if (k == 'shot') { act.me = .16; if (S.job == 'blade') fx.push({ k: 'arc', x: x - 8, y, t: 0, d: .16, c: '#ffe11a' }); else fx.push({ k: 'shot', x: heroX() + 22, x2: x, y: G - 28, t: 0, d: .1, c: S.job == 'hack' ? '#4fe3d8' : '#ffe11a' }); beep(S.job == 'hack' ? 720 : 220, .05, 'square', .015, 90); }
  if (k == 'crew') { act.crew = .3; fx.push({ k: 'shot', x: heroX() - 8, x2: x, y: G - 24, t: 0, d: .14, c: '#ff9a5a' }); }
  if (k == 'hit') { e.fl = .06; pop(x + (Math.random() - .5) * 18, y - 24, fmt(o.v), o.cr ? '#ffe11a' : o.by ? '#ffb98a' : '#ffffff', o.cr ? 16 : 11); }
  if (k == 'die') { bits(x, y, '#ff5340'); bits(x, y, '#ffe11a'); if (!e.duel) { quest('kill'); if (e.boss) quest('boss'); } beep(110, .15, 'sawtooth', .03, 40); }
  if (k == 'foe') e.at = .2;
  if (k == 'hurt') { F.fl = .08; pop(heroX(), G - 52, '-' + fmt(o.v), '#ff7a68'); }
  if (k == 'miss') pop(heroX(), G - 52, '闪避', '#4fe3d8');
  if (k == 'skill') { act.me = .4; shake = 5; for (const f of F.foes) if (f.hp > 0) fx.push({ k: S.job == 'hack' ? 'glit' : 'arc', x: foeX(f), y: G - 26, t: 0, d: .4, c: S.job == 'hack' ? '#4fe3d8' : '#ff5340' }); pop(heroX() + 6, G - 62, SKILLS[o.id].name, '#ffe11a', 14); beep(330, .25, 'sawtooth', .03, 880); }
  if (k == 'level') { toast(`升到 ${S.lvl} 级`); beep(520, .3, 'triangle', .05, 1040); }
  if (k == 'drop') { if (o.g.q > 1) toast(`${RAR[o.g.q].n}掉落：${o.g.n}`, RAR[o.g.q].c); const c = S.gear[o.g.slot]; if (gscore(o.g) > gscore(c)) dot('gear'); }
  if (k == 'dead') { toast('你倒下了，已切换为驻守。强化后再推进', '#ff5340'); shake = 8; render(); }
  if (k == 'clear') { toast(`热度 ${o.h} 已清除`); if (tab == 'map') render(); }
  if (k == 'story') chapter(o.n);
  if (k == 'duel') { toast(o.win ? `决斗胜利：${o.name}，积分 +3` : `输给了 ${o.name}`, o.win ? '#ffe11a' : '#ff5340'); render(); }
}

// ---------- 对话 ----------
function talk(lines, opts) {
  return new Promise(done => {
    pause++; const el = $('dlg'); el.hidden = false; let i = -1, typ = 0; const next = () => {
      if (typ) { clearInterval(typ); typ = 0; el.querySelector('p').textContent = lines[i][1]; return ops(); }
      if (++i >= lines.length) { if (opts) { i--; return; } return end(0); }
      const [w, t] = lines[i], L = w && w != 'me' ? LOOK[w] : null;
      el.innerHTML = `<div class="box">${w ? `<canvas data-p="${w == 'me' ? S.job + ',' + S.col : w}"></canvas><h3></h3>` : ''}<p class="${w ? '' : 'n'}"></p></div>`; paint(el); if (w) el.querySelector('h3').textContent = w == 'me' ? S.name : L.name;
      const p = el.querySelector('p'); if (calm) { p.textContent = t; return ops(); } let n = 0; typ = setInterval(() => { p.textContent = t.slice(0, ++n); if (n >= t.length) { clearInterval(typ); typ = 0; ops(); } }, 28);
    };
    const ops = () => { if (!opts || i < lines.length - 1) return; el.firstChild.insertAdjacentHTML('beforeend', `<div class="op">${opts.map((o, k) => `<button class="b" data-o="${k}">${esc(o)}</button>`).join('')}</div>`); };
    const end = v => { el.hidden = true; el.onclick = null; pause--; done(v); };
    el.onclick = ev => { const b = ev.target.closest('[data-o]'); if (b) return end(+b.dataset.o); next(); }; next();
  });
}
async function chapter(n) {
  const z = ZK[n], told = (S.told || 0) >= n;
  if (!told) { await talk(STORY[n]); if (n == 6) { const c = await talk([[N, '你要怎么做？']], FINAL.map(f => f[1])); S.perk = FINAL[c][0]; await talk(FINAL[c][2]); toast(`获得“${PERK[S.perk].name}”：${PERK[S.perk].d}`); } S.told = n; }
  if (z) { S.zone = z; S.wave = 1; S.push = true; F.ph = 'walk'; F.t = 1; loadScene(); toast(`新城区开放：${ZONES[z].name}`); }
  if (Object.values(CREW).some(c => c.after == n)) dot('crew'); render(); save();
}
async function event() {
  const e = curEv; if (!e) return; curEv = null; $('ev').hidden = true; evT = 150 + Math.random() * 120; const i = await talk([[e.who, e.t]], e.o.map(o => o[0])), [t, r] = e.o[i][1](Math.random()), per = Math.max(S.rate.c * 60, 3 * Math.pow(1.17, D(S)) * 8), out = [];
  if (r.cash) { const v = Math.max(-S.cash, r.cash * per); S.cash += v; out.push(`信用点 ${v < 0 ? '-' : '+'}${fmt(Math.abs(v))}`); } if (r.chip) { const v = Math.round(r.chip * (1 + D(S) * .12)); S.chip += v; out.push(`零件 +${v}`); }
  if (r.gear) { const x = rollGear(S, D(S) + 1, r.gear * 3); addGear(S, x); out.push(`${RAR[x.q].n}装备：${x.n}`); dot('gear'); } if (r.buff) { F.fast = r.buff; out.push(`攻速 +35%，持续 ${r.buff} 秒`); }
  await talk([[e.who == 'debt' ? N : e.who, t], [N, out.join('，')]]); quest('event'); render();
}

// ---------- 面板 ----------
const TABS = { up: '强化', gear: '装备', crew: '队伍', map: '城市', net: '联机' }, dots = new Set;
function dot(t) { if (t != tab && !dots.has(t)) { dots.add(t); nav(); } }
function nav() { $('nav').innerHTML = Object.entries(TABS).map(([k, v]) => `<button data-tab="${k}" aria-current="${k == tab}" class="${dots.has(k) ? 'dot' : ''}">${v}</button>`).join(''); }
const manyBar = () => `<div class="seg">${[1, 10, 999].map(n => `<button data-many="${n}" aria-pressed="${many == n}">${n == 999 ? '最大' : '×' + n}</button>`).join('')}</div>`;
const costN = (base, gr, n) => base * (Math.pow(gr, n) - 1) / (gr - 1);
const gline = x => `${SNAME[x.s]} +${x.v}%${x.a ? `，${SNAME[x.a[0]]} +${x.a[1]}%` : ''}`;
const QK = { kill: ['击倒敌人', 80], boss: ['击败首领', 3], cast: ['手动放技能', 12], event: ['处理街头事件', 1] };
function newQuest() { const k = Object.keys(QK).filter(k => !S.q.some(q => q.k == k)); const a = k[Math.random() * k.length | 0]; S.q.push({ k: a, n: 0, g: QK[a][1] }); }
const P = {
  up() {
    const s = stats(S, party()); return `<div class="st"><span>攻击<b>${fmt(s.atk)}</b></span><span>生命<b>${fmt(s.hp)}</b></span><span>每秒伤害<b>${fmt(s.dps)}</b></span></div><div class="bar"><span>${S.rate.c ? `离线每分钟约 ${fmt(S.rate.c * 36)} 信用点` : '打一会儿就能算出离线收益'}</span>${manyBar()}</div>` +
      Object.entries(UPS).map(([k, u]) => { const n = S.up[k], mx = n >= (u.max || 1e9), c = upCost(S, k), q = many == 999 ? 1 : many; return `<div class="row"><div><b>${u.name} ${n} 级</b><small>${u.tip(n)}${mx ? '' : `，下一级 ${u.tip(n + 1).split(' ')[1]}`}</small></div><button class="b" data-buy="${k}" data-cost="${mx ? 1e99 : c}">${mx ? '已满' : `升级<small>${fmt(q == 1 ? c : costN(c, u.g, q))}</small>`}</button></div>`; }).join('') + `<p style="font-size:14px;color:#b4c2bf">武器改装和皮下装甲每满 15 级，效果翻倍。</p>`;
  },
  gear() {
    return `<h2>身上的装备</h2><div class="g4">${Object.keys(SLOT).map(k => { const x = S.gear[k]; return x ? `<button class="slot" data-worn="${k}" style="--q:${RAR[x.q].c}"><b>${x.n}${x.f ? ' +' + x.f : ''}</b>${gline(x)}<small>${SLOT[k].n}，点按强化</small></button>` : `<div class="slot"><b>空</b><small>${SLOT[k].n}</small></div>`; }).join('')}</div>
    <h2>背包 ${S.bag.length}/40</h2><div class="bar"><button class="b" data-do="auto">换上最好的</button><button class="b o" data-do="scrap">拆掉更差的</button></div><div class="g4">${[...S.bag].sort((a, b) => gscore(b) - gscore(a)).map(x => { const up = gscore(x) > gscore(S.gear[x.slot]); return `<button class="slot" data-gear="${x.id}" style="--q:${RAR[x.q].c}"><b>${up ? '▲ ' : ''}${x.n}</b>${gline(x)}<small>${RAR[x.q].n}${SLOT[x.slot].n}</small></button>`; }).join('') || '<p>敌人有几率掉装备，首领必掉。</p>'}</div>`;
  },
  crew() {
    return `<div class="bar"><span>队伍每秒伤害 ${fmt(stats(S).crew)}</span>${manyBar()}</div>` + Object.entries(CREW).map(([k, c]) => { const n = S.crew[k] || 0, ok = S.story >= c.after || n; if (!ok) return `<div class="row"><canvas data-p="${k}" style="filter:brightness(0) opacity(.5)"></canvas><div><b>未结识</b><small>清除${ZONES[ZK[c.after - 1]].name}热度 ${ZONES[ZK[c.after - 1]].need} 后出现</small></div></div>`; const q = many == 999 ? 1 : many, cost = crewCost(S, k); return `<div class="row"><canvas data-p="${k}"></canvas><div><b>${c.name} ${n ? n + ' 级' : ''}</b><small>${c.job}。${c.sk}</small></div><button class="b" data-hire="${k}" data-cost="${cost}">${n ? '升级' : '招募'}<small>${fmt(q == 1 ? cost : costN(cost, 1.13, q))}</small></button></div>`; }).join('');
  },
  map() {
    while (S.q.length < 3) newQuest(); const z = sel || S.zone, Z = ZONES[z], ok = unlocked(S, z), h = S.heat[z] || 1, best = S.best[z] || 0, eg = echoGain(S);
    return `<svg id="map" viewBox="0 0 360 216" role="group" aria-label="临渊市地图"><path d="M0 150Q70 128 96 168T190 196T360 170V216H0Z" fill="#1d5a62"/><path d="M0 162Q70 140 90 178T190 206T360 182" fill="none" stroke="#2f7d86" stroke-width="2"/>${Array.from({ length: 74 }, (_, i) => { const x = (i * 47) % 356, y = (i * 29) % 150; return `<rect x="${x}" y="${y}" width="${7 + i * 5 % 12}" height="${6 + i * 3 % 10}" fill="#173239"/>`; }).join('')}<path d="M62 60L170 92L282 52M170 92L108 142M170 92L252 134L282 52M170 92L176 24L282 52" stroke="#ffe11a" stroke-width="2" stroke-dasharray="5 4" fill="none"/>
    ${Object.entries({ street: [62, 58], dock: [92, 146], market: [172, 90], well: [262, 140], tower: [290, 46], core: [176, 24] }).map(([k, [x, y]]) => { const u = unlocked(S, k), here = k == S.zone; return `<g data-zone="${k}" tabindex="0" role="button" aria-label="${ZONES[k].name}"><path d="M${x - 40} ${y - 17}h80v24l-10 10h-70z" fill="${here ? '#ffe11a' : u ? '#4fe3d8' : '#2b373c'}" stroke="${k == z ? '#fff' : 'none'}" stroke-width="2.5"/><text x="${x}" y="${y + 6}" font-size="18" fill="${u ? '#0a0e10' : '#a9b7b5'}">${ZONES[k].name}</text></g>`; }).join('')}</svg>
    <div class="row" style="margin-top:8px"><div><b>${Z.name}</b><small>${ok ? `${Z.sub}。最高清除热度 ${best}${best < Z.need && ZK.indexOf(z) == S.story ? `，主线需要 ${Z.need}` : ''}` : `先清除${ZONES[ZK[ZK.indexOf(z) - 1]].name}热度 ${ZONES[ZK[ZK.indexOf(z) - 1]].need}`}</small></div>${ok && z != S.zone ? `<button class="b" data-go="${z}">前往</button>` : ''}</div>
    ${z == S.zone ? `<div class="bar"><button class="b o" data-heat="-1" aria-label="降低热度" style="min-width:52px" ${h <= 1 ? 'disabled' : ''}>−</button><span style="text-align:center;font-weight:700">热度 ${h}</span><button class="b o" data-heat="1" aria-label="提高热度" style="min-width:52px" ${h > best ? 'disabled' : ''}>＋</button><div class="seg"><button data-push="1" aria-pressed="${S.push}">推进</button><button data-push="0" aria-pressed="${!S.push}">驻守</button></div></div>` : ''}
    <h2>委托</h2>${S.q.map((q, i) => `<div class="row"><div><b>${QK[q.k][0]} ${q.n}/${q.g}</b><small>报酬：零件和 8 分钟收益</small></div><button class="b" data-quest="${i}" ${q.n < q.g ? 'disabled' : ''}>领取</button></div>`).join('')}
    <h2>换身重来</h2><div class="row"><div><b>回响 ${S.echo}</b><small>每点回响让攻击、生命、收入 +4%。${S.story >= 4 ? `现在换身得 ${eg} 点，等级、强化、装备和队伍清零，零件保留` : '进入天穹塔后开放'}</small></div><button class="b r" data-do="rb" ${eg < 1 ? 'disabled' : ''}>换身</button></div>`;
  },
  net() {
    const r = Net.raid(S), rb = RAIDS[epoch() % 3], left = EPOCH - (Date.now() / 1000 % EPOCH), tries = S.boss.e == epoch() ? 3 - S.boss.n : 3, got = S.boss.e == epoch() ? S.boss.got : 0, tier = Math.floor(r / RAID_HP * 4 + 1e-6), list = {}; for (const p of [...Net.board, ...Net.peers]) if (p.key != Net.id) list[p.key] = p;
    const on = new Set(Net.peers.map(p => p.key)), rank = [...Object.values(list), { ...clean(Net.card(S)), key: 'me' }].sort((a, b) => b.p - a.p).slice(0, 30);
    return `<h2>世界首领：${rb[1]}</h2><div class="pb"><u style="width:${100 - r / RAID_HP * 100}%"></u>${[25, 50, 75].map(x => `<i style="left:${x}%"></i>`).join('')}</div><div class="bar"><span>全服已打掉 ${Math.round(r / RAID_HP * 100)}%，${Math.ceil(left / 60)} 分钟后换下一只</span></div><div class="bar"><button class="b r" data-do="raid" ${tries < 1 || raid || r >= RAID_HP ? 'disabled' : ''}>出战<small>本轮剩 ${tries} 次</small></button><button class="b" data-do="loot" ${tier <= got ? 'disabled' : ''}>领取奖励<small>每 25% 一份</small></button></div>
    <h2>街头频道</h2><div id="chat"></div><form id="cf"><input type="text" id="ci" maxlength="60" placeholder="${Net.room ? '说点什么' : '连上后可以聊天'}" autocomplete="off" aria-label="聊天内容"><button class="b">发送</button></form>
    <h2>战力榜</h2><div class="bar"><span>${Net.on ? `在线 ${Net.peers.length + 1} 人，同城区 ${party()} 人助战，伤害 +${party() * 8}%` : '当前是单机状态。登录 Claude 并从有权限的链接打开，就会自动联机。'}</span></div>${rank.map((p, i) => `<div class="row"><b style="width:26px">${i + 1}</b><canvas data-p="${p.j},${p.c}"></canvas><div><b>${esc(p.n)}${p.key == 'me' ? '（你）' : on.has(p.key) ? ' · 在线' : ''}</b><small>${p.l} 级，战力 ${fmt(p.p)}，决斗 ${p.duel}</small></div>${p.key == 'me' ? '' : `<button class="b o" data-duel="${esc(p.key)}">决斗</button>`}</div>`).join('')}`;
  }
};
const party = () => Math.min(4, Net.peers.filter(p => S && p.z == S.zone).length);
function render() { if (!S) return; const m = $('pane'), y = m.scrollTop, ci = $('ci'), v = ci?.value, foc = document.activeElement == ci && ci; m.innerHTML = P[tab](); paint(m); m.scrollTop = y; if (tab == 'net') { chat(); if (v) $('ci').value = v; if (foc) $('ci').focus(); $('cf').onsubmit = e => { e.preventDefault(); if (Net.room) { Net.say(S, $('ci').value); $('ci').value = ''; } else toast('还没有连上其他玩家'); }; } afford(); }
function chat() { const c = $('chat'); if (!c) return; c.replaceChildren(...Net.chat.map(m => { const p = document.createElement('p'), b = document.createElement('b'); if (m.me) p.className = 'me'; b.textContent = m.who + '：'; p.append(b, m.t); return p; })); if (!Net.chat.length) c.textContent = '还没有人说话。'; c.scrollTop = 1e6; }
function afford() { document.querySelectorAll('[data-cost]').forEach(b => b.disabled = S.cash < +b.dataset.cost); }
function modal(html, fn) { pause++; const m = $('modal'); m.innerHTML = `<div class="box">${html}</div>`; m.hidden = false; paint(m); m.onclick = e => { const b = e.target.closest('[data-m]'); if (!b || b.disabled) { fn.tap?.(e); return; } if (fn(b.dataset.m, m) === false) return; m.hidden = true; pause--; }; }
const setPatch = (z, h) => { S.zone = z; S.heat[z] = Math.max(1, h); S.wave = 1; F.foes = []; F.ph = 'walk'; F.t = 1; if (sceneId != z) loadScene(); Net.push(S); };

$('nav').onclick = e => { const b = e.target.closest('[data-tab]'); if (!b || !S) return; tab = b.dataset.tab; dots.delete(tab); sel = null; nav(); $('pane').scrollTop = 0; render(); };
$('pane').onclick = e => {
  const b = e.target.closest('button,[data-zone]'); if (!b || b.disabled) return; const d = b.dataset, spree = many;
  if (d.many) many = +d.many; else if (d.buy) { if (buy(S, d.buy, spree)) beep(440, .08, 'square', .03, 660); } else if (d.hire) { if (hire(S, d.hire, spree)) beep(440, .08, 'square', .03, 660); }
  else if (d.zone) sel = d.zone; else if (d.go) { setPatch(d.go, S.heat[d.go] || 1); sel = null; } else if (d.heat) setPatch(S.zone, curHeat(S) + +d.heat); else if (d.push) S.push = d.push == '1';
  else if (d.quest) { S.q.splice(+d.quest, 1); const c = Math.round(10 * (1 + D(S) * .12)), v = Math.max(S.rate.c * 480, 60 * Math.pow(1.17, D(S))); S.chip += c; S.cash += v; toast(`零件 +${c}，信用点 +${fmt(v)}`); }
  else if (d.worn) { const x = S.gear[d.worn], full = (x.f || 0) >= 10; modal(`<h2>${x.n}${x.f ? ' +' + x.f : ''}</h2><p>${gline(x)}</p><p>${full ? '已经强化到顶。' : `强化后主属性提高约 10%，需要 ${forgeCost(x)} 零件，你有 ${fmt(S.chip)}。`}</p><button class="b" data-m="f" ${full || S.chip < forgeCost(x) ? 'disabled' : ''}>强化</button><button class="b o" data-m="x">关闭</button>`, m => { if (m == 'f') forge(S, d.worn); render(); }); return; }
  else if (d.gear) { const x = S.bag.find(q => q.id == d.gear), c = S.gear[x.slot]; modal(`<h2 style="color:${RAR[x.q].c}">${x.n}</h2><p>${RAR[x.q].n}${SLOT[x.slot].n}：${gline(x)}</p><p>身上：${c ? gline(c) : '空'}</p><button class="b" data-m="e">装备</button><button class="b o" data-m="s">拆成 ${scrap(x)} 零件</button><button class="b o" data-m="x">关闭</button>`, m => { if (m == 'e') equip(S, x.id); if (m == 's') { S.bag.splice(S.bag.indexOf(x), 1); S.chip += scrap(x); } render(); }); return; }
  else if (d.do == 'auto') toast(autoGear(S) ? '已换上更好的装备' : '身上的已经最好');
  else if (d.do == 'scrap') { const bad = S.bag.filter(x => gscore(x) <= gscore(S.gear[x.slot])); let n = 0; bad.forEach(x => n += scrap(x)); S.bag = S.bag.filter(x => !bad.includes(x)); S.chip += n; toast(n ? `拆出 ${n} 零件` : '没有更差的装备'); }
  else if (d.do == 'rb') { modal(`<h2>换一副身体</h2><p>你会得到 ${echoGain(S)} 点回响，从雨棚街重新开始。等级、强化、装备、队伍和信用点清零。</p><button class="b r" data-m="y">换身</button><button class="b o" data-m="x">再想想</button>`, m => { if (m == 'y') { S = rebirth(S); F = newRun(S); loadScene(); save(); Net.push(S); } render(); }); return; }
  else if (d.do == 'raid') { startRaid(); return; } else if (d.do == 'loot') { const t = Math.floor(Net.raid(S) / RAID_HP * 4 + 1e-6), n = t - (S.boss.e == epoch() ? S.boss.got : 0); if (S.boss.e != epoch()) S.boss = { e: epoch(), n: 0, p: 0, got: 0 }; S.boss.got = t; const c = Math.round(n * 15 * (1 + D(S) * .12)); S.chip += c; for (let i = 0; i < n; i++) addGear(S, rollGear(S, D(S) + 2, 5)); toast(`零件 +${c}，装备 ×${n}`); dot('gear'); }
  else if (d.duel) { const p = [...Net.peers, ...Net.board].find(q => q.key == d.duel); if (p && !raid) { F.hp = stats(S).hp * 4; duelRun(F, p); toast(`向 ${p.n} 发起决斗`); } } else return;
  render();
};
$('pane').onkeydown = e => { if (e.key == 'Enter' && e.target.dataset?.zone) { sel = e.target.dataset.zone; render(); } };
$('ev').onclick = event;
$('sk').onclick = e => { const b = e.target.closest('button'); if (!b || F.ph != 'fight' || F.cds[b.dataset.s] > 0 || raid) return; F.want = +b.dataset.s; quest('cast'); };
cv.onclick = () => { if (!S || raid || F.ph != 'fight') return; F.cd = Math.max(0, F.cd - .12); };   // 点画面催一枪
$('me').onclick = () => { if (!S) return; modal(`<h2>${esc(S.name)}</h2><p>${JOBS[S.job].name}，${S.lvl} 级。击倒 ${fmt(S.kills)}，首领 ${S.bosses}，换身 ${S.rb} 次。${S.perk ? `结局“${PERK[S.perk].name}”：${PERK[S.perk].d}。` : ''}</p><p>${JOBS[S.job].sk.map(k => `${SKILLS[k].name}：${SKILLS[k].desc}`).join('<br>')}</p><button class="b" data-m="sk">自动放技能：${S.autoSk ? '开' : '关'}</button><button class="b" data-m="mu">声音：${S.mute === false ? '开' : '关'}</button><button class="b o" data-m="cp">复制存档码</button><input type="text" id="code" placeholder="粘贴存档码" aria-label="存档码" style="width:100%;margin-top:7px"><button class="b o" data-m="im">读取存档码</button><p style="margin:10px 0 0;font-size:14px;color:#b4c2bf">${Net.saved ? '存档已同步到云端。' : '存档保存在这台设备的浏览器里，换设备请用存档码。'}</p><button class="b o" data-m="x">关闭</button>`, m => {
  if (m == 'sk') S.autoSk = !S.autoSk; if (m == 'mu') setMute(S.mute === false);
  if (m == 'cp') { const c = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); navigator.clipboard.writeText(c).then(() => toast('存档码已复制')).catch(() => { $('code') && ($('code').value = c); toast('请手动复制输入框里的内容'); }); return false; }
  if (m == 'im') { try { const d = JSON.parse(decodeURIComponent(escape(atob($('code').value.trim())))); if (d.v != 2 || !JOBS[d.job]) throw 0; boot(d); toast('存档已读取'); } catch { toast('存档码无效', '#ff5340'); return false; } }
}); };

// ---------- 世界首领 ----------
function startRaid() {
  const [art, name] = RAIDS[epoch() % 3]; if (S.boss.e != epoch()) S.boss = { e: epoch(), n: 0, p: 0, got: 0 }; if (S.boss.n >= 3) return; S.boss.n++; raid = { art, name, t: 20, hit: 0, n: 0, next: .6, fl: 0, shot: 0 }; $('raid').hidden = false; $('raid').innerHTML = '<p></p>'; $('hud').style.visibility = $('tags').style.visibility = $('loc').style.visibility = 'hidden'; render();
}
$('raid').onpointerdown = e => { const b = e.target.closest('.wk'); if (!b || !raid) return; b.remove(); raid.hit++; raid.fl = .1; shake = 7; bits(W * .7, G - 50, '#ffe11a'); pop(W * .7, G - 86, '破绽', '#ffe11a', 16); beep(600, .12, 'square', .04, 1200); };
function raidTick(dt) {
  const r = raid, el = $('raid'); r.t -= dt; r.fl = Math.max(0, r.fl - dt); r.next -= dt; r.shot -= dt; el.firstChild.textContent = `${r.name}  ${Math.ceil(r.t)} 秒，点中破绽 ${r.hit}`;
  if (r.shot <= 0) { r.shot = .45; act.me = .2; fx.push({ k: 'shot', x: heroX() + 20, x2: W * .66, y: G - 28, t: 0, d: .12, c: '#4fe3d8' }); }
  if (r.next <= 0 && r.t > 1) { r.next = .85; r.n++; const b = document.createElement('button'); b.className = 'wk'; b.setAttribute('aria-label', '破绽'); b.style.left = 48 + Math.random() * 40 + '%'; b.style.top = 34 + Math.random() * 40 + '%'; el.append(b); setTimeout(() => b.remove(), 1150); }
  if (r.t <= 0) { const p = Math.round(200 * Math.log10(stats(S).dps + 10) * (.6 + r.hit / Math.max(1, r.n))); S.boss.p = Math.min(6000, S.boss.p + p); raid = null; el.hidden = true; $('hud').style.visibility = $('tags').style.visibility = $('loc').style.visibility = ''; toast(`造成 ${p} 点首领伤害`); Net.push(S); save(1); render(); }
}

// ---------- 主循环与存档 ----------
let sv = 0, ui = 0, cl = 60, ps = 0;
function save(net) { if (!S) return; S.last = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } if (net) Net.save(S); }
function hud() {
  const s = stats(S, party()); $('cash').textContent = fmt(S.cash); $('chip').textContent = fmt(S.chip); $('nm').textContent = S.name; $('lv').textContent = `${S.lvl} 级 ${JOBS[S.job].name}`; $('xp').firstChild.style.width = S.xp / xpNeed(S.lvl) * 100 + '%';
  $('zn').textContent = ZONES[S.zone].name; $('ht').textContent = `热度 ${curHeat(S)}${S.push ? '' : '，驻守中'}${party() ? `，${party()} 人助战` : ''}`; if ($('wv').children.length != 10) $('wv').innerHTML = '<u></u>'.repeat(10); [...$('wv').children].forEach((u, i) => u.className = i < S.wave ? 'on' : '');
  const mx = s.hp * (F.foes[0]?.duel ? 4 : 1); $('hpb').firstChild.style.width = Math.max(0, F.hp / mx * 100) + '%'; $('hpb').lastChild.textContent = F.ph == 'dead' ? '重启中' : `${fmt(F.hp)} / ${fmt(mx)}`; afford();
}
function skills() { const el = $('sk'), ks = JOBS[S.job].sk; if (el.dataset.j != S.job) { el.dataset.j = S.job; el.innerHTML = ks.map((k, i) => `<button data-s="${i}" aria-label="${SKILLS[k].name}">${SKILLS[k].name[0]}<u></u></button>`).join(''); } ks.forEach((k, i) => { const b = el.children[i], c = F.cds[i]; b.className = c > 0 ? 'cd' : ''; b.lastChild.style.height = Math.min(100, c / SKILLS[k].cd * 100) + '%'; }); }
function tags() { const el = $('tags'), L = F.foes.filter(e => e.hp > 0); while (el.children.length < L.length) el.insertAdjacentHTML('beforeend', '<div><span></span><i><u></u></i></div>'); while (el.children.length > L.length) el.lastChild.remove(); L.forEach((e, i) => { const d = el.children[i], tall = e.art == 'warden' || e.art == 'sky' ? 112 : e.boss ? 90 : 48; d.style.left = foeX(e) * SC + 'px'; d.style.top = Math.max(4, (G - 238 + VH - tall) * SC - 22) + 'px'; d.style.width = L.length > 1 ? '46px' : ''; d.style.marginLeft = L.length > 1 ? '-23px' : ''; d.firstChild.textContent = L.length > 1 ? '' : e.name; d.lastChild.firstChild.style.width = e.hp / e.max * 100 + '%'; }); }
function away(gap) { S.last = Date.now() - gap; const r = offline(S, Date.now()); if (!r) return; if (r.g) dot('gear'); if ($('modal').hidden && $('dlg').hidden) modal(`<h2>欢迎回来</h2><p>你离开了 ${r.sec >= 3600 ? Math.floor(r.sec / 3600) + ' 小时 ' : ''}${Math.floor(r.sec % 3600 / 60)} 分钟，队伍没闲着。</p><p>信用点 +${fmt(r.c)}<br>经验 +${fmt(r.x)}${r.up ? `，升了 ${r.up} 级` : ''}<br>装备 ×${r.g}</p><button class="b" data-m="x">收下</button>`, () => render()); }
function frame(t) {
  requestAnimationFrame(frame); let real = (t - last) / 1000; last = t; if (!S || !F) return; if (real > 60) { away(real * 1000); real = .1; } const dt = Math.min(.1, real); T += dt;
  if (!pause) { if (raid) raidTick(dt); else for (let k = Math.min(real, 60); k > 0; k -= .1) { tick(S, F, Math.min(.1, k), em, party()); if (pause) break; } evT -= dt; if (evT <= 0 && !curEv && !raid) { curEv = EVENTS[Math.random() * (S.story ? 8 : 4) | 0]; $('ev').hidden = false; } }
  for (const e of F.foes) { e.fl = Math.max(0, (e.fl || 0) - dt); e.at = Math.max(0, (e.at || 0) - dt); } F.fl = Math.max(0, (F.fl || 0) - dt); act.me -= dt; act.crew -= dt; draw(dt); if (!raid) tags();
  if ((ui += dt) > .2) { ui = 0; hud(); skills(); } if ((sv += dt) > 5) { sv = 0; save(); if (tab == 'up' || tab == 'crew') render(); } if ((ps += dt) > 12) { ps = 0; Net.push(S); if (tab == 'net' && document.activeElement?.id != 'ci') render(); } if ((cl -= dt) < 0) { cl = 120; save(1); }
}
async function boot(d) { S = { ...newState(d.name, d.job, d.col), ...d }; F = newRun(S); if (!ZONES[S.zone]) S.zone = 'street'; loadScene(); $('face').getContext('2d').drawImage(face(S.job, S.col), 0, 0); $('sk').dataset.j = ''; const gap = Date.now() - S.last; if (gap > 6e4) away(gap); nav(); render(); hud(); Net.push(S); }
function create() {
  let job = 'blade', col = 0; const view = () => `<h1>借忆之城</h1><p>2089 年，临渊市。在这里，记忆可以拿去典当。你当掉了最重要的那一段。</p><input type="text" id="cn" maxlength="12" placeholder="你的代号" aria-label="代号" autocomplete="off" style="width:100%;margin-bottom:10px"><div class="job">${Object.entries(JOBS).map(([k, j]) => `<button data-j="${k}" aria-pressed="${k == job}"><canvas data-p="${k},${col}"></canvas><span><b>${j.name}</b><small>${j.desc}</small></span></button>`).join('')}</div><div class="sw">${COATS.map((c, i) => `<button data-c="${i}" aria-label="外套颜色 ${i + 1}" aria-pressed="${i == col}" style="background:${c}"></button>`).join('')}</div><button class="b" data-m="go">进城</button>${cloud ? `<button class="b o" data-m="cl">继续云端存档：${esc(cloud.name)}，${cloud.lvl | 0} 级</button>` : ''}`;
  const fn = m => { if (m == 'cl') { boot(cloud); return; } const name = str($('cn').value.trim(), 12) || '拾七'; boot(newState(name, job, col)); setTimeout(async () => { await talk(STORY[0]); toast('点“强化”升级，角色会自己战斗'); save(); }, 50); };
  const redraw = () => { const v = $('cn')?.value, b = $('modal').firstChild; b.innerHTML = view(); paint(b); if (v) $('cn').value = v; };
  fn.tap = e => { const b = e.target.closest('[data-j],[data-c]'); if (!b) return; if (b.dataset.j) job = b.dataset.j; else col = +b.dataset.c; redraw(); }; create.redraw = redraw; modal(view(), fn);
}
function start(hot) {
  if (!window.claude?.use) $('share').hidden = true;
  let d = hot?.S || null; try { const l = JSON.parse(localStorage.getItem(KEY)); if (l?.v == 2 && (!d || l.last > d.last)) d = l; } catch { }
  S = newState('拾七', 'blade', 0); F = newRun(S); loadScene(); const demo = S; nav();
  bootLast = d?.last || 0; if (d) boot(d); else { S = null; $('pane').innerHTML = ''; scene = null; create(); }
  Net.cb = k => { if (k == 'chat') { chat(); if (tab != 'net') dot('net'); } else if ((k == 'peers' || k == 'board') && S && tab == 'net' && document.activeElement?.id != 'ci' && Date.now() - (Net.r || 0) > 1500) { Net.r = Date.now(); render(); } };
  Net.init(() => S, c => { cloud = c; if (!S) create.redraw?.(); else if (c.last > bootLast + 6e4) modal(`<h2>发现云端存档</h2><p>${esc(c.name)}，${c.lvl | 0} 级，换身 ${c.rb | 0} 次。当前是 ${S.lvl} 级。</p><button class="b" data-m="y">用云端存档</button><button class="b o" data-m="x">保留当前</button>`, m => { if (m == 'y') boot(c); }); });
  requestAnimationFrame(t => { last = t; frame(t); });
}
addEventListener('pagehide', () => save()); document.addEventListener('visibilitychange', () => { if (document.hidden) { save(1); } });
window.claude?.hot?.snapshot?.(() => ({ S }));
document.fonts?.load?.('20px "ZCOOL QingKe HuangYou"', '借').then(() => { if (S) loadScene(); }).catch(() => { });
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
