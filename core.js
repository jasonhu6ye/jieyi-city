// 借忆之城：放置战斗与成长规则（不涉及画面，可单独测试）
const JOBS = {
  blade: { name: '街头武士', desc: '血厚，攻击会溅射身后的敌人', atk: 1, hp: 1.4, spd: 1.2, crit: 5, splash: .4, sk: ['slash', 'roar', 'serum'] },
  shot: { name: '夜行枪手', desc: '射速快，暴击高', atk: .9, hp: 1, spd: 1.7, crit: 18, splash: 0, sk: ['barrage', 'smoke', 'exec'] },
  hack: { name: '网行者', desc: '骇入会跳到第二个目标，能瘫痪敌人', atk: 1.1, hp: .95, spd: 1.2, crit: 8, splash: .65, sk: ['surge', 'worm', 'freeze'] }
};
const SKILLS = {
  slash: { name: '断潮斩', cd: 10, desc: '对全体造成 5 倍攻击' }, roar: { name: '战吼', cd: 24, desc: '6 秒内攻击 +60%' }, serum: { name: '血清', cd: 30, desc: '恢复 40% 生命', heal: 1 },
  barrage: { name: '弹幕', cd: 9, desc: '射出 8 发子弹' }, smoke: { name: '烟幕', cd: 24, desc: '5 秒内闪避一切攻击', heal: 1 }, exec: { name: '处决', cd: 20, desc: '对单体造成 9 倍攻击' },
  surge: { name: '过载', cd: 11, desc: '全体 4 倍攻击，瘫痪 1.5 秒' }, worm: { name: '蚀码', cd: 16, desc: '全体持续掉血 8 秒' }, freeze: { name: '强制重启', cd: 28, desc: '全体瘫痪 4 秒', heal: 1 }
};
const UPS = {
  atk: { name: '武器改装', base: 12, g: 1.13, tip: n => `攻击 ${fmt(upVal(n, 8, 4))}` },
  hp: { name: '皮下装甲', base: 12, g: 1.13, tip: n => `生命 ${fmt(upVal(n, 70, 26))}` },
  spd: { name: '神经加速', base: 120, g: 1.55, max: 25, tip: n => `攻速 +${n * 4}%` },
  crit: { name: '义眼校准', base: 90, g: 1.5, max: 30, tip: n => `暴击伤害 +${n * 8}%` },
  luck: { name: '黑市人脉', base: 150, g: 1.6, max: 30, tip: n => `赏金 +${n * 6}%` }
};
const upVal = (n, a, b) => (a + b * n) * Math.pow(2, Math.floor(n / 15));   // 每 15 级翻倍
const RAR = [{ n: '普通', c: '#aab8b6', m: 1, w: 60 }, { n: '精良', c: '#6fe08a', m: 1.45, w: 26 }, { n: '稀有', c: '#5cc8ff', m: 2.1, w: 10 }, { n: '史诗', c: '#ff6fa8', m: 3.1, w: 3.3 }, { n: '传说', c: '#ffd23d', m: 4.8, w: .7 }];
const SLOT = {
  wp: { n: '武器', s: 'atk', k: ['旧左轮', '震动短刀', '蜂鸟冲锋枪', '断潮热刃', '白鹭磁轨枪', '无声太刀'] },
  skin: { n: '护甲', s: 'hp', k: ['胶皮雨衣', '编织甲', '石墨真皮', '防弹风衣', '陶瓷脊甲', '鲛皮外骨骼'] },
  eye: { n: '义眼', s: 'critd', k: ['二手义眼', '猎隼', '解析之瞳', '夜枭', '重瞳', '千里镜'] },
  arm: { n: '义臂', s: 'cash', k: ['旧夹钳', '液压右臂', '稳定腕架', '扒手三指', '蜘蛛手', '鎏金掌'] }
};
const SNAME = { atk: '攻击', hp: '生命', critd: '暴击伤害', cash: '赏金' };
const ZONES = {
  street: { name: '雨棚街', base: 0, need: 5, foes: ['thug', 'gun'], boss: ['door', '收数人阿彪'], sub: '底层居民区，面档和借忆典当铺挤在一起' },
  dock: { name: '沉塘码头', base: 6, need: 6, foes: ['thug', 'drone', 'hound'], boss: ['hound', '双头铁獒'], sub: '走私船和无人货柜，雾里有狗叫' },
  market: { name: '不夜里', base: 13, need: 7, foes: ['gun', 'thug', 'drone'], boss: ['door', '石头'], sub: '灯笼、改装铺和卖别人回忆的夜市' },
  well: { name: '旧网深井', base: 21, need: 8, foes: ['drone', 'hound', 'gun'], boss: ['warden', '守井者'], sub: '废弃机房，旧时代的数据还在漏水' },
  tower: { name: '天穹塔', base: 30, need: 9, foes: ['guard', 'drone', 'guard'], boss: ['shen', '沈砚'], sub: '天穹生命总部，白得没有影子' },
  core: { name: '忆海', base: 40, need: 10, foes: ['guard', 'drone', 'thug'], boss: ['sky', '天听'], sub: '全城典当掉的记忆都沉在这里' }
};
const ZK = Object.keys(ZONES);
const FN = { thug: '清道夫', gun: '走私枪手', drone: '巡逻蜂', hound: '铁獒', guard: '天穹卫士' };
const FS = { thug: [1, 1], gun: [.8, 1.25], drone: [.65, 1.1], hound: [1.35, 1.15], guard: [1.5, 1.05] };
const CREW = {
  qin: { name: '老秦', after: 0, base: 40, pw: 3, sk: '战斗中每秒恢复 1% 生命', job: '面档老板' },
  tie: { name: '铁算盘', after: 1, base: 220, pw: 7, sk: '赏金 +20%', job: '军火贩子' },
  bai: { name: '白鸢', after: 1, base: 700, pw: 14, sk: '生命 +25%', job: '地下医生' },
  mian: { name: '眠', after: 2, base: 3000, pw: 38, sk: '技能冷却 -15%', job: '夜店歌手' },
  gui: { name: '灰鸽', after: 3, base: 16000, pw: 110, sk: '掉落率 +40%', job: '隐居黑客' },
  hong: { name: '红姐', after: 4, base: 90000, pw: 330, sk: '攻击 +25%', job: '中间人' }
};
const PERK = { free: { name: '归还', d: '经验 +30%' }, guard: { name: '守夜', d: '生命 +30%' }, deal: { name: '交易', d: '赏金 +30%' } };
const COATS = ['#e6c229', '#e2553f', '#49b8c6', '#e8eeea', '#d8688f', '#5d9a5a'];

