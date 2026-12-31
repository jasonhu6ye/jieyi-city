// 借忆之城：文字网游规则（不涉及画面，可单独测试）。时间一律用毫秒时间戳
if (typeof module != 'undefined') require('./catalog.js'), require('./people.js');
const MIN = 60e3, HR = 3600e3;
const COATS = ['#e6c229', '#e2553f', '#49b8c6', '#e8eeea', '#d8688f', '#5d9a5a'];
const ST = { str: '力量', def: '防御', spd: '速度', dex: '敏捷' };
const ORIGIN = { shot: { name: '跑腿人', d: '速度和敏捷起步更高', st: { spd: 8, dex: 6 } }, blade: { name: '拆解工', d: '力量和防御起步更高', st: { str: 8, def: 6 } }, hack: { name: '掉线黑客', d: '犯罪成功率 +4%，自带 2 枚芯片', st: {} } };
const ITEMS = {
  drink: { n: '蓝电能量饮', d: '精力 +25', p: 400, cd: 90 }, candy: { n: '合成跳跳糖', d: '心情 +60', p: 150, cd: 30 }, med: { n: '医疗喷雾', d: '生命 +40%，住院缩短 20 分钟', p: 250 }, key: { n: '万能解码钥', d: '立刻离开拘留所', p: 900 },
  scrap: { n: '义体零件', d: '改造材料', p: 60 }, chip: { n: '走私芯片', d: '改造材料', p: 320 }, nerve: { n: '神经丝', d: '改造材料', p: 900 }, mem: { n: '记忆碎片', d: '主线与高阶改造材料', p: 2600 }
};
for (const [k, c] of Object.entries(CITY)) if (c.it) ITEMS['t_' + k] = { n: c.it, d: `${c.n}特产，带回临渊卖`, trade: k };
for (const i of Object.values(ITEMS)) i.v ||= (i.p || 0);
Object.assign(ITEMS, GEARS, FOODS, MATS, CURIOS);
const total_ = [GEARS, FOODS, CURIOS].reduce((a, o) => a + Object.keys(o).length, 0) + Object.keys(CITY).length - 1 + 8;
const CRIMES = [
  { n: '翻回收站', c: 2, need: 0, pay: 45, it: 'scrap', ip: .5, jail: 0, ok: ['你翻出一只还在转的旧马达。', '一袋没拆封的假指甲，有人会买。'], no: ['里面只有另一个人，他先来的。'], bad: ['玻璃划开了手掌。'] },
  { n: '扒地铁乘客', c: 3, need: 12, pay: 90, it: 'candy', ip: .15, jail: 6, ok: ['车门关上的一秒，钱包换了主人。', '他在打盹，你比报站声还轻。'], no: ['口袋里只有一张写着“别偷了”的纸条。'], bad: ['对方的义手反扣住了你。'] },
  { n: '倒卖盗版记忆', c: 4, need: 35, pay: 170, it: 'chip', ip: .15, jail: 8, ok: ['客人含着泪付了钱，他以为那是自己的童年。', '三份“海边日落”全部卖空。'], no: ['记忆盘放到一半开始播广告。'], bad: ['买家亮出了版权稽查证。'] },
  { n: '黑进贩卖机', c: 5, need: 80, pay: 260, it: 'drink', ip: .25, jail: 10, ok: ['贩卖机向你道歉，然后吐光了零钱。', '一整排机器同时亮灯，像在鼓掌。'], no: ['它把你加入了会员。'], bad: ['机器放声大喊你的名字。'] },
  { n: '劫下配送无人机', c: 7, need: 160, pay: 420, it: 'chip', ip: .4, jail: 14, ok: ['它乖乖落在天台，货箱还是热的。', '你改了它的家，现在它住在你这儿。'], no: ['里面是一盆多肉，你留下了它。'], bad: ['无人机把你的位置发给了全城。'] },
  { n: '搬空冷链柜', c: 9, need: 300, pay: 750, it: 'nerve', ip: .35, jail: 20, ok: ['柜门结着霜，你在巡逻车转弯前离开。', '船长数错了一箱，你没有提醒他。'], no: ['整柜都是冻鱼，真的鱼。'], bad: ['冷库的门从外面锁上了。'] },
  { n: '清空讨债公司账本', c: 11, need: 520, pay: 1300, it: 'chip', ip: .6, jail: 28, ok: ['三百个人今晚会睡个好觉，你也赚了一笔。', '债务归零，提成归你。'], no: ['备份的备份还有一份备份。'], bad: ['催债程序反过来开始催你。'] },
  { n: '伪造天穹工牌', c: 13, need: 850, pay: 2300, it: 'nerve', ip: .5, jail: 35, ok: ['闸机向你问好，叫的是别人的名字。', '你用假身份领了一份真工资。'], no: ['照片被识别成一只猫。'], bad: ['工牌的主人就排在你后面。'] },
  { n: '夜盗记忆库', c: 16, need: 1300, pay: 4200, it: 'mem', ip: .5, jail: 50, ok: ['你拿走一排抽屉，每一格都在低声说话。', '警报响之前，你已经在喝汤了。'], no: ['所有抽屉都贴着“已赎回”。'], bad: ['一段别人的恐惧钻进了你的接口。'] },
  { n: '让天听眨一次眼', c: 20, need: 2000, pay: 8000, it: 'mem', ip: .9, jail: 70, ok: ['全城的摄像头黑了七秒。那七秒全是你的。', '它看见了你，然后把头转开了。'], no: ['它没有眨眼，它在等你先眨。'], bad: ['每一块屏幕上都是你的脸。'] }
];
const GYMS = [['后巷沙袋', 1, 0], ['码头货柜馆', 1.5, 500], ['夜市拳台', 2.2, 2500], ['深井失重舱', 3.2, 9000], ['天穹理疗部', 4.6, 25000]];   // 名称、倍率、累计精力
const HOUSES = [['胶囊舱', 100, 0], ['隔间公寓', 200, 4000], ['带窗的旧屋', 350, 35000], ['复式工坊', 600, 250000], ['云层公寓', 1000, 1800000]];
const JOBS = { clinic: { n: '白鸢诊所', who: 'bai', pay: 60, d: '住院时间 -25%' }, shop: { n: '铁算盘五金', who: 'tie', pay: 70, d: '黑市买价 -10%' }, club: { n: '蜃楼夜场', who: 'mian', pay: 55, d: '心情上限 +50' }, data: { n: '灰鸽数据行', who: 'gui', pay: 65, d: '犯罪成功率 +4%' } };
const RANK = [['学徒', 1, 0], ['熟手', 1.8, 8], ['主管', 3.5, 40], ['合伙人', 7, 120], ['招牌', 14, 300]];
const EDU = {
  e1: { n: '街头生存课', h: 1, p: 200, d: '犯罪成功率 +5%' }, e2: { n: '肌肉记忆', h: 2, p: 800, d: '训练效果 +10%' }, e3: { n: '账本与人情', h: 4, p: 2500, d: '工资 +25%' }, e4: { n: '呼吸法', h: 6, p: 6000, d: '胆量上限 +5' },
  e5: { n: '急救', h: 8, p: 12000, d: '住院时间 -30%' }, e6: { n: '报关学', h: 12, p: 30000, d: '出行货位 +6，路程 -20%' }, e7: { n: '代谢重写', h: 18, p: 90000, d: '精力上限 +25' }, e8: { n: '近身格斗', h: 24, p: 250000, d: '四项战斗属性 +10%' }
};
const TRIP = Object.fromEntries(Object.entries(CITY).filter(([, c]) => c.m));
const IMP = { arm: { n: '液压手臂', s: 'str', d: m => `力量 +${m * 8}%` }, skin: { n: '石墨真皮', s: 'def', d: m => `防御 +${m * 8}%` }, spine: { n: '加速脊索', s: 'spd', d: m => `速度 +${m * 8}%` }, eye: { n: '夜枭义眼', s: 'dex', d: m => `敏捷 +${m * 8}%` }, port: { n: '深潜接口', d: m => `犯罪成功率 +${m * 2}%` }, heart: { n: '不眠泵', d: m => `精力恢复 +${m * 8}%` } };
const STOCK = { sky: ['天穹生命', 820, .05], sea: ['沉塘航运', 140, .08], noo: ['老秦面业', 36, .04], mem: ['借忆典当', 260, .13], cat: ['招财义猫', 12, .22] };
const NPC = [
  ['n1', '捡瓶子的阿丁', 'ge', 2, [7, 6, 7, 6], 80], ['n2', '收数人阿彪', 'debt', 4, [16, 14, 13, 12], 220], ['n3', '双头铁獒主人', 'tie', 7, [40, 34, 30, 28], 600], ['n4', '石头', 'door', 10, [95, 110, 55, 50], 1500], ['n5', '霓虹飞贼', 'mian', 13, [130, 120, 210, 220], 3200],
  ['n6', '守井人', 'gui', 16, [360, 420, 300, 320], 7000], ['n7', '天穹卫队长', 'debt', 20, [900, 950, 760, 700], 15000], ['n8', '沈砚', 'shen', 25, [1150, 1050, 1250, 1150], 40000], ['n9', '天听的影子', 'sky', 32, [5200, 5200, 5200, 5200], 110000]
].map(([key, n, who, l, s, c]) => ({ key, n, who, l, st: s, c, npc: 1 }));
for (const k in BOSS) { const [n, who, l] = BOSS[k], v = Math.round(5 * Math.pow(1.235, l)); NPC.push({ key: 'b_' + k, n, who, l, st: [v, v, v, v], c: Math.round(v * 40), npc: 1, city: k }); }
const HOMEMAX = [100, 200, 350, 600, 1000];
const STORYQ = [
  { n: '赎回当票', d: '从典当铺手里拿回属于你的那张票。', req: [['cash', 500], ['lvl', 2]], pay: 600 }, { n: '冷链柜 0417', d: '在船离港前打开那只柜子。', req: [['chip', 4], ['tot', 80]], pay: 2500 }, { n: '蜃楼的最里桌', d: '石头守着门，灰鸽坐在里面。', req: [['beat', 'n4']], pay: 8000 },
  { n: '井底的合同', d: '下到最深处，找出你签过的字。', req: [['port', 1], ['cx', 520]], pay: 30000 }, { n: '塔顶的门', d: '走到沈砚面前，让他把话说完。', req: [['beat', 'n8'], ['lvl', 15]], pay: 120000 }, { n: '沉入忆海', d: '去见天听，也去见她。', req: [['mem', 25], ['tot', 8000]], pay: 500000 }
];
const PERK = { free: { name: '归还', d: '训练效果 +20%' }, guard: { name: '守夜', d: '犯罪成功率 +6%' }, deal: { name: '交易', d: '犯罪与工资收入 +30%' } };

function fmt(n) { if (n < 0) return '-' + fmt(-n); if (n < 1e5) return Math.floor(n).toLocaleString('en-US'); const u = ['', '万', '亿', '兆', '京']; let i = 0; while (n >= 1e4 && i < 4) { n /= 1e4; i++; } return (n < 100 ? n.toFixed(1) : Math.floor(n)) + u[i]; }
const dur = ms => { const m = Math.ceil(Math.max(0, ms) / MIN); return m < 60 ? `${m} 分钟` : `${Math.floor(m / 60)} 小时${m % 60 ? ` ${m % 60} 分` : ''}`; };
function newState(name, job, col, now = Date.now()) {
  const s = { v: 3, name, job, col, born: now, lvl: 1, xp: 0, cash: 300, bank: 0, st: { str: 10, def: 10, spd: 10, dex: 10 }, e: 100, n: 15, h: 100, life: 100, t: now, inv: { drink: 1, med: 2 }, eq: {}, dex: [], mus: {}, fam: {}, req: {}, rel: {}, at: null, cd: {}, cx: 0, cs: {}, ge: 0, gym: 0, house: 0, imp: {}, hosp: 0, hospWhy: '', jail: 0, trip: null, job2: null, jt: 0, jh: {}, edu: [], course: null, stock: {}, story: 0, told: -1, perk: null, beat: {}, hitT: {}, fac: '', resp: 0, sp: '', pal: [], acts: [], seen: [], list: [], log: [], q: [], evt: now + 2 * MIN, raid: { e: 0, n: 0, p: 0, got: 0 }, won: 0, lost: 0, crimes: 0, mute: true };
  for (const k in ORIGIN[job].st) s.st[k] += ORIGIN[job].st[k]; if (job == 'hack') s.inv.chip = 2; return s;
}
function migrate(d) { if (d?.v == 3) { const n = newState(d.name, d.job, d.col); const r = { ...n, ...d }; for (const k in r.inv) if (!ITEMS[k]) delete r.inv[k]; for (const k in r.rel) if (!FOLKS[k]) delete r.rel[k]; for (const k in r.eq) if (!GEARS[r.eq[k]]) delete r.eq[k]; return r; } if (d?.v == 2) { const s = newState(d.name, ORIGIN[d.job] ? d.job : 'blade', d.col); s.cash += 500 + Math.min(100, d.lvl | 0) * 30; s.old = 1; return s; } return null; }
const has = (S, e) => S.edu.includes(e), inv = (S, k) => S.inv[k] || 0, impLv = (S, k) => S.imp[k] || 0;
function give(S, k, n = 1) { S.inv[k] = inv(S, k) + n; if (S.inv[k] <= 0) delete S.inv[k]; else if (n > 0 && !S.dex.includes(k)) S.dex.push(k); }
const humanity = S => Math.max(0, 100 - Object.values(S.imp).reduce((a, b) => a + b, 0) * 5);
const maxE = S => 100 + (has(S, 'e7') ? 25 : 0), maxN = S => Math.min(60, 15 + Math.floor(S.cx / 60)) + (has(S, 'e4') ? 5 : 0), maxL = S => 90 + S.lvl * 10;
const maxH = S => Math.round((HOMEMAX[S.house] + (S.job2 == 'club' ? 50 : 0) + (S.sp ? 25 : 0) + bestN(S)) * (.4 + .6 * humanity(S) / 100));
const need = l => Math.round(30 * Math.pow(l, 1.75)), total = S => S.st.str + S.st.def + S.st.spd + S.st.dex;
const REG = { e: 5 * MIN / 5, n: 2 * MIN, h: 2 * MIN, life: 20e3 };   // 每点恢复所需毫秒
function sync(S, now) {   // 恢复四条状态，结算到期的事
  const dt = Math.max(0, now - S.t); S.t = now; const add = (k, mx, r) => { if (S[k] < mx) S[k] = Math.min(mx, S[k] + dt / r); };
  add('e', maxE(S), REG.e / (1 + impLv(S, 'heart') * .08)); add('n', maxN(S), REG.n); add('life', maxL(S), REG.life * 100 / maxL(S)); if (S.h < maxH(S)) add('h', maxH(S), REG.h * 100 / maxH(S)); else if (S.h > maxH(S)) S.h = Math.max(maxH(S), S.h - dt / 20e3);
  const ev = []; if (S.course && now >= S.course.t) { S.edu.push(S.course.k); ev.push(`课程结业：${EDU[S.course.k].n}，${EDU[S.course.k].d}`); S.course = null; }
  if (S.trip && !S.trip.at && now >= S.trip.t) { if (S.trip.back) { ev.push('你回到了临渊市。'); S.trip = null; } else { S.trip.at = 1; ev.push(`抵达${TRIP[S.trip.k].n}。`); } }
  for (const m of ev) log(S, m, now); return ev;
}
function log(S, m, t = Date.now()) { S.log.unshift([t, m]); S.log.length = Math.min(S.log.length, 60); }
function gainXp(S, x) { S.xp += x; let u = 0; while (S.xp >= need(S.lvl)) { S.xp -= need(S.lvl); S.lvl++; u++; } if (u) { S.e = Math.max(S.e, maxE(S)); S.n = Math.max(S.n, maxN(S)); S.life = maxL(S); log(S, `升到 ${S.lvl} 级，精力和胆量已回满。`); } return u; }
function stop(S, now, o = {}) { if (S.hosp > now) return `你在住院，还要 ${dur(S.hosp - now)}`; if (S.jail > now) return `你在拘留所，还要 ${dur(S.jail - now)}`; if (S.trip && !o.trip) return S.trip.at && o.away ? '' : '你不在临渊市'; return ''; }
const hospF = S => (has(S, 'e5') ? .7 : 1) * (S.job2 == 'clinic' ? .75 : 1);
function hosp(S, now, min, why) { S.hosp = Math.max(S.hosp, now) + min * MIN * hospF(S); S.hospWhy = why; S.life = Math.max(1, Math.min(S.life, maxL(S) * .2)); }
const gearSum = (S, f) => Object.values(S.eq).reduce((a, id) => a + (GEARS[id] ? f(GEARS[id]) : 0), 0);
const arOf = S => 1 + gearSum(S, g => g.ar || 0), musBonus = S => Object.values(S.mus).reduce((a, b) => a + b, 0);
const eff = S => Object.keys(ST).map((k, si) => { const i = Object.keys(IMP).find(q => IMP[q].s == k); return Math.round(S.st[k] * (1 + impLv(S, i) * .08) * (has(S, 'e8') ? 1.1 : 1) * (1 + musBonus(S) / 100 + gearSum(S, g => g.mk == si ? g.g + 1 : g.mk == 5 ? (g.g + 1) / 2 : 0) / 100)); });