function fmt(n) { if (n < 1000) return String(Math.floor(n)); if (n < 1e4) return Math.floor(n).toLocaleString('en-US'); const u = ['', '万', '亿', '兆', '京', '垓', '秭']; let i = 0; while (n >= 1e4 && i < u.length - 1) { n /= 1e4; i++; } return (n < 100 ? n.toFixed(1) : Math.floor(n)) + u[i]; }
const xpNeed = l => 25 * Math.pow(1.19, l - 1) * (1 + l * .2);
function newState(name, job, col) {
  return { v: 2, name, job, col, lvl: 1, xp: 0, cash: 0, chip: 0, echo: 0, rb: 0, up: { atk: 0, hp: 0, spd: 0, crit: 0, luck: 0 }, gear: {}, bag: [], crew: {}, zone: 'street', heat: {}, best: {}, wave: 1, push: true, autoSk: true, story: 0, perk: null, rate: { c: 0, x: 0 }, last: Date.now(), kills: 0, bosses: 0, topD: 0, duel: 0, seen: [], q: [], gid: 1, boss: { e: 0, n: 0, p: 0, got: 0 }, mute: false };
}
const gsum = (S, k) => Object.values(S.gear).reduce((n, g) => n + (g.s == k ? g.v : 0) + (g.a && g.a[0] == k ? g.a[1] : 0), 0);
const crewDps = (S, id) => S.crew[id] ? CREW[id].pw * S.crew[id] * Math.pow(2, Math.floor(S.crew[id] / 10)) : 0;
const crewCost = (S, id) => CREW[id].base * Math.pow(1.13, S.crew[id] || 0);
const upCost = (S, k) => UPS[k].base * Math.pow(UPS[k].g, S.up[k]);
function stats(S, party = 0) {
  const J = JOBS[S.job], lv = 1 + (S.lvl - 1) * .03, ec = 1 + S.echo * .04, P = S.perk, C = S.crew;
  const atk = upVal(S.up.atk, 8, 4) * J.atk * lv * ec * (1 + gsum(S, 'atk') / 100) * (C.hong ? 1.25 : 1) * (1 + party * .08);
  const hp = upVal(S.up.hp, 70, 26) * J.hp * lv * ec * (1 + gsum(S, 'hp') / 100) * (C.bai ? 1.25 : 1) * (P == 'guard' ? 1.3 : 1);
  const spd = J.spd * (1 + S.up.spd * .04), critd = 1.6 + S.up.crit * .08 + gsum(S, 'critd') / 100;
  let crew = 0; for (const k in C) crew += crewDps(S, k); crew *= lv * ec * (1 + party * .08);
  const cash = (1 + S.up.luck * .06) * (1 + gsum(S, 'cash') / 100) * ec * (C.tie ? 1.2 : 1) * (P == 'deal' ? 1.3 : 1);
  const dps = atk * spd * (1 + J.crit / 100 * (critd - 1)) + crew;
  return { atk, hp, spd, crit: J.crit, critd, crew, cash, xp: ec * (P == 'free' ? 1.3 : 1), dps, power: Math.round(dps * 2 + hp * .5), cdr: C.mian ? .85 : 1, drop: C.gui ? 1.4 : 1 };
}
const curHeat = S => S.heat[S.zone] || 1;
const D = S => ZONES[S.zone].base + curHeat(S) - 1;
const unlocked = (S, z) => S.story >= ZK.indexOf(z);