function crimeChance(S, i) { const s = S.cs[i] || 0; return Math.min(96, Math.round(66 - i * 4.5 + s * .5 + (S.job == 'hack' ? 4 : 0) + (has(S, 'e1') ? 5 : 0) + impLv(S, 'port') * 2 + (S.job2 == 'data' ? 4 : 0) + (S.perk == 'guard' ? 6 : 0) + gearSum(S, g => g.mk == 4 ? (g.g + 1) * .5 : 0))); }
const pick = a => a[Math.random() * a.length | 0];
function crime(S, i, now) {
  const c = CRIMES[i], b = stop(S, now); if (b) return { err: b }; if (S.cx < c.need) return { err: '经验不够' }; if (S.n < c.c) return { err: '胆量不够' }; S.n -= c.c; S.crimes++; const s = S.cs[i] || 0, p = crimeChance(S, i); S.cs[i] = Math.min(100, s + 2 / (1 + s / 25));
  if (Math.random() * 100 < p) { const cash = Math.round(c.pay * (.6 + Math.random() * .8) * (S.perk == 'deal' ? 1.3 : 1)), r = { ok: 1, t: pick(c.ok), cash }; S.cash += cash; S.cx += c.c; if (Math.random() < c.ip) { r.it = c.it; give(S, c.it); } if (Math.random() < .5) { r.m = randMat(null, i / 2); give(S, r.m); } r.up = gainXp(S, c.c * (2 + i * .5)); return r; }
  S.cx += c.c * .2; gainXp(S, c.c * .5); if (Math.random() < .62) return { t: pick(c.no) };
  const r = { bad: 1, t: pick(c.bad) }; if (c.jail && Math.random() < .6) { S.jail = now + c.jail * MIN; r.jail = c.jail; log(S, `${c.n}失手，被拘留 ${c.jail} 分钟。`); } else { const m = Math.round(4 + i * 3); hosp(S, now, m, c.n + '时受伤'); r.hosp = m; log(S, `${c.n}失手，送医 ${m} 分钟。`); } return r;
}
function escape(S, now) { if (S.jail <= now) return; if (S.n < 5) return { err: '胆量不够' }; S.n -= 5; if (Math.random() < .4) { S.jail = 0; return { ok: 1, t: '你跟着清洁机器人走出了大门。' }; } S.jail += 5 * MIN; return { t: '通风管比看上去窄。拘留延长 5 分钟。' }; }
const bail = (S, now) => Math.ceil((S.jail - now) / MIN) * (30 + S.lvl * 12);
const gymOk = (S, i) => S.ge >= GYMS[i][2];
function train(S, k, times, now) {
  const b = stop(S, now); if (b) return { err: b }; let n = 0, g = 0; const m = GYMS[S.gym][1] * (has(S, 'e2') ? 1.1 : 1) * (S.perk == 'free' ? 1.2 : 1) * (S.fb || 1);
  while (n < times && S.e >= 10) { S.e -= 10; S.ge += 10; const v = m * .55 * (1 + S.h / 250) * (1 + Math.min(S.st[k], 4000) / 900) * (.92 + Math.random() * .16); S.st[k] += v; g += v; S.h = Math.max(0, S.h - 5); n++; } if (!n) return { err: '精力不够' }; gainXp(S, n * 1.5); return { ok: 1, n, g };
}
// 袭击：结果用文字逐回合记录。对手 {n, l, st:[力,防,速,敏], wp, ar}
const HITS = ['一记直拳', '扫腿', '肘击', '贴身短打', '借墙反踢'], MISS = ['擦着衣角过去', '打在了霓虹灯牌上', '落进了积水里', '被侧身让开'];
function fight(S, T) {
  const me = { n: S.name, st: eff(S), life: S.life, wp: GEARS[S.eq.wp]?.wp || 1, ar: arOf(S), w: GEARS[S.eq.wp]?.n }, he = { n: T.n, st: T.st, life: 90 + T.l * 10, wp: ITEMS[T.wp]?.wp || (T.npc ? 1 + T.l * .03 : 1), ar: T.ar || (T.npc ? 1 + T.l * .025 : 1), w: ITEMS[T.wp]?.n || 0 }, lines = [], mx = he.life, st0 = S.life; let win = 0;
  const go = (a, b, mine) => { const q = a.st[2] / (a.st[2] + b.st[3]), hit = Math.max(.12, Math.min(.95, q * 1.5 - .1)); if (Math.random() > hit) return lines.push([mine, `${a.n}的攻击${pick(MISS)}。`]); const r = a.st[0] / (a.st[0] + b.st[1] * b.ar), v = Math.max(1, Math.round(38 * r * r * a.wp * (.8 + Math.random() * .4) * (Math.random() < .1 ? 1.8 : 1))); b.life = Math.max(0, b.life - v); lines.push([mine, `${a.n}用${a.w || pick(HITS)}命中，造成 ${v} 点伤害。`]); };
  let first = me.st[2] >= he.st[2]; for (let r = 0; r < 25; r++) { go(first ? me : he, first ? he : me, first); if (me.life <= 0 || he.life <= 0) break; go(first ? he : me, first ? me : he, !first); if (me.life <= 0 || he.life <= 0) break; } win = he.life <= 0 ? 1 : me.life <= 0 ? -1 : 0; S.life = Math.max(1, me.life); return { lines, win, left: he.life / mx, lost: st0 - S.life };
}
function attack(S, T, now) {
  const b = T.city ? stop(S, now, { away: 1 }) || (S.trip?.k != T.city && '对方不在这座城市') : stop(S, now); if (b) return { err: b }; if (S.e < 25) return { err: '需要 25 点精力' }; if ((S.hitT[T.key] || 0) > now) return { err: `对方还在养伤，${dur(S.hitT[T.key] - now)}后再来` }; if (S.life < maxL(S) * .25) return { err: '生命太低，先恢复一下' };
  S.e -= 25; const r = fight(S, T); if (r.win > 0) { S.won++; S.beat[T.key] = (S.beat[T.key] || 0) + 1; r.resp = Math.max(1, Math.round(T.l / Math.max(3, S.lvl) * 4)); S.resp += r.resp; S.hitT[T.key] = now + (T.npc ? 20 : 60) * MIN; gainXp(S, 8 + T.l * 5); } else if (r.win < 0) { S.lost++; hosp(S, now, 12 + Math.min(30, T.l), `袭击${T.n}失败`); log(S, `你袭击${T.n}，被打进了医院。`); } return r;
}
function spoil(S, T, way) { if (way == 'mug') { const c = Math.round(T.npc ? T.c * (.7 + Math.random() * .6) : Math.min(T.c * .05, 2000 * S.lvl)); S.cash += c; return { cash: c, t: `你从${T.n}身上拿走 ${fmt(c)} 信用点。` }; } if (way == 'hosp') { S.resp += 2; return { t: `你把${T.n}送进了医院，声望额外 +2。` }; } gainXp(S, 6 + T.l * 3); return { t: `你转身离开，${T.n}记住了你的背影，经验额外 +${6 + T.l * 3}。` }; }