function rollGear(S, d, luck = 0) {
  const ks = Object.keys(SLOT), slot = ks[Math.random() * 4 | 0]; let r = Math.random() * 100, q = 0;
  const w = RAR.map((x, i) => i ? x.w * (1 + luck) : x.w), T = w.reduce((a, b) => a + b); r = Math.random() * T; while (r > w[q]) { r -= w[q]; q++; }
  const v = Math.round((6 + d * 1.8) * RAR[q].m * (.85 + Math.random() * .3)), g = { id: S.gid++, slot, q, lv: d + 1, s: SLOT[slot].s, v, n: SLOT[slot].k[Math.min(5, Math.random() * (1 + d / 7) | 0)] };
  if (q > 1) { const o = Object.keys(SNAME).filter(k => k != g.s); g.a = [o[Math.random() * 3 | 0], Math.round(v * .5)]; } return g;
}
const gscore = g => g ? g.v + (g.a ? g.a[1] : 0) : 0;
const scrap = g => Math.ceil((1 + g.lv * .3) * RAR[g.q].m);
function addGear(S, g) { S.bag.push(g); if (S.bag.length > 40) { S.bag.sort((a, b) => gscore(b) - gscore(a)); S.chip += scrap(S.bag.pop()); } }
function equip(S, id) { const i = S.bag.findIndex(g => g.id == id); if (i < 0) return; const g = S.bag[i], o = S.gear[g.slot]; S.bag.splice(i, 1); if (o) S.bag.push(o); S.gear[g.slot] = g; }
function autoGear(S) { let n = 0; for (const k in SLOT) { const b = S.bag.filter(g => g.slot == k).sort((a, b) => gscore(b) - gscore(a))[0]; if (b && gscore(b) > gscore(S.gear[k])) { equip(S, b.id); n++; } } return n; }
const forgeCost = g => Math.ceil((4 + g.lv * .6) * RAR[g.q].m * Math.pow(1.35, g.f || 0));
function forge(S, k) { const g = S.gear[k]; if (!g || (g.f || 0) >= 10 || S.chip < forgeCost(g)) return false; S.chip -= forgeCost(g); g.f = (g.f || 0) + 1; g.v = Math.round(g.v * 1.1 + 1); return true; }
function buy(S, k, many) { let n = 0; while (n < many && S.up[k] < (UPS[k].max || 1e9) && S.cash >= upCost(S, k)) { S.cash -= upCost(S, k); S.up[k]++; n++; } return n; }
function hire(S, id, many) { let n = 0; while (n < many && S.cash >= crewCost(S, id)) { S.cash -= crewCost(S, id); S.crew[id] = (S.crew[id] || 0) + 1; n++; } return n; }
function gainXp(S, x) { S.xp += x; let u = 0; while (S.xp >= xpNeed(S.lvl)) { S.xp -= xpNeed(S.lvl); S.lvl++; u++; } return u; }
const echoGain = S => S.story >= 4 ? Math.floor(Math.pow(Math.max(0, S.topD - 14) / 4, 1.6)) : 0;
function rebirth(S) { const n = newState(S.name, S.job, S.col); Object.assign(n, { echo: S.echo + echoGain(S), rb: S.rb + 1, perk: S.perk, kills: S.kills, bosses: S.bosses, duel: S.duel, seen: S.seen, best: S.best, boss: S.boss, mute: S.mute, story: 0, told: Math.max(S.told || 0, S.story), gid: S.gid, chip: S.chip, id: S.id }); return n; }