const rankOf = S => { const h = S.jh[S.job2] || 0; let r = 0; while (RANK[r + 1] && h >= RANK[r + 1][2]) r++; return r; };
const wage = S => S.job2 ? JOBS[S.job2].pay * RANK[rankOf(S)][1] * (has(S, 'e3') ? 1.25 : 1) * (S.perk == 'deal' ? 1.3 : 1) : 0;
const worked = (S, now) => S.job2 ? Math.min(12, (now - S.jt) / HR) : 0;
function payday(S, now) { const h = worked(S, now); if (h < .05) return 0; const c = Math.round(wage(S) * h); S.cash += c; S.jh[S.job2] = (S.jh[S.job2] || 0) + h; S.jt = now; return c; }
const cap = S => 8 + (has(S, 'e6') ? 6 : 0), tripMs = (S, k) => TRIP[k].m * MIN * (has(S, 'e6') ? .8 : 1);
const hash = n => { let x = Math.imul(n ^ 0x9E3779B9, 0x85EBCA6B); x ^= x >>> 13; x = Math.imul(x, 0xC2B2AE35); return ((x ^ x >>> 16) >>> 0) / 4294967296; };
function price(k, now) { const [, b, v] = STOCK[k], i = Object.keys(STOCK).indexOf(k) + 1, t = now / HR, s = Math.floor(now / (10 * MIN)); return b * Math.exp(v * (Math.sin(t / 7 + i * 2) * 1.6 + Math.sin(t / 31 + i) * 2 + Math.sin(t / 2.3 + i * 5) * .7 + (hash(s * 7 + i * 1013) - .5) * 1.2)); }
const sellAt = (k, now) => { const T = TRIP[ITEMS[k].trade]; return T ? Math.round(T.sell * (.8 + hash(Math.floor(now / (6 * HR)) * 31 + T.m) * .4)) : Math.round((ITEMS[k].v || 0) * (ITEMS[k].slot ? .3 : .5)); };
const buyAt = (S, k) => Math.round((ITEMS[k].p || ITEMS[k].v) * (S.job2 == 'shop' ? .9 : 1));
const impCost = (S, k) => { const m = impLv(S, k), o = { cash: Math.round(1500 * Math.pow(4.2, m)), scrap: 5 + m * 6, chip: 2 + m * 4 }; if (m) o.nerve = m * 3; if (m > 2) o.mem = (m - 2) * 4; return o; };
const canImp = (S, k) => impLv(S, k) < 5 && Object.entries(impCost(S, k)).every(([i, n]) => i == 'cash' ? S.cash >= n : inv(S, i) >= n);
function install(S, k) { if (!canImp(S, k)) return false; for (const [i, n] of Object.entries(impCost(S, k))) i == 'cash' ? S.cash -= n : give(S, i, -n); S.imp[k] = impLv(S, k) + 1; return true; }
function useItem(S, k, now) { const I = ITEMS[k]; if (I.use) return eat(S, k, now); if (!inv(S, k)) return { err: '没有了' }; if (k == 'key') { if (S.jail <= now) return { err: '你没有被拘留' }; S.jail = 0; } else if (S.jail > now) return { err: '拘留所里不能用' }; if (I.cd && (S.cd[k] || 0) - now > I.cd * MIN * 2) return { err: `身体吃不消，${dur(S.cd[k] - now - I.cd * MIN * 2)}后再用` }; if (I.cd) S.cd[k] = Math.max(now, S.cd[k] || 0) + I.cd * MIN; if (k == 'drink') S.e = Math.min(maxE(S) * 1.5, S.e + 25); if (k == 'candy') S.h = Math.min(maxH(S) * 1.5 + 60, S.h + 60); if (k == 'med') { S.life = Math.min(maxL(S), S.life + maxL(S) * .4); if (S.hosp > now) S.hosp = Math.max(now, S.hosp - 20 * MIN); } give(S, k, -1); return { ok: 1, t: `${I.n}：${I.d}` }; }
// 食物与药：同类共享冷却
function eat(S, k, now) { const I = ITEMS[k], u = I.use, c = 'x' + u; if (!inv(S, k)) return { err: '没有了' }; if (S.jail > now) return { err: '拘留所里不能用' }; const w = { h: 20, e: 60, n: 60, l: 10 }[u] * MIN; if ((S.cd[c] || 0) - now > w * 2) return { err: `身体吃不消，${dur(S.cd[c] - now - w * 2)}后再用` }; S.cd[c] = Math.max(now, S.cd[c] || 0) + w; if (u == 'h') S.h = Math.min(maxH(S) * 1.5 + 60, S.h + I.x); if (u == 'e') S.e = Math.min(maxE(S) * 1.5, S.e + I.x); if (u == 'n') S.n = Math.min(maxN(S) * 1.5, S.n + I.x); if (u == 'l') { S.life = Math.min(maxL(S), S.life + maxL(S) * I.x / 100); if (S.hosp > now) S.hosp = Math.max(now, S.hosp - I.x / 2 * MIN); } give(S, k, -1); return { ok: 1, t: `${I.n}：${I.d}` }; }
// 材料、探索、制造、博物馆
const gradeAt = g => Math.max(0, Math.min(5, Math.floor(g) + (Math.random() < g % 1 ? 1 : 0) + (Math.random() < .12 ? 1 : 0) - (Math.random() < .35 ? 1 : 0)));
const matId = (c, b, g) => `m${CK.indexOf(c)}_${b}_${g}`, randMat = (c, g) => matId(c || pick(CK), Math.random() * 12 | 0, gradeAt(g));
const hereK = S => S.trip?.at ? S.trip.k : 'home';
function explore(S, i, now) { const b = stop(S, now, { away: 1 }), k = hereK(S), C = CITY[k], a = C.a[i]; if (b) return { err: b }; if (S.e < 5) return { err: '精力不够' }; S.e -= 5; const r = { ok: 1, t: a[2], got: {} }, fr = famRank(S, k, i), n = 1 + (Math.random() * 3 | 0) + (Math.random() < fr * .3 ? 1 : 0), add = (id, q) => { give(S, id, q); r.got[id] = (r.got[id] || 0) + q; }; for (let q = 0; q < n; q++) add(randMat(a[1], C.g + Math.min(.8, S.lvl / 40) + fr * .15), 1); S.fam[k + i] = (S.fam[k + i] || 0) + 1; if (Math.random() < .1 + fr * .03) add(`c${Object.keys(CITY).indexOf(k)}_${Math.random() * 20 | 0}`, 1); if (Math.random() < .08) { const f = pick(Object.keys(FOODS).filter(x => FOODS[x].g <= C.g)); add(f, 1); } gainXp(S, 1 + C.g); return r; }
const FAM = [['生面孔', 0], ['眼熟', 15], ['街坊', 50], ['自己人', 120]], famRank = (S, k, i) => { const f = S.fam[k + i] || 0; let r = 0; while (FAM[r + 1] && f >= FAM[r + 1][1]) r++; return r; };
function reqOf(k, i, now) { const slot = Math.floor(now / (6 * HR)), ci = Object.keys(CITY).indexOf(k), h = hash(slot * 41 + ci * 211 + i * 17), g = CITY[k].g, n = 4 + (h * 5 | 0); return { slot, c: CITY[k].a[i][1], g, n, cash: Math.round(GP[g] * n * 1.6 + 120) }; }   // 街区委托，每 6 小时一换
const reqDone = (S, k, i, now) => S.req[k + i] == reqOf(k, i, now).slot;
function doReq(S, k, i, now) { const r = reqOf(k, i, now); if (hereK(S) != k || reqDone(S, k, i, now) || matSum(S, r.c, r.g) < r.n) return null; takeMat(S, r.c, r.g, r.n); S.req[k + i] = r.slot; S.cash += r.cash; S.fam[k + i] = (S.fam[k + i] || 0) + 6; const ci = Object.keys(CITY).indexOf(k), miss = CURIO.map((_, q) => `c${ci}_${q}`).filter(x => !S.dex.includes(x)); r.cur = miss.length && Math.random() < .5 ? pick(miss) : pick(Object.keys(FOODS).filter(x => FOODS[x].g <= r.g)); give(S, r.cur); gainXp(S, 10 + r.g * 12); return r; }
const matList = (S, c, g) => Array.from({ length: 12 }, (_, b) => matId(c, b, g)).filter(id => inv(S, id));
const matSum = (S, c, g) => matList(S, c, g).reduce((a, id) => a + inv(S, id), 0);
function takeMat(S, c, g, n, keep) { for (const id of matList(S, c, g).sort((a, b) => inv(S, b) - inv(S, a))) { if (id == keep) continue; const q = Math.min(n, inv(S, id)); give(S, id, -q); n -= q; if (!n) return; } }
function recipe(id) { const G = GEARS[id], k = [...WK, ...AK][G.ki]; return { main: matId(k[1], (G.mk * 2 + G.ki) % 12, G.g), mn: 1 + Math.ceil(G.g / 2), a: k[1], an: 3, b: k[2], bn: 3, g: G.g, cash: Math.round(G.v * .12), lv: GLV[G.g] }; }
function canCraft(S, id) { const r = recipe(id); return S.lvl >= r.lv && S.cash >= r.cash && inv(S, r.main) >= r.mn && matSum(S, r.a, r.g) - r.mn >= r.an && matSum(S, r.b, r.g) >= r.bn; }
function craft(S, id) { if (!canCraft(S, id)) return false; const r = recipe(id); S.cash -= r.cash; give(S, r.main, -r.mn); takeMat(S, r.a, r.g, r.an); takeMat(S, r.b, r.g, r.bn); give(S, id); gainXp(S, 5 + r.g * 12); return true; }
function reforge(S, main) { const M = MATS[main]; if (matSum(S, M.mat, M.g) - inv(S, main) < 3) return false; takeMat(S, M.mat, M.g, 3, main); give(S, main); return true; }   // 3 个同类换 1 个指定
function refine(S, c, g) { if (g > 4 || matSum(S, c, g) < 5) return null; takeMat(S, c, g, 5); const id = matId(c, Math.random() * 12 | 0, g + 1); give(S, id); return id; }   // 5 个升 1 阶
function equip(S, id) { const G = GEARS[id]; if (!G || !inv(S, id) || S.lvl < GLV[G.g]) return false; if (S.eq[G.slot]) give(S, S.eq[G.slot]); give(S, id, -1); S.eq[G.slot] = id; return true; }
const curioN = (S, k) => { const i = Object.keys(CITY).indexOf(k); return CURIO.filter((_, q) => S.dex.includes(`c${i}_${q}`)).length; }, MUS = [5, 12, 20];
function museum(S, k) { const m = S.mus[k] || 0; if (m >= 3 || curioN(S, k) < MUS[m]) return false; S.mus[k] = m + 1; return true; }
function stockOf(S, k, now) { const C = CITY[k], day = Math.floor(now / (6 * HR)), ids = Object.keys(GEARS), g = k == 'home' ? Math.min(2, S.lvl / 7 | 0) : C.g, ci = Object.keys(CITY).indexOf(k), out = []; for (let i = 0; out.length < 8 && i < 60; i++) { const t = Math.max(0, g - (i % 3 == 2 ? 1 : 0)), id = `g${hash(day * 97 + i * 13 + ci * 1009) * 18 | 0}_${hash(day * 31 + i * 57 + ci * 2003) * 6 | 0}_${t}`; if (!out.includes(id)) out.push(id); } return out; }
const foodOf = (k, now) => { const ci = Object.keys(CITY).indexOf(k), day = Math.floor(now / (6 * HR)); return [0, 1, 2, 3].flatMap(f => [0, 1].map(j => `f${f}_${hash(day * 7 + f * 91 + j * 17 + ci * 503) * [10, 8, 6, 6][f] | 0}_${Math.min(3, Math.max(0, Math.ceil(CITY[k].g / 2) - j))}`)); };
const reqVal = (S, [k, v]) => k == 'cash' ? [S.cash, v, '信用点'] : k == 'lvl' ? [S.lvl, v, '等级'] : k == 'tot' ? [total(S), v, '战斗属性总和'] : k == 'cx' ? [S.cx, v, '犯罪经验'] : k == 'beat' ? [S.beat[v] || 0, 1, `击败${NPC.find(n => n.key == v).n}`] : k == 'port' ? [impLv(S, 'port'), v, '安装深潜接口'] : [inv(S, k), v, ITEMS[k].n];
const canStory = S => STORYQ[S.story] && STORYQ[S.story].req.every(r => { const [a, b] = reqVal(S, r); return a >= b; });
function doStory(S) { if (!canStory(S)) return false; const m = STORYQ[S.story]; for (const [k, v] of m.req) if (k == 'cash') S.cash -= v; else if (ITEMS[k]) give(S, k, -v); S.cash += m.pay; S.story++; log(S, `主线完成：${m.n}，获得 ${fmt(m.pay)} 信用点。`); return true; }
// 居民来往：S.rel[编号] = [交情, 上次聊天, 本轮送礼次数, 上次帮忙, 已领到第几档谢礼]，时间以分钟计
const relOf = (S, id) => S.rel[id] || [0, 0, 0, 0, 0], tie = (S, id) => { const v = relOf(S, id)[0]; let r = 0; while (TIE[r + 1] && v >= TIE[r + 1][1]) r++; return r; };
const bestN = S => { let n = 0; for (const k in S.rel) if (S.rel[k][0] >= 140) n++; return n; }, CHAT = 240, HELP = 720, mins = now => Math.floor(now / MIN);
const near = (S, id, now) => stop(S, now, { away: 1 }) || (hereK(S) != FOLKS[id].k ? '对方不在这座城市' : '');
function chatTo(S, id, now) { const b = near(S, id, now); if (b) return { err: b }; const r = [...relOf(S, id)], m = mins(now); if (m - r[1] < CHAT) return { err: `刚聊过，${dur((r[1] + CHAT - m) * MIN)}后再来` }; r[0] += 3; r[1] = m; r[2] = 0; S.rel[id] = r; gainXp(S, 2 + CITY[FOLKS[id].k].g); return { ok: 1, thank: thanks(S, id) }; }
const giftFor = (S, id) => { for (let g = 0; g < 6; g++) { const m = matList(S, FOLKS[id].like, g)[0]; if (m) return m; } return null; };
function giveTo(S, id, now) { const b = near(S, id, now); if (b) return { err: b }; const r = [...relOf(S, id)], m = mins(now), it = giftFor(S, id); if (m - r[1] >= CHAT) return { err: '先打个招呼再送' }; if (r[2] >= 3) return { err: '今天送得够多了' }; if (!it) return { err: '你没有对方喜欢的材料' }; give(S, it, -1); const v = 3 + MATS[it].g * 2; r[0] += v; r[2]++; S.rel[id] = r; return { ok: 1, it, v, thank: thanks(S, id) }; }
function thanks(S, id) { const r = S.rel[id], p = FOLKS[id], t = tie(S, id); if (t < 3 || r[4] >= t) return null; const got = {}, C = CITY[p.k], ci = Object.keys(CITY).indexOf(p.k), add = (k, n) => { give(S, k, n); got[k] = (got[k] || 0) + n; }; if (r[4] < 3) add(`c${ci}_${hash(ci * 97 + p.d * 31 + p.n.charCodeAt(0)) * 20 | 0}`, 1); if (t >= 4) add(matId(p.like, hash(p.n.charCodeAt(0)) * 12 | 0, Math.min(5, C.g + 1)), 4); r[4] = t; return got; }
function askHelp(S, id, now) {
  const b = near(S, id, now); if (b) return { err: b }; if (tie(S, id) < 2) return { err: '还没熟到能开口的程度' }; const r = [...relOf(S, id)], m = mins(now), p = FOLKS[id], g = CITY[p.k].g, x = tie(S, id) - 1; if (m - r[3] < HELP) return { err: `对方刚帮过你，${dur((r[3] + HELP - m) * MIN)}后再开口` }; r[3] = m; S.rel[id] = r; let t = '';
  if (p.aid == 'm') { S.life = Math.min(maxL(S), S.life + maxL(S) * .3); t = '生命 +30%'; } if (p.aid == 'e') { S.e += 5 + x * 3; t = `精力 +${5 + x * 3}`; } if (p.aid == 'h') { S.h = Math.min(maxH(S) * 1.5 + 60, S.h + 15 + x * 10); t = `心情 +${15 + x * 10}`; }
  if (p.aid == 'x') { const v = x * (1 + g); S.cx += v; S.n = Math.min(maxN(S) * 1.5, S.n + 2); t = `犯罪经验 +${v}，胆量 +2`; } if (p.aid == 't') { const k = pick(Object.keys(ST)), v = +(x * (1 + g) * .8).toFixed(1); S.st[k] += v; t = `${ST[k]} +${v}`; }
  if (p.aid == 'g') { const k = randMat(p.like, g); give(S, k, 1 + x); t = `${ITEMS[k].n} ×${1 + x}`; } if (p.aid == 'c') { const v = Math.round(GP[g] * 3 * x); S.cash += v; t = `信用点 +${fmt(v)}`; } return { ok: 1, t };
}
if (typeof module != 'undefined') module.exports = { chatTo, giveTo, askHelp, tie, relOf, maxH, hereK, randMat, MIN, HR, ITEMS, CRIMES, GYMS, HOUSES, EDU, NPC, IMP, STORYQ, JOBS, TRIP, newState, sync, explore, recipe, canCraft, craft, reforge, refine, equip, stockOf, foodOf, museum, curioN, matSum, eff, arOf, total_, cap, tripMs, crime, crimeChance, train, gymOk, attack, spoil, payday, install, canImp, useItem, doStory, canStory, total, maxE, maxN, fmt, inv, give, price, stop, buyAt };