// ---------- 实时战斗 ----------
function newRun(S) { return { ph: 'walk', t: 1, hp: stats(S).hp, foes: [], cd: 0, cds: [0, 0, 0], roar: 0, smoke: 0, worm: 0, fast: 0, acc: { c: 0, x: 0, t: 0 }, crewT: 0 }; }
function spawn(S, F) {
  const Z = ZONES[S.zone], d = D(S), hp = 40 * Math.pow(1.32, d), atk = 4 * Math.pow(1.27, d), boss = S.wave >= 10;
  if (boss) F.foes = [{ art: Z.boss[0], name: Z.boss[1], boss: 1, k: 9, hp: hp * 9, atk: atk * 2.4, cd: 1.6, sp: 1.7 }];
  else { const n = 1 + (Math.random() * Math.min(3, 1.6 + S.wave / 5) | 0); F.foes = Array.from({ length: n }, () => { const a = Z.foes[Math.random() * Z.foes.length | 0], f = FS[a]; return { art: a, name: FN[a], k: 1, hp: hp * f[0], atk: atk * f[1], cd: .6 + Math.random(), sp: 1.5 }; }); }
  F.foes.forEach((e, i) => { e.max = e.hp; e.i = i; e.stun = 0; });
}
function duelRun(F, p) { F.foes = [{ art: 'player', name: p.n, look: p, duel: 1, k: 0, hp: p.hp * 4, max: p.hp * 4, atk: p.dps * .5, cd: 1, sp: 1, i: 0, stun: 0 }]; F.ph = 'fight'; F.duelT = 0; }
function tick(S, F, dt, em, party = 0) {
  const s = stats(S, party); F.acc.t += dt; for (const k of ['roar', 'smoke', 'worm', 'fast']) F[k] = Math.max(0, F[k] - dt);
  for (let i = 0; i < 3; i++) F.cds[i] = Math.max(0, F.cds[i] - dt);
  if (F.ph == 'dead') { F.t -= dt; if (F.t <= 0) { F.ph = 'walk'; F.t = 1; F.hp = s.hp; em('up'); } return; }
  if (F.ph == 'walk') { F.hp = Math.min(s.hp, F.hp + s.hp * .12 * dt); F.t -= dt; if (F.t <= 0) { spawn(S, F); F.ph = 'fight'; em('spawn'); } return; }
  const live = () => F.foes.filter(e => e.hp > 0), atk = s.atk * (F.roar ? 1.6 : 1);
  const hit = (e, v, o = {}) => { if (!e || e.hp <= 0) return; const cr = !o.nc && Math.random() * 100 < s.crit; v *= (.9 + Math.random() * .2) * (cr ? s.critd : 1); e.hp -= v; em('hit', { e, v, cr, by: o.by }); if (e.hp <= 0) kill(e); };
  const kill = e => {
    e.hp = 0; em('die', { e }); if (e.duel) return; S.kills++; const d = D(S), c = 4 * Math.pow(1.17, d) * e.k * s.cash * (.85 + Math.random() * .3), x = 5 * Math.pow(1.13, d) * (e.boss ? 6 : 1) * s.xp;
    S.cash += c; F.acc.c += c; F.acc.x += x; em('cash', { e, v: c }); const u = gainXp(S, x); if (u) { F.hp = stats(S, party).hp; em('level'); }
    if (e.boss || Math.random() < .07 * s.drop) { const g = rollGear(S, d, e.boss ? 1.5 : 0); addGear(S, g); em('drop', { e, g }); }
  };
  const cast = i => {
    const id = JOBS[S.job].sk[i]; if (F.cds[i] > 0 || !live().length) return false; F.cds[i] = SKILLS[id].cd * s.cdr * (F.manual ? 1 : 1.35); em('skill', { id });
    const L = live(); if (id == 'slash') L.forEach(e => hit(e, atk * 5)); if (id == 'roar') F.roar = 6; if (id == 'serum') F.hp = Math.min(s.hp, F.hp + s.hp * .4); if (id == 'barrage') for (let n = 0; n < 8; n++) hit(live()[0], atk * .9); if (id == 'smoke') F.smoke = 5; if (id == 'exec') hit(L[0], atk * 9); if (id == 'surge') L.forEach(e => { hit(e, atk * 4); e.stun = 1.5; }); if (id == 'worm') F.worm = 8; if (id == 'freeze') L.forEach(e => e.stun = 4); return true;
  };
  if (F.want != null) { F.manual = 1; cast(F.want); F.manual = 0; F.want = null; }
  if (S.autoSk) JOBS[S.job].sk.forEach((id, i) => { if (F.cds[i] <= 0 && (!SKILLS[id].heal || F.hp < s.hp * .55)) cast(i); });
  F.cd -= dt * (F.fast ? 1.35 : 1); if (F.cd <= 0) { F.cd = 1 / s.spd; const L = live(); if (L[0]) { em('shot', { e: L[0] }); hit(L[0], atk); if (L[1] && JOBS[S.job].splash) hit(L[1], atk * JOBS[S.job].splash); } }
  F.crewT -= dt; if (F.crewT <= 0) { F.crewT = .8; const L = live(); if (s.crew && L[0] && !L[0].duel) { em('crew', { e: L[0] }); hit(L[0], s.crew * .8, { nc: 1, by: 'crew' }); } if (S.crew.qin) F.hp = Math.min(s.hp, F.hp + s.hp * .008); if (F.worm) live().forEach(e => hit(e, atk * .8, { nc: 1, by: 'worm' })); }
  for (const e of live()) { if (e.stun > 0) { e.stun -= dt; continue; } e.cd -= dt; if (e.cd <= 0) { e.cd = e.sp; em('foe', { e }); if (F.smoke) { em('miss'); continue; } const v = e.atk * (.85 + Math.random() * .3); F.hp -= v; em('hurt', { v }); if (F.hp <= 0) break; } }
  if (F.foes[0]?.duel) { F.duelT += dt; const w = !live().length, l = F.hp <= 0 || F.duelT > 40; if (w || l) { F.ph = 'walk'; F.t = 1.2; F.hp = s.hp; if (w) S.duel += 3; else S.duel = Math.max(0, S.duel - 1); em('duel', { win: w, name: F.foes[0].name }); F.foes = []; } return; }
  if (F.hp <= 0) { F.hp = 0; F.ph = 'dead'; F.t = 2.5; F.foes = []; S.wave = 1; if (curHeat(S) > 1) S.heat[S.zone] = curHeat(S) - 1; S.push = false; em('dead'); return; }
  if (!live().length) {
    F.ph = 'walk'; F.t = .9;
    if (S.wave >= 10) { const h = curHeat(S), Z = ZONES[S.zone]; S.wave = 1; S.bosses++; S.best[S.zone] = Math.max(S.best[S.zone] || 0, h); S.topD = Math.max(S.topD, D(S)); const st = h >= Z.need && S.story == ZK.indexOf(S.zone); if (S.push) S.heat[S.zone] = h + 1; em('clear', { h }); if (st) { S.story++; em('story', { n: S.story }); } }
    else S.wave++;
  }
  if (F.acc.t > 40) { const q = F.acc, m = (a, b) => a ? a * .5 + b * .5 : b; S.rate = { c: m(S.rate.c, q.c / q.t), x: m(S.rate.x, q.x / q.t) }; F.acc = { c: 0, x: 0, t: 0 }; }
}
function offline(S, now) {
  const sec = Math.min(12 * 3600, Math.max(0, (now - S.last) / 1000)); S.last = now; if (sec < 60) return null;
  const r = { sec, c: S.rate.c * sec * .6, x: S.rate.x * sec * .6, g: 0, up: 0 }; S.cash += r.c; r.up = gainXp(S, r.x); r.g = Math.min(12, Math.floor(sec / 900)); for (let i = 0; i < r.g; i++) addGear(S, rollGear(S, D(S))); return r;
}
if (typeof module != 'undefined') module.exports = { JOBS, UPS, CREW, ZONES, ZK, SLOT, fmt, newState, stats, unlocked, buy, hire, upCost, crewCost, autoGear, forge, forgeCost, newRun, tick, offline, D, curHeat, echoGain, rebirth, xpNeed };
