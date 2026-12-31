// 借忆之城：文字网游规则（不涉及画面，可单独测试）。时间一律用毫秒时间戳
if (typeof module != 'undefined') require('./catalog.js'), require('./people.js');
const MIN = 60e3, HR = 3600e3;
const COATS = ['#e6c229', '#e2553f', '#49b8c6', '#e8eeea', '#d8688f', '#5d9a5a'];
const ST = { str: '力量', def: '防御', spd: '速度', dex: '敏捷' };
const ORIGIN = { shot: { name: '跑腿人', d: '速度和敏捷起步更高', st: { spd: 8, dex: 6 } }, blade: { name: '拆解工', d: '力量和防御起步更高', st: { str: 8, def: 6 } }, hack: { name: '掉线黑客', d: '犯罪成功率 +4%，自带 2 枚芯片', st: {} } };
const ITEMS = new Proxy({
  drink: { n: '蓝电能量饮', d: '精力 +25', p: 400, cd: 90 }, candy: { n: '合成跳跳糖', d: '心情 +60', p: 150, cd: 30 }, med: { n: '医疗喷雾', d: '生命 +40%，住院缩短 20 分钟', p: 250 }, key: { n: '万能解码钥', d: '立刻离开拘留所', p: 900 },
  scrap: { n: '义体零件', d: '改造材料', p: 60 }, chip: { n: '走私芯片', d: '改造材料', p: 320 }, nerve: { n: '神经丝', d: '改造材料', p: 900 }, mem: { n: '记忆碎片', d: '主线与高阶改造材料', p: 2600 }
}, PXY);
for (const [k, c] of Object.entries(CITY)) if (c.it) ITEMS['t_' + k] = { n: c.it, d: `${c.n}特产，带回临渊卖`, trade: k };
// 神经片：[名, 说明, 价, 冷却分钟, 依赖, 过载率%]
const NEU = { over: ['超频片', '精力 +100', 2600, 360, 30, 3], dream: ['彩梦片', '心情翻倍', 1500, 200, 18, 4], iron: ['铁皮片', '1 小时内力量与防御 +30%', 1200, 90, 10, 2], cat: ['猫步片', '1 小时内速度与敏捷 +30%', 1200, 90, 10, 2], cold: ['冷血片', '胆量 +10', 700, 70, 3, 1], stitch: ['缝线片', '立刻出院，生命回到一半', 1800, 150, 9, 0] };
for (const k in NEU) ITEMS['z_' + k] = { n: NEU[k][0], d: NEU[k][1], neu: k, v: NEU[k][2] };
for (const i of Object.values(ITEMS)) i.v ||= (i.p || 0);
Object.assign(ITEMS, GEARS, FOODS, MATS, CURIOS);
const total_ = [BASE, FOODS, CURIOS].reduce((a, o) => a + Object.keys(o).length, 0) + Object.keys(CITY).length - 1 + 8;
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
const JOBS = { clinic: { n: '白鸢诊所', who: 'bai', pay: 60, d: '住院时间 -25%' }, shop: { n: '铁算盘五金', who: 'tie', pay: 70, d: '军火店买价 -10%' }, club: { n: '蜃楼夜场', who: 'mian', pay: 55, d: '心情上限 +50' }, data: { n: '灰鸽数据行', who: 'gui', pay: 65, d: '犯罪成功率 +4%' } };
const RANK = [['学徒', 1, 0], ['熟手', 1.8, 8], ['主管', 3.5, 40], ['合伙人', 7, 120], ['招牌', 14, 300]];
const EDU = {
  e1: { n: '街头生存课', h: 1, p: 200, d: '犯罪成功率 +5%' }, e2: { n: '肌肉记忆', h: 2, p: 800, d: '训练效果 +10%' }, e3: { n: '账本与人情', h: 4, p: 2500, d: '工资 +25%' }, e4: { n: '呼吸法', h: 6, p: 6000, d: '胆量上限 +5' },
  e5: { n: '急救', h: 8, p: 12000, d: '住院时间 -30%' }, e6: { n: '报关学', h: 12, p: 30000, d: '出行货位 +6，路程 -20%' }, e7: { n: '代谢重写', h: 18, p: 90000, d: '精力上限 +25' }, e8: { n: '近身格斗', h: 24, p: 250000, d: '四项战斗属性 +10%' }
};
Object.assign(EDU, {   // b：[加成类别, 数值]，r：先修课程
  e9: { n: '街头心理学', h: 6, p: 9000, d: '犯罪成功率 +3%', b: ['crime', 3], r: 'e1' }, e10: { n: '反侦查', h: 20, p: 120000, d: '犯罪成功率 +4%，拘留时间 -20%', b: ['crime', 4, 'jail', 20], r: 'e9' }, e11: { n: '战地救治', h: 14, p: 45000, d: '可以救治住院的玩家', r: 'e5' }, e12: { n: '器官再生学', h: 30, p: 380000, d: '生命上限 +20%', b: ['life', 20], r: 'e11' },
  e13: { n: '负重训练法', h: 10, p: 20000, d: '训练效果 +8%', b: ['gym', 8], r: 'e2' }, e14: { n: '极限竞技', h: 36, p: 600000, d: '训练效果 +12%', b: ['gym', 12], r: 'e13' }, e15: { n: '兵器谱', h: 28, p: 420000, d: '四项战斗属性 +5%', b: ['stat', 5], r: 'e8' }, e16: { n: '无声步法', h: 40, p: 1200000, d: '四项战斗属性 +8%', b: ['stat', 8], r: 'e15' },
  e17: { n: '经营入门', h: 8, p: 15000, d: '公司收入 +10%', b: ['corp', 10], r: 'e3' }, e18: { n: '资本论语', h: 32, p: 500000, d: '公司收入 +20%', b: ['corp', 20], r: 'e17' }, e19: { n: '复利的艺术', h: 16, p: 80000, d: '定存利息 +25%', b: ['bank', 25], r: 'e3' }, e20: { n: '神经药理', h: 18, p: 95000, d: '神经片依赖 -30%', b: ['load', 30], r: 'e5' },
  e21: { n: '赛道工程', h: 12, p: 30000, d: '赛车表现 +8%', b: ['race', 8] }, e22: { n: '追踪术', h: 12, p: 30000, d: '狩猎成功率 +10%', b: ['hunt', 10] }, e23: { n: '谈判术', h: 22, p: 160000, d: '卖出价格 +10%', b: ['sell', 10], r: 'e6' }, e24: { n: '勇气的解剖', h: 26, p: 240000, d: '胆量上限 +8', b: ['nerve', 8], r: 'e4' }
});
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
  const s = { v: 3, name, job, col, born: now, lvl: 1, xp: 0, cash: 300, bank: 0, st: { str: 10, def: 10, spd: 10, dex: 10 }, e: 100, n: 15, h: 100, life: 100, t: now, inv: { drink: 1, med: 2 }, eq: {}, dex: [], mus: {}, fam: {}, req: {}, rel: {}, at: null, cd: {}, cx: 0, cs: {}, ge: 0, gym: 0, house: 0, imp: {}, hosp: 0, hospWhy: '', jail: 0, trip: null, job2: null, jt: 0, jh: {}, edu: [], course: null, stock: {}, story: 0, told: -1, perk: null, beat: {}, hitT: {}, fac: '', resp: 0, sp: '', pal: [], acts: [], seen: [], list: [], log: [], q: [], evt: now + 2 * MIN, raid: { e: 0, n: 0, p: 0, got: 0 }, cnt: {}, pt: 0, mp: 0, md: {}, mr: {}, neu: 0, ad: 0, bf: null, ch: [0, 0, 0], ms: [], mst: [0, 0, 0], mc: 0, bd: [], bo: [], corp: null, ws: [10, 10, 10], dep: null, loan: null, car: null, rs: 1, rt: 0, hs: 0, tw: { e: 0, z: {} }, tb: 0, side: {}, end: {}, pet: { on: '', own: {} }, furn: [], fp: {}, fcp: 0, auc: null, well: null, wb: 0, luck: null, gft: {}, bi: 0, bl: [], mail: [], mday: 0, mx: 0, dx: 0, ax: 0, load: '', pat: null, shop: null, pl: 1, px: 0, bp: { '0_0': 1, '3_1': 1, '4_2': 1, '12_0': 1, '13_1': 1, '15_3': 1 }, bj: null, hl: null, fnd: [], won: 0, lost: 0, crimes: 0, mute: true };
  for (const k in ORIGIN[job].st) s.st[k] += ORIGIN[job].st[k]; if (job == 'hack') s.inv.chip = 2; return s;
}
function migrate(d) { if (d?.v == 3) { const n = newState(d.name, d.job, d.col); const r = { ...n, ...d }; if (!d.bp) { r.pl = Math.max(1, Math.min(28, d.lvl | 0)); r.bp = { ...n.bp }; for (const k of [...Object.keys(r.inv), ...Object.values(r.eq)]) if (GEARS[k]) r.bp[GEARS[k].base.slice(1, -2)] = 1; } for (const k in r.inv) if (!ITEMS[k]) delete r.inv[k]; for (const k in r.rel) if (!FOLKS[k]) delete r.rel[k]; for (const k in r.eq) if (!GEARS[r.eq[k]]) delete r.eq[k]; return r; } if (d?.v == 2) { const s = newState(d.name, ORIGIN[d.job] ? d.job : 'blade', d.col); s.cash += 500 + Math.min(100, d.lvl | 0) * 30; s.old = 1; return s; } return null; }
const has = (S, e) => S.edu.includes(e), inv = (S, k) => S.inv[k] || 0, impLv = (S, k) => S.imp[k] || 0;
function give(S, k, n = 1) { S.inv[k] = inv(S, k) + n; if (S.inv[k] <= 0) delete S.inv[k]; else if (n > 0) { const b = GEARS[k]?.base || k; if (!S.dex.includes(b)) S.dex.push(b); } }
const humanity = S => Math.max(0, 100 - Object.values(S.imp).reduce((a, b) => a + b, 0) * 5);
const maxE = S => 100 + (has(S, 'e7') ? 25 : 0), maxN = S => Math.min(60, 15 + Math.floor(S.cx / 60)) + (has(S, 'e4') ? 5 : 0) + bon(S, 'nerve'), afx = (S, t) => { let v = 0; for (const k in S.eq) for (const [z, n] of GEARS[S.eq[k]]?.ax || []) if (AFX[z][1] == t) v += n; return v; }, maxL = S => Math.round((90 + S.lvl * 10) * (1 + bon(S, 'life') / 100));
const maxH = S => Math.round((HOMEMAX[S.house] + (S.job2 == 'club' ? 50 : 0) + (S.sp ? 25 : 0) + bestN(S) + bon(S, 'mood')) * (.4 + .6 * humanity(S) / 100));
const need = l => Math.round(30 * Math.pow(l, 1.75)), total = S => S.st.str + S.st.def + S.st.spd + S.st.dex;
const REG = { e: 5 * MIN / 5, n: 2 * MIN, h: 2 * MIN, life: 20e3 };   // 每点恢复所需毫秒
function sync(S, now) {   // 恢复四条状态，结算到期的事
  const dt = Math.max(0, now - S.t); S.t = now; const add = (k, mx, r) => { if (S[k] < mx) S[k] = Math.min(mx, S[k] + dt / r); };
  add('e', maxE(S), REG.e / (1 + impLv(S, 'heart') * .08)); add('n', maxN(S), REG.n); add('life', maxL(S), REG.life * 100 / maxL(S)); if (S.h < maxH(S)) add('h', maxH(S), REG.h * 100 / maxH(S)); else if (S.h > maxH(S)) S.h = Math.max(maxH(S), S.h - dt / 20e3);
  const ev = []; if (S.course && now >= S.course.t) { S.edu.push(S.course.k); cnt(S, 'edu'); ev.push(`课程结业：${EDU[S.course.k].n}，${EDU[S.course.k].d}`); S.course = null; }
  if (S.trip && !S.trip.at && now >= S.trip.t) { if (S.trip.back) { ev.push('你回到了临渊市。'); S.trip = null; } else { S.trip.at = 1; cnt(S, 'trip'); ev.push(`抵达${TRIP[S.trip.k].n}。`); } }
  S.ad = Math.max(0, S.ad - dt / (24 * HR) * 20); if (S.bf && now > S.bf[1]) S.bf = null; if (S.ch[0] && now > S.ch[1]) { if (S.ch[0] >= 5) ev.push(`连击断在了 ${S.ch[0]} 下。`); S.ch = [0, 0, S.ch[2]]; }
  if (S.loan && now > S.loan.t) { const v = Math.ceil(owe(S, S.loan.t)), p = Math.min(v, S.cash + S.bank), c = Math.min(S.cash, p); S.cash -= c; S.bank -= p - c; if (p >= v) { S.loan = null; ev.push(`贷款到期，讨债人收走 ${fmt(v)}。`); } else { S.loan = { v: v - p, s: now, t: now + 24 * HR }; hosp(S, now, 40, '还不上贷款，被讨债人打伤'); ev.push(`你还不上贷款，挨了一顿打。还欠 ${fmt(v - p)}，宽限一天。`); } }
  for (const m of ev) log(S, m, now); const md = medals(S); if (md.length) ev.push(`获得奖章：${md.join('、')}`); return ev;
}
function log(S, m, t = Date.now()) { S.log.unshift([t, m]); S.log.length = Math.min(S.log.length, 60); }
function gainXp(S, x) { S.xp += x; let u = 0; while (S.xp >= need(S.lvl)) { S.xp -= need(S.lvl); S.lvl++; u++; } if (u) { S.e = Math.max(S.e, maxE(S)); S.n = Math.max(S.n, maxN(S)); S.life = maxL(S); log(S, `升到 ${S.lvl} 级，精力和胆量已回满。`); } return u; }
function stop(S, now, o = {}) { if (S.hosp > now) return `你在住院，还要 ${dur(S.hosp - now)}`; if (S.jail > now) return `你在拘留所，还要 ${dur(S.jail - now)}`; if (S.trip && !o.trip) return S.trip.at && o.away ? '' : '你不在临渊市'; return ''; }
const hospF = S => (has(S, 'e5') ? .7 : 1) * (S.job2 == 'clinic' ? .75 : 1) * (1 - Math.min(50, bon(S, 'hosp')) / 100);
function hosp(S, now, min, why) { S.hosp = Math.max(S.hosp, now) + min * MIN * hospF(S); S.hospWhy = why; S.life = Math.max(1, Math.min(S.life, maxL(S) * .2)); }
const gearSum = (S, f) => Object.values(S.eq).reduce((a, id) => a + (GEARS[id] ? f(GEARS[id]) : 0), 0);
const arOf = S => 1 + gearSum(S, g => g.ar || 0), musBonus = S => Object.values(S.mus).reduce((a, b) => a + b, 0);
const eff = S => Object.keys(ST).map((k, si) => { const i = Object.keys(IMP).find(q => IMP[q].s == k); return Math.round(S.st[k] * (1 + impLv(S, i) * .08) * (has(S, 'e8') ? 1.1 : 1) * (1 + bon(S, 'stat') / 100) * buff(S, si) * (1 - loadHit(S)) * (1 + musBonus(S) / 100 + gearSum(S, g => g.mk == si || g.mk == 5 ? g.mv : 0) / 100)); });

function crimeChance(S, i) { const s = S.cs[i] || 0; return Math.min(96, Math.round(66 - (i < 10 ? i * 4.5 : 40.5 + (i - 9) * 1.5) + Math.min(100, s) * .5 + (S.job == 'hack' ? 4 : 0) + (has(S, 'e1') ? 5 : 0) + impLv(S, 'port') * 2 + (S.job2 == 'data' ? 4 : 0) + (S.perk == 'guard' ? 6 : 0) + gearSum(S, g => g.mk == 4 ? g.mv * .5 : 0) + bon(S, 'crime'))); }
const pick = a => a[Math.random() * a.length | 0];
function crime(S, i, now) {
  const c = CRIMES[i], b = stop(S, now); if (b) return { err: b }; if (S.cx < c.need) return { err: '经验不够' }; if (S.n < c.c) return { err: '胆量不够' }; S.n -= c.c; S.crimes++; const s = S.cs[i] || 0, p = crimeChance(S, i); S.cs[i] = Math.min(1e9, s + 2 / (1 + s / 25));
  if (Math.random() * 100 < p) { const cash = Math.round(c.pay * (.6 + Math.random() * .8) * (S.perk == 'deal' ? 1.3 : 1)), r = { ok: 1, t: pick(c.ok), cash }; cnt(S, 'crime'); S.cash += cash; S.cx += c.c; if (Math.random() < c.ip) { r.it = c.it; give(S, c.it); } if (Math.random() < .5) { r.m = randMat(null, i / 2); give(S, r.m); } r.up = gainXp(S, c.c * (2 + i * .5)); return r; }
  S.cx += c.c * .2; gainXp(S, c.c * .5); if (Math.random() < .62) return { t: pick(c.no) };
  const r = { bad: 1, t: pick(c.bad) }; if (c.jail && Math.random() < .6) { r.jail = Math.max(1, Math.round(c.jail * (1 - Math.min(60, bon(S, 'jail')) / 100))); S.jail = now + r.jail * MIN; log(S, `${c.n}失手，被拘留 ${r.jail} 分钟。`); } else { const m = Math.round(4 + i * 3); hosp(S, now, m, c.n + '时受伤'); r.hosp = m; log(S, `${c.n}失手，送医 ${m} 分钟。`); } return r;
}
function escape(S, now) { if (S.jail <= now) return; if (S.n < 5) return { err: '胆量不够' }; S.n -= 5; if (Math.random() < .4) { S.jail = 0; return { ok: 1, t: '你跟着清洁机器人走出了大门。' }; } S.jail += 5 * MIN; return { t: '通风管比看上去窄。拘留延长 5 分钟。' }; }
const bail = (S, now) => Math.ceil((S.jail - now) / MIN) * (30 + S.lvl * 12);
const gymOk = (S, i) => S.ge >= GYMS[i][2];
function train(S, k, times, now) {
  const b = stop(S, now); if (b) return { err: b }; let n = 0, g = 0; const m = GYMS[S.gym][1] * (has(S, 'e2') ? 1.1 : 1) * (S.perk == 'free' ? 1.2 : 1) * (S.fb || 1) * (1 + bon(S, 'gym') / 100);
  while (n < times && S.e >= 10) { S.e -= 10; S.ge += 10; const v = m * .55 * (1 + S.h / 250) * (1 + Math.min(S.st[k], 4000) / 900) * (.92 + Math.random() * .16); S.st[k] += v; g += v; S.h = Math.max(0, S.h - 5); n++; } if (!n) return { err: '精力不够' }; cnt(S, 'train', n * 10); gainXp(S, n * 1.5); return { ok: 1, n, g };
}
// 袭击：结果用文字逐回合记录。对手 {n, l, st:[力,防,速,敏], wp, ar}
const HITS = ['一记直拳', '扫腿', '肘击', '贴身短打', '借墙反踢'], MISS = ['擦着衣角过去', '打在了霓虹灯牌上', '落进了积水里', '被侧身让开'];
function fight(S, T) {
  const me = { n: S.name, st: eff(S), life: S.life, wp: (GEARS[S.eq.wp]?.wp || 1) * xamm(S), ar: arOf(S), w: GEARS[S.eq.wp]?.sn, cr: bon(S, 'crit'), cd: bon(S, 'cdmg'), le: bon(S, 'leech') }, he = { n: T.n, st: T.st, life: 90 + T.l * 10, wp: ITEMS[T.wp]?.wp || (T.npc ? 1 + T.l * .03 : 1), ar: T.ar || (T.npc ? 1 + T.l * .025 : 1), w: ITEMS[T.wp]?.sn || 0 }, lines = [], mx = he.life, st0 = S.life; let win = 0;
  const go = (a, b, mine) => { const q = a.st[2] / (a.st[2] + b.st[3]), hit = Math.max(.12, Math.min(.95, q * 1.5 - .1)); if (Math.random() > hit) return lines.push([mine, `${a.n}的攻击${pick(MISS)}。`]); const r = a.st[0] / (a.st[0] + b.st[1] * b.ar), cr = Math.random() < .1 + (a.cr || 0) / 100, v = Math.max(1, Math.round(38 * r * r * a.wp * (.8 + Math.random() * .4) * (cr ? 1.8 + (a.cd || 0) / 100 : 1))); b.life = Math.max(0, b.life - v); if (a.le) a.life = Math.min(maxL(S), a.life + v * a.le / 100); lines.push([mine, `${a.n}用${a.w || pick(HITS)}${cr ? '暴击' : '命中'}，造成 ${v} 点伤害。`]); };
  let first = me.st[2] >= he.st[2]; for (let r = 0; r < 25; r++) { go(first ? me : he, first ? he : me, first); if (me.life <= 0 || he.life <= 0) break; go(first ? he : me, first ? me : he, !first); if (me.life <= 0 || he.life <= 0) break; } win = he.life <= 0 ? 1 : me.life <= 0 ? -1 : 0; S.life = Math.max(1, me.life); return { lines, win, left: he.life / mx, lost: st0 - S.life };
}
function attack(S, T, now) {
  const b = T.city ? stop(S, now, { away: 1 }) || (S.trip?.k != T.city && '对方不在这座城市') : stop(S, now); if (b) return { err: b }; if (S.e < 25) return { err: '需要 25 点精力' }; if ((S.hitT[T.key] || 0) > now) return { err: `对方还在养伤，${dur(S.hitT[T.key] - now)}后再来` }; if (S.life < maxL(S) * .25) return { err: '生命太低，先恢复一下' };
  S.e -= 25; const r = fight(S, T); xamm(S, 1); if (r.win > 0) { S.won++; S.beat[T.key] = (S.beat[T.key] || 0) + 1; r.resp = Math.max(1, Math.round(T.l / Math.max(3, S.lvl) * 4)); S.resp += r.resp; S.hitT[T.key] = now + (T.npc ? 20 : 60) * MIN; gainXp(S, 8 + T.l * 5); cnt(S, 'win'); r.ch = chain(S, now); if (T.npc) { r.bd = claim(S, T.key, now); if (Math.random() < (T.city ? .8 : .3)) r.dr = dropGear(S, GLV.filter(v => v <= T.l).length - 1, T.city ? 1 : .3); if (Math.random() < (T.city ? .35 : .08)) { r.bp = rbp(S); r.bn = getBp(S, r.bp); } } } else if (r.win < 0) { S.lost++; hosp(S, now, 12 + Math.min(30, T.l), `袭击${T.n}失败`); log(S, `你袭击${T.n}，被打进了医院。`); } return r;
}
function spoil(S, T, way) { if (way == 'mug') { const c = Math.round(T.npc ? T.c * (.7 + Math.random() * .6) : Math.min(T.c * .05, 2000 * S.lvl)); S.cash += c; return { cash: c, t: `你从${T.n}身上拿走 ${fmt(c)} 信用点。` }; } if (way == 'hosp') { S.resp += 2; return { t: `你把${T.n}送进了医院，声望额外 +2。` }; } gainXp(S, 6 + T.l * 3); return { t: `你转身离开，${T.n}记住了你的背影，经验额外 +${6 + T.l * 3}。` }; }

const rankOf = S => { const h = S.jh[S.job2] || 0; let r = 0; while (RANK[r + 1] && h >= RANK[r + 1][2]) r++; return r; };
const wage = S => S.job2 ? JOBS[S.job2].pay * RANK[rankOf(S)][1] * (has(S, 'e3') ? 1.25 : 1) * (S.perk == 'deal' ? 1.3 : 1) * (1 + (S.ws[0] + S.ws[1] + S.ws[2] - 30) / 1500) * (1 + bon(S, 'wage') / 100) : 0;
const worked = (S, now) => S.job2 ? Math.min(12, (now - S.jt) / HR) : 0;
function payday(S, now) { const h = worked(S, now); if (h < .05) return 0; const c = Math.round(wage(S) * h); S.cash += c; S.jh[S.job2] = (S.jh[S.job2] || 0) + h; WS[S.job2].forEach((v, i) => S.ws[i] += v * h); S.jt = now; return c; }
const cap = S => 8 + (has(S, 'e6') ? 6 : 0) + Math.floor(bon(S, 'bag')), tripMs = (S, k) => TRIP[k].m * MIN * (has(S, 'e6') ? .8 : 1);
const hash = n => { let x = Math.imul(n ^ 0x9E3779B9, 0x85EBCA6B); x ^= x >>> 13; x = Math.imul(x, 0xC2B2AE35); return ((x ^ x >>> 16) >>> 0) / 4294967296; };
function price(k, now) { const [, b, v] = STOCK[k], i = Object.keys(STOCK).indexOf(k) + 1, t = now / HR, s = Math.floor(now / (10 * MIN)); return b * Math.exp(v * (Math.sin(t / 7 + i * 2) * 1.6 + Math.sin(t / 31 + i) * 2 + Math.sin(t / 2.3 + i * 5) * .7 + (hash(s * 7 + i * 1013) - .5) * 1.2)); }
const sellAt = (k, now) => { const T = TRIP[ITEMS[k].trade]; return T ? Math.round(T.sell * (.8 + hash(Math.floor(now / (6 * HR)) * 31 + T.m) * .4)) : Math.round((ITEMS[k].v || 0) * (ITEMS[k].slot ? .3 : .5)); }, selling = (S, k, now) => Math.round(sellAt(k, now) * (1 + bon(S, 'sell') / 100));
const buyAt = (S, k) => Math.round((ITEMS[k].p || ITEMS[k].v) * (S.job2 == 'shop' ? .9 : 1));
const impCost = (S, k) => { const m = impLv(S, k), o = { cash: Math.round(1500 * Math.pow(4.2, m)), scrap: 5 + m * 6, chip: 2 + m * 4 }; if (m) o.nerve = m * 3; if (m > 2) o.mem = (m - 2) * 4; return o; };
const canImp = (S, k) => impLv(S, k) < 5 && Object.entries(impCost(S, k)).every(([i, n]) => i == 'cash' ? S.cash >= n : inv(S, i) >= n);
function install(S, k) { if (!canImp(S, k)) return false; for (const [i, n] of Object.entries(impCost(S, k))) i == 'cash' ? S.cash -= n : give(S, i, -n); S.imp[k] = impLv(S, k) + 1; return true; }
function useItem(S, k, now) { const I = ITEMS[k]; if (I.use) return eat(S, k, now); if (!inv(S, k)) return { err: '没有了' }; if (I.fx) return I.fx(S, now); if (k == 'key') { if (S.jail <= now) return { err: '你没有被拘留' }; S.jail = 0; } else if (S.jail > now) return { err: '拘留所里不能用' }; if (I.cd && (S.cd[k] || 0) - now > I.cd * MIN * 2) return { err: `身体吃不消，${dur(S.cd[k] - now - I.cd * MIN * 2)}后再用` }; if (I.cd) S.cd[k] = Math.max(now, S.cd[k] || 0) + I.cd * MIN; if (k == 'drink') S.e = Math.min(maxE(S) * 1.5, S.e + 25); if (k == 'candy') S.h = Math.min(maxH(S) * 1.5 + 60, S.h + 60); if (k == 'med') { S.life = Math.min(maxL(S), S.life + maxL(S) * .4); if (S.hosp > now) S.hosp = Math.max(now, S.hosp - 20 * MIN); } give(S, k, -1); return { ok: 1, t: `${I.n}：${I.d}` }; }
// 食物与药：同类共享冷却
function eat(S, k, now) { const I = ITEMS[k], u = I.use, c = 'x' + u; if (!inv(S, k)) return { err: '没有了' }; if (S.jail > now) return { err: '拘留所里不能用' }; const w = { h: 20, e: 60, n: 60, l: 10 }[u] * MIN; if ((S.cd[c] || 0) - now > w * 2) return { err: `身体吃不消，${dur(S.cd[c] - now - w * 2)}后再用` }; S.cd[c] = Math.max(now, S.cd[c] || 0) + w; if (u == 'h') S.h = Math.min(maxH(S) * 1.5 + 60, S.h + I.x); if (u == 'e') S.e = Math.min(maxE(S) * 1.5, S.e + I.x); if (u == 'n') S.n = Math.min(maxN(S) * 1.5, S.n + I.x); if (u == 'l') { S.life = Math.min(maxL(S), S.life + maxL(S) * I.x / 100); if (S.hosp > now) S.hosp = Math.max(now, S.hosp - I.x / 2 * MIN); } give(S, k, -1); return { ok: 1, t: `${I.n}：${I.d}` }; }
// 材料、探索、制造、博物馆
const gradeAt = g => Math.max(0, Math.min(5, Math.floor(g) + (Math.random() < g % 1 ? 1 : 0) + (Math.random() < .12 ? 1 : 0) - (Math.random() < .35 ? 1 : 0)));
const matId = (c, b, g) => `m${CK.indexOf(c)}_${b}_${g}`, randMat = (c, g) => matId(c || pick(CK), Math.random() * 12 | 0, gradeAt(g));
const hereK = S => S.trip?.at ? S.trip.k : 'home';
const dropGear2 = (S, g) => gid(`g${Math.random() * 18 | 0}_${Math.random() * 6 | 0}_${g}`, rollQ(0));
function explore(S, i, now) { const b = stop(S, now, { away: 1 }), k = hereK(S), C = CITY[k], a = C.a[i]; if (b) return { err: b }; if (S.e < 5) return { err: '精力不够' }; S.e -= 5; const r = { ok: 1, t: a[2], got: {} }, fr = famRank(S, k, i), n = 1 + (Math.random() * 3 | 0) + (Math.random() < fr * .3 ? 1 : 0), add = (id, q) => { give(S, id, q); r.got[id] = (r.got[id] || 0) + q; }; for (let q = 0; q < n; q++) add(randMat(a[1], C.g + Math.min(.8, S.lvl / 40) + fr * .15), 1); S.fam[k + i] = (S.fam[k + i] || 0) + 1; if (Math.random() < .1 + fr * .03) add(`c${Object.keys(CITY).indexOf(k)}_${Math.random() * 20 | 0}`, 1); if (Math.random() < .08) { const f = pick(Object.keys(FOODS).filter(x => FOODS[x].g <= C.g)); add(f, 1); } if (Math.random() < .06) add(dropGear2(S, C.g), 1); if (Math.random() * 100 < bon(S, 'find')) add(randMat(a[1], C.g), 1); if (ownZone(S, k, i)) add(randMat(a[1], C.g), 1); if (Math.random() < (fest(now) ? .1 : .05)) { r.bp = rbp(S); r.bn = getBp(S, r.bp); } cnt(S, 'exp'); gainXp(S, 1 + C.g); return r; }
const FAM = [['生面孔', 0], ['眼熟', 15], ['街坊', 50], ['自己人', 120]], famRank = (S, k, i) => { const f = S.fam[k + i] || 0; let r = 0; while (FAM[r + 1] && f >= FAM[r + 1][1]) r++; return r; };
function reqOf(k, i, now) { const slot = Math.floor(now / (6 * HR)), ci = Object.keys(CITY).indexOf(k), h = hash(slot * 41 + ci * 211 + i * 17), g = CITY[k].g, n = 4 + (h * 5 | 0); return { slot, c: CITY[k].a[i][1], g, n, cash: Math.round(GP[g] * n * 1.6 + 120) }; }   // 街区委托，每 6 小时一换
const reqDone = (S, k, i, now) => S.req[k + i] == reqOf(k, i, now).slot;
function doReq(S, k, i, now) { const r = reqOf(k, i, now); if (hereK(S) != k || reqDone(S, k, i, now) || matSum(S, r.c, r.g) < r.n) return null; takeMat(S, r.c, r.g, r.n); S.req[k + i] = r.slot; S.cash += r.cash; S.fam[k + i] = (S.fam[k + i] || 0) + 6; const ci = Object.keys(CITY).indexOf(k), miss = CURIO.map((_, q) => `c${ci}_${q}`).filter(x => !S.dex.includes(x)); r.cur = miss.length && Math.random() < .5 ? pick(miss) : pick(Object.keys(FOODS).filter(x => FOODS[x].g <= r.g)); give(S, r.cur); gainXp(S, 10 + r.g * 12); return r; }
const matList = (S, c, g) => Array.from({ length: 12 }, (_, b) => matId(c, b, g)).filter(id => inv(S, id));
const matSum = (S, c, g) => matList(S, c, g).reduce((a, id) => a + inv(S, id), 0);
function takeMat(S, c, g, n, keep) { for (const id of matList(S, c, g).sort((a, b) => inv(S, b) - inv(S, a))) { if (id == keep) continue; const q = Math.min(n, inv(S, id)); give(S, id, -q); n -= q; if (!n) return; } }
const FEST = [Date.UTC(2026, 11, 28, 6), Date.UTC(2027, 0, 8, 6)], fest = now => now >= FEST[0] && now < FEST[1];   // 跨年活动
// 打印：图纸（装备种类_厂牌）决定打什么，打印等级决定打出几级的装备
const ptier = S => GLV.findLastIndex(v => S.pl >= v), pneed = l => Math.round(10 * (GLV.findLastIndex(v => l >= v) + 1) * (2 + .02 * Math.pow(l, 1.8))), BPK = [...WK, ...AK].flatMap((k, i) => MAKER.map((m, j) => `${i}_${j}`)), bpn = k => { const [i, j] = k.split('_'); return `${MAKER[j][0]}${[...WK, ...AK][i][0]}图纸`; }, bpCost = k => Math.round((k.split('_')[0] < 12 ? 2400 : 1200) * (1 + k.split('_')[1] * .15));
function pgain(S, x) { let u = 0; S.px += x; while ( S.px >= pneed(S.pl)) { S.px -= pneed(S.pl); S.pl++; u = 1; } if (u) log(S, `打印等级升到 ${S.pl}。`); return u; }
function getBp(S, k) { const nw = !S.bp[k]; if (nw) S.bp[k] = 1; else pgain(S, 10 * (ptier(S) + 1)); return nw; }   // 重复的图纸拆成打印经验
const rbp = S => { const L = Math.random() < .7 ? BPK.filter(k => !S.bp[k]) : BPK; return pick(L.length ? L : BPK); }, bpShop = now => [0, 1, 2, 3].map(i => BPK[hash(Math.floor(now / (6 * HR)) * 41 + i * 613) * 108 | 0]).filter((k, i, a) => a.indexOf(k) == i);
function recipe(id) { const G = GEARS[id], k = [...WK, ...AK][G.ki]; return { main: matId(k[1], (G.mk * 2 + G.ki) % 12, G.t), mn: 1 + Math.ceil(G.t / 2), a: k[1], an: 3, b: k[2], bn: 3, g: G.t, cash: Math.round(G.v * .12), lv: G.lv }; }
function canCraft(S, id) { if (!S.bp[GEARS[id].base.slice(1, -2)] || GEARS[id].t > ptier(S)) return false; const r = recipe(id); return S.lvl >= r.lv && S.cash >= r.cash && inv(S, r.main) >= r.mn && matSum(S, r.a, r.g) - r.mn >= r.an && matSum(S, r.b, r.g) >= r.bn; }
// 品质：制造、掉落、进货都随机出品质；校准能把一件装备提升一档
const QW = [15, 47, 23, 10, 4, 1], rollQ = (luck = 0, r = Math.random()) => { const w = QW.map((x, i) => i < 2 ? x / (1 + luck) : x * (1 + luck * (i - 1) * .5)); let v = r * w.reduce((a, b) => a + b), i = 0; while (i < 5 && (v -= w[i]) > 0) i++; return i; };
const luckOf = S => Math.min(1.6, (S.pl - 1) * .055), dropGear = (S, t, luck) => { const id = gid(`g${Math.random() * 18 | 0}_${Math.random() * 6 | 0}_${Math.max(0, Math.min(5, t))}`, rollQ(luck)); give(S, id); return id; };
const score = G => G ? (1 + G.t * .9) * QMs[G.g] * (G.f || 1) : 0, QMs = [.8, 1, 1.2, 1.5, 1.9, 2.5], better = (S, id) => { const G = GEARS[id]; return G && S.lvl >= G.lv && score(G) > score(GEARS[S.eq[G.slot]]); };
const CAL = [95, 80, 55, 35, 18], calCost = id => { const G = GEARS[id], k = [...WK, ...AK][G.ki]; return { c: k[1], g: G.t, n: 3 + G.g * 2, cash: Math.round(GPR[G.t] * (G.ki < 12 ? 1 : .35) * [.15, .3, .7, 1.8, 5][G.g]), p: CAL[G.g] }; };
function calib(S, id) { const G = GEARS[id]; if (!G || G.g > 4 || !inv(S, id)) return { err: '不能再提升了' }; const c = calCost(id); if (S.cash < c.cash) return { err: '信用点不够' }; if (matSum(S, c.c, c.g) < c.n) return { err: '材料不够' }; S.cash -= c.cash; takeMat(S, c.c, c.g, c.n); if (Math.random() * 100 >= c.p) return { t: '校准失败，材料用掉了，装备没有损坏。' }; const nid = gid(G.base, G.g + 1) + (G.pl ? '@' + G.pl : ''); give(S, id, -1); give(S, nid); return { ok: 1, id: nid }; }
function craft(S, id) { if (!canCraft(S, id)) return false; const r = recipe(id); S.cash -= r.cash; give(S, r.main, -r.mn); takeMat(S, r.a, r.g, r.an); takeMat(S, r.b, r.g, r.bn); const nid = gid(GEARS[id].base, rollQ(luckOf(S))) + '@' + S.pl; give(S, nid); cnt(S, 'craft'); gainXp(S, 5 + r.g * 12); pgain(S, 10 * (r.g + 1) + GEARS[nid].g * 2); return nid; }
function reforge(S, main) { const M = MATS[main]; if (matSum(S, M.mat, M.g) - inv(S, main) < 3) return false; takeMat(S, M.mat, M.g, 3, main); give(S, main); return true; }   // 3 个同类换 1 个指定
function refine(S, c, g) { if (g > 4 || matSum(S, c, g) < 5) return null; takeMat(S, c, g, 5); const id = matId(c, Math.random() * 12 | 0, g + 1); give(S, id); return id; }   // 5 个升 1 阶
function equip(S, id) { const G = GEARS[id]; if (!G || !inv(S, id) || S.lvl < G.lv) return false; if (S.eq[G.slot]) give(S, S.eq[G.slot]); give(S, id, -1); S.eq[G.slot] = id; return true; }
const curioN = (S, k) => { const i = Object.keys(CITY).indexOf(k); return CURIO.filter((_, q) => S.dex.includes(`c${i}_${q}`)).length; }, MUS = [5, 12, 20];
function museum(S, k) { const m = S.mus[k] || 0; if (m >= 3 || curioN(S, k) < MUS[m]) return false; S.mus[k] = m + 1; return true; }
function stockOf(S, k, now) { const C = CITY[k], day = Math.floor(now / (6 * HR)), g = k == 'home' ? Math.min(2, S.lvl / 7 | 0) : C.g, ci = Object.keys(CITY).indexOf(k), out = []; for (let i = 0; out.length < 8 && i < 60; i++) { const t = Math.max(0, g - (i % 3 == 2 ? 1 : 0)), id = `g${hash(day * 97 + i * 13 + ci * 1009) * 18 | 0}_${hash(day * 31 + i * 57 + ci * 2003) * 6 | 0}_${t}` + ['_0', '', '', '_2', '_2', '_3', '', '_4'][hash(day * 11 + i * 29 + ci * 3001) * (i % 4 ? 6 : 8) | 0]; if (!out.includes(id)) out.push(id); } return out; }
const foodOf = (k, now) => { const ci = Object.keys(CITY).indexOf(k), day = Math.floor(now / (6 * HR)); return [0, 1, 2, 3].flatMap(f => [0, 1].map(j => `f${f}_${hash(day * 7 + f * 91 + j * 17 + ci * 503) * [10, 8, 6, 6][f] | 0}_${Math.min(3, Math.max(0, Math.ceil(CITY[k].g / 2) - j))}`)); };
const reqVal = (S, [k, v]) => k == 'cash' ? [S.cash, v, '信用点'] : k == 'lvl' ? [S.lvl, v, '等级'] : k == 'tot' ? [total(S), v, '战斗属性总和'] : k == 'cx' ? [S.cx, v, '犯罪经验'] : k == 'beat' ? [S.beat[v] || 0, 1, `击败${NPC.find(n => n.key == v).n}`] : k == 'port' ? [impLv(S, 'port'), v, '安装深潜接口'] : [inv(S, k), v, ITEMS[k].n];
const canStory = S => STORYQ[S.story] && STORYQ[S.story].req.every(r => { const [a, b] = reqVal(S, r); return a >= b; });
function doStory(S) { if (!canStory(S)) return false; const m = STORYQ[S.story]; for (const [k, v] of m.req) if (k == 'cash') S.cash -= v; else if (ITEMS[k]) give(S, k, -v); S.cash += m.pay; S.story++; log(S, `主线完成：${m.n}，获得 ${fmt(m.pay)} 信用点。`); return true; }
// 居民来往：S.rel[编号] = [交情, 上次聊天, 本轮送礼次数, 上次帮忙, 已领到第几档谢礼]，时间以分钟计
const relOf = (S, id) => S.rel[id] || [0, 0, 0, 0, 0], tie = (S, id) => { const v = relOf(S, id)[0]; let r = 0; while (TIE[r + 1] && v >= TIE[r + 1][1]) r++; return r; };
const bestN = S => { let n = 0; for (const k in S.rel) if (S.rel[k][0] >= 140) n++; return n; }, CHAT = 240, HELP = 720, mins = now => Math.floor(now / MIN);
const near = (S, id, now) => stop(S, now, { away: 1 }) || (hereK(S) != FOLKS[id].k ? '对方不在这座城市' : '');
function chatTo(S, id, now) { const b = near(S, id, now); if (b) return { err: b }; const r = [...relOf(S, id)], m = mins(now); if (m - r[1] < CHAT) return { err: `刚聊过，${dur((r[1] + CHAT - m) * MIN)}后再来` }; r[0] += 3; r[1] = m; r[2] = 0; S.rel[id] = r; cnt(S, 'chat'); for (const m of S.ms) if (m.k == 'meet' && m.v == id) m.ok = 1; gainXp(S, 2 + CITY[FOLKS[id].k].g); return { ok: 1, thank: thanks(S, id) }; }
const giftFor = (S, id) => { for (let g = 0; g < 6; g++) { const m = matList(S, FOLKS[id].like, g)[0]; if (m) return m; } return null; };
function giveTo(S, id, now) { const b = near(S, id, now); if (b) return { err: b }; const r = [...relOf(S, id)], m = mins(now), it = giftFor(S, id); if (m - r[1] >= CHAT) return { err: '先打个招呼再送' }; if (r[2] >= 3) return { err: '今天送得够多了' }; if (!it) return { err: '你没有对方喜欢的材料' }; give(S, it, -1); const v = 3 + MATS[it].g * 2; r[0] += v; r[2]++; S.rel[id] = r; return { ok: 1, it, v, thank: thanks(S, id) }; }
function thanks(S, id) { const r = S.rel[id], p = FOLKS[id], t = tie(S, id); if (t < 3 || r[4] >= t) return null; const got = {}, C = CITY[p.k], ci = Object.keys(CITY).indexOf(p.k), add = (k, n) => { give(S, k, n); got[k] = (got[k] || 0) + n; }; if (r[4] < 3) add(`c${ci}_${hash(ci * 97 + p.d * 31 + p.n.charCodeAt(0)) * 20 | 0}`, 1); if (t >= 4) add(matId(p.like, hash(p.n.charCodeAt(0)) * 12 | 0, Math.min(5, C.g + 1)), 4); r[4] = t; return got; }
function askHelp(S, id, now) {
  const b = near(S, id, now); if (b) return { err: b }; if (tie(S, id) < 2) return { err: '还没熟到能开口的程度' }; const r = [...relOf(S, id)], m = mins(now), p = FOLKS[id], g = CITY[p.k].g, x = tie(S, id) - 1; if (m - r[3] < HELP) return { err: `对方刚帮过你，${dur((r[3] + HELP - m) * MIN)}后再开口` }; r[3] = m; S.rel[id] = r; let t = '';
  if (p.aid == 'm') { S.life = Math.min(maxL(S), S.life + maxL(S) * .3); t = '生命 +30%'; } if (p.aid == 'e') { S.e += 5 + x * 3; t = `精力 +${5 + x * 3}`; } if (p.aid == 'h') { S.h = Math.min(maxH(S) * 1.5 + 60, S.h + 15 + x * 10); t = `心情 +${15 + x * 10}`; }
  if (p.aid == 'x') { const v = x * (1 + g); S.cx += v; S.n = Math.min(maxN(S) * 1.5, S.n + 2); t = `犯罪经验 +${v}，胆量 +2`; } if (p.aid == 't') { const k = pick(Object.keys(ST)), v = +(x * (1 + g) * .8).toFixed(1); S.st[k] += v; t = `${ST[k]} +${v}`; }
  if (p.aid == 'g') { const k = randMat(p.like, g); give(S, k, 1 + x); t = `${ITEMS[k].n} ×${1 + x}`; } if (p.aid == 'c') { const v = Math.round(GP[g] * 3 * x); S.cash += v; t = `信用点 +${fmt(v)}`; } return { ok: 1, t };
}

// ==================== 成长：加成、奖章、功绩、点数、神经片 ====================
const DAY = 24 * HR, cnt = (S, k, n = 1) => { S.cnt[k] = (S.cnt[k] || 0) + n; }, WS = { clinic: [.4, 1.2, .8], shop: [1.4, .3, .7], club: [.6, .5, 1.3], data: [.2, 1.8, .4] }, WSN = ['体力', '智力', '耐力'];
const MERIT = { nerve: ['胆大', '胆量上限 +1', 1], life: ['命硬', '生命上限 +5%', 5], crime: ['手熟', '犯罪成功率 +0.5%', .5], gym: ['苦练', '训练效果 +2%', 2], stat: ['好身手', '四项战斗属性 +1.5%', 1.5], wage: ['勤快', '工资 +4%', 4], hosp: ['恢复快', '住院时间 -3%', 3], jail: ['有关系', '拘留时间 -4%', 4], load: ['底子好', '神经片依赖 -4%', 4], bank: ['会算账', '定存利息 +5%', 5], corp: ['会用人', '公司收入 +3%', 3], race: ['车感', '赛车表现 +2%', 2], hunt: ['直觉', '狩猎成功率 +2%', 2] };
let xamm = () => 1, xbon = () => 0;   // 扩展规则（more.js）提供的加成
function bon(S, t) { let v = (S.mr[t] || 0) * (MERIT[t]?.[2] || 0) + afx(S, t) + xbon(S, t); for (const e of S.edu) { const b = EDU[e]?.b; if (b) for (let i = 0; i < b.length; i += 2) if (b[i] == t) v += b[i + 1]; } if (S.corp && stars(S) >= 3) { const c = CORP[S.corp.k]; if (c.b[0] == t) v += c.b[1] * (stars(S) - 2); } return v; }
const buff = (S, si) => S.bf ? (S.bf[0] == 'iron' && si < 2 || S.bf[0] == 'cat' && si > 1 ? 1.3 : 1) : 1, loadHit = S => S.ad < 40 ? 0 : Math.min(.3, S.ad / 900);
const TRACK = [   // 每条 5 枚：[名, 单位, 取值, 五档]
  ['惯犯', '次犯罪得手', S => S.cnt.crime || 0, [10, 100, 500, 2000, 10000]], ['街头霸王', '次袭击获胜', S => S.won, [3, 25, 100, 500, 2500]], ['铁人', '点精力用于训练', S => S.cnt.train || 0, [500, 5000, 25000, 100000, 400000]], ['拾荒者', '次探索', S => S.cnt.exp || 0, [20, 200, 1000, 5000, 20000]], ['巧手', '件装备由你打印', S => S.cnt.craft || 0, [3, 20, 80, 250, 648]],
  ['好人缘', '位居民认识你', S => Object.keys(S.rel).length, [5, 28, 90, 200, 336]], ['知心', '位知己', S => bestN(S), [1, 5, 20, 60, 150]], ['旅人', '次抵达别的城市', S => S.cnt.trip || 0, [2, 15, 60, 200, 800]], ['资历', '级', S => S.lvl, [5, 10, 20, 35, 60]], ['有钱人', '信用点身家', S => S.cash + S.bank, [1e4, 1e5, 1e6, 1e7, 1e8]], ['收藏家', '种物品入图鉴', S => S.dex.length, [30, 150, 500, 1000, 2000]],
  ['战斗机器', '点战斗属性总和', S => total(S), [200, 1000, 5000, 50000, 500000]], ['好学生', '门课程结业', S => S.edu.length, [1, 4, 8, 16, 24]], ['车手', '场赛车夺冠', S => S.cnt.race || 0, [1, 10, 40, 150, 500]], ['猎人', '次狩猎成功', S => S.cnt.hunt || 0, [5, 50, 200, 800, 3000]], ['可靠', '个任务完成', S => S.cnt.miss || 0, [2, 15, 60, 200, 700]], ['赏金客', '份悬赏到手', S => S.cnt.boun || 0, [1, 10, 40, 150, 500]], ['连击手', '下最长连击', S => S.ch[2], [5, 10, 25, 50, 100]], ['赌运', '次赢下赌局', S => S.cnt.bet || 0, [5, 50, 250, 1000, 5000]], ['救人者', '位玩家被你救治或捞出', S => S.cnt.heal || 0, [1, 5, 20, 60, 200]], ['夜行人', '次使用神经片', S => S.cnt.neu || 0, [1, 10, 40, 150, 500]], ['占街', '次抢地盘得手', S => S.cnt.turf || 0, [3, 25, 100, 400, 1500]]
], RN = ['铜', '银', '金', '铂', '遗物'];
function medals(S) { const out = []; TRACK.forEach(([n, , f, L], i) => { while ((S.md[i] || 0) < 5 && f(S) >= L[S.md[i] || 0]) { S.md[i] = (S.md[i] || 0) + 1; S.mp += S.md[i]; S.pt += S.md[i] * 5; out.push(`${RN[S.md[i] - 1]}“${n}”`); } }); return out; }
const buyMerit = (S, k) => { const l = S.mr[k] || 0; if (l >= 10 || S.mp < l + 1) return false; S.mp -= l + 1; S.mr[k] = l + 1; return true; };
const PTS = { e: ['回满精力', 25], n: ['回满胆量', 15], h: ['回满心情', 10], cash: ['换信用点', 20] };
function usePt(S, k) { if (S.pt < PTS[k][1]) return ''; S.pt -= PTS[k][1]; if (k == 'e') S.e = Math.max(S.e, maxE(S)); if (k == 'n') S.n = Math.max(S.n, maxN(S)); if (k == 'h') S.h = Math.max(S.h, maxH(S)); if (k == 'cash') { const v = 2000 + S.lvl * 600; S.cash += v; return `信用点 +${fmt(v)}`; } return PTS[k][0]; }
function takeNeu(S, k, now) {
  const [n, d, , cd, ad, od] = NEU[k]; if (!inv(S, 'z_' + k)) return { err: '没有了' }; if (S.jail > now) return { err: '拘留所里不能用' }; if (S.hosp > now && k != 'stitch') return { err: '住院时只能用缝线片' }; if (S.neu > now) return { err: `神经还没缓过来，${dur(S.neu - now)}后再用` };
  give(S, 'z_' + k, -1); cnt(S, 'neu'); S.ad += ad * (1 - Math.min(80, bon(S, 'load')) / 100); if (Math.random() * 100 < od) { S.neu = now + cd * 3 * MIN; S.e = S.n = 0; S.h = 0; S.ad += 40; hosp(S, now, 60, `${n}过载`); log(S, `${n}过载，你被送进诊所。`, now); return { bad: 1, t: `${n}过载。精力、胆量和心情清空，住院一小时。` }; }
  S.neu = now + cd * MIN; if (k == 'over') S.e = Math.min(maxE(S) * 3, S.e + 100); if (k == 'dream') S.h = Math.min(maxH(S) * 3, S.h * 2); if (k == 'cold') S.n += 10; if (k == 'iron' || k == 'cat') S.bf = [k, now + HR]; if (k == 'stitch') { S.hosp = Math.min(S.hosp, now); S.life = Math.max(S.life, maxL(S) / 2); } return { ok: 1, t: `${n}：${d}。依赖升到 ${Math.round(S.ad)}。` };
}
const detox = S => Math.round(S.ad * (20 + S.lvl * 12));
// ==================== 赚钱：公司、定存、贷款、赛车、狩猎 ====================
const CORP = {   // 开业费、员工位、主属性、三星起的老板福利
  noodle: { n: '面馆', p: 15000, m: 3, s: 2, b: ['gym', 2], d: '训练效果' }, wash: { n: '洗衣店', p: 40000, m: 3, s: 0, b: ['jail', 5], d: '拘留时间减免' }, clinic: { n: '小诊所', p: 120000, m: 4, s: 1, b: ['hosp', 5], d: '住院时间减免' }, garage: { n: '改车行', p: 300000, m: 4, s: 0, b: ['race', 4], d: '赛车表现' }, radio: { n: '地下电台', p: 800000, m: 5, s: 1, b: ['crime', 1], d: '犯罪成功率' },
  guard: { n: '保镖公司', p: 2e6, m: 5, s: 2, b: ['stat', 2], d: '战斗属性' }, trade: { n: '贸易行', p: 6e6, m: 6, s: 1, b: ['sell', 3], d: '卖出价格' }, lab: { n: '神经实验室', p: 2e7, m: 6, s: 1, b: ['load', 8], d: '神经片依赖减免' }, tv: { n: '全息电视台', p: 8e7, m: 7, s: 2, b: ['nerve', 2], d: '胆量上限' }, rig: { n: '轨道采矿', p: 4e8, m: 8, s: 0, b: ['life', 6], d: '生命上限' }
};
const staffV = (id, s) => { const p = FOLKS[id], i = Object.keys(FOLKS).indexOf(id); return Math.round((35 + hash(i * 71 + s * 977) * 65) * (1 + CITY[p.k].g * .12)); };
const stars = S => { const c = S.corp, L = [0, .3, 1, 2.5, 6, 14]; let r = 0; while (r < 5 && c.rev >= CORP[c.k].p * L[r + 1]) r++; return r; }, seats = S => CORP[S.corp.k].m + S.corp.up * 2;
const corpRate = S => { const c = S.corp, C = CORP[c.k], n = c.w.length; if (!n) return 0; const q = c.w.reduce((a, id) => a + staffV(id, C.s), 0) / n / 70; return C.p / 14 / 24 * (n / C.m) * q * (1 + stars(S) * .12) * (1 + (c.ad || 0) * .1) * (1 + bon(S, 'corp') / 100) * (1 + (S.ws[C.s] - 10) / 1000); };
const corpDue = (S, now) => S.corp ? corpRate(S) * Math.min(24, (now - S.corp.t) / HR) : 0;
function corpPay(S, now) { const v = Math.round(corpDue(S, now)); if (v < 1) return 0; const h = Math.min(24, (now - S.corp.t) / HR); S.cash += v; S.corp.rev += v; S.corp.t = now; S.ws = S.ws.map(x => x + h * .5); return v; }
const DEP = [[1, 2], [3, 7], [7, 18], [14, 42]], owe = (S, now) => S.loan ? S.loan.v * (1 + .1 * Math.ceil((now - S.loan.s) / DAY)) : 0, loanMax = S => S.lvl * 2500;
const CARS = [['二手甲壳', 6000, 30, 34, 40], ['雨刷二代', 35000, 45, 48, 44], ['掠水 GT', 180000, 62, 58, 60], ['龙门吊 V12', 900000, 82, 70, 58], ['白翎 S', 4500000, 88, 92, 84], ['候鸟王原型', 3e7, 118, 112, 108]], PART = ['极速', '加速', '操控'];
const eSk = v => v <= 100 ? v : 100 + Math.pow(v - 100, .6);
const TRACKS = [['雨棚街短道', '路窄弯多', .2, .3, .5, 200], ['沉塘码头环线', '长直道接急刹', .4, .35, .25, 600], ['不夜里天台赛', '楼与楼之间没有护栏', .15, .45, .4, 2000], ['旧网隧道', '全程没有灯', .55, .2, .25, 6000], ['盐湖跑道', '只有直线', .75, .2, .05, 20000], ['轨道环', '离心力会帮你转弯', .4, .3, .3, 60000]];
const carV = (S, t) => [0, 1, 2].reduce((a, i) => a + CARS[S.car.k][2 + i] * (1 + S.car.u[i] * .08) * TRACKS[t][2 + i], 0) * (1 + eSk(S.rs) / 250) * (1 + bon(S, 'race') / 100);
function race(S, t, now) {
  const b = stop(S, now), T = TRACKS[t], fee = T[5]; if (b) return { err: b }; if (!S.car) return { err: '你还没有车' }; if (S.rt > now) return { err: `引擎还烫着，${dur(S.rt - now)}后再跑` }; if (S.cash < fee) return { err: '报名费不够' }; S.cash -= fee; S.rt = now + 10 * MIN; const base = Math.max(34 + t * 15, carV(S, t) * .93), H = IN.home.flat(), who = []; while (who.length < 5) { const id = pick(H); if (!who.includes(id)) who.push(id); }
  const L = [{ me: 1, v: carV(S, t) * (.88 + Math.random() * .24) }, ...who.map((id, i) => ({ id, v: base * (.82 + i * .06) * (.88 + Math.random() * .24) }))].sort((a, b) => b.v - a.v), pos = L.findIndex(x => x.me) + 1, win = [0, 3.4, 1.6, 1.1, 0, 0, 0][pos] * fee; S.cash += Math.round(win); S.rs += [0, .6, .4, .3, .2, .15, .1][pos]; if (pos == 1) cnt(S, 'race'); gainXp(S, 6 + t * 5); return { pos, L, win: Math.round(win) };
}
const PREY = [['发条野兔', '生锈的信鸽', '排水管鳗'], ['磁甲鹿', '霓虹狐', '拾荒獾'], ['铁羽鹤', '酸雨蟾', '三眼土狼'], ['白化巨鹿', '静电豹', '冰原机狼'], ['空壳客机里的巨蛛', '盐鲸', '会说话的渡鸦'], ['失重水母', '卫星食铁兽', '没有影子的猫']];
function hunt(S, now) { const b = stop(S, now, { away: 1 }), g = CITY[hereK(S)].g; if (b) return { err: b }; if (S.e < 10) return { err: '精力不够' }; S.e -= 10; const i = Math.random() * 3 | 0, p = Math.min(92, 62 - i * 14 - g * 5 + eSk(S.hs) * .5 + bon(S, 'hunt')); S.hs += .5; if (Math.random() * 100 > p) { if (Math.random() < .2) { S.life = Math.max(1, S.life - maxL(S) * .3); return { t: `${PREY[g][i]}先发现了你，你带着伤跑回来。`, bad: 1 }; } return { t: `${PREY[g][i]}听见了你的呼吸，跑了。` }; } cnt(S, 'hunt'); const m = randMat(pick(['bio', 'neuro', 'gear']), g + i * .3), n = 1 + i, c = Math.round(GP[g] * (1.5 + i * 1.5)); give(S, m, n); S.cash += c; gainXp(S, 4 + g * 4 + i * 3); return { ok: 1, t: `你带回了${PREY[g][i]}。`, m, n, c }; }
// ==================== 对抗：任务、连击、悬赏、地盘、寻物 ====================
const MK = { crime: ['犯罪得手', '次', [4, 10]], exp: ['探索街区', '次', [8, 20]], train: ['训练用掉精力', '点', [60, 200]], win: ['赢下袭击', '次', [2, 5]], craft: ['打印装备', '件', [1, 3]], hunt: ['狩猎成功', '次', [2, 6]], mat: ['交付材料', '个', [4, 8]], meet: ['去和对方聊聊', '', [1, 1]], beat: ['打倒', '', [1, 1]] };
function newMission(S, i, now) { const k = pick(Object.keys(MK).filter(k => (k != 'hunt' || S.lvl > 4) && (k != 'craft' || S.lvl > 1))), [a, b] = MK[k][2], m = { k, who: pick(IN.home.flat()), n: a + Math.random() * (b - a + 1) | 0, b: S.cnt[k] || 0, hard: 1 }; if (k == 'beat') { const L = NPC.filter(p => !p.city && p.l <= S.lvl + 4), p = L[Math.max(0, L.length - 1 - (Math.random() * 3 | 0))]; m.v = p.key; m.b = S.beat[p.key] || 0; m.hard = 2; } if (k == 'meet') { do m.v = pick(IN.home.flat()); while (m.v == m.who); } if (k == 'mat') { m.v = pick(CK); m.g = Math.min(2, S.lvl / 9 | 0); } S.ms[i] = m; S.mst[i] = now + 8 * HR; }
const msDone = (S, m) => m.k == 'mat' ? matSum(S, m.v, m.g) : m.k == 'meet' ? m.ok || 0 : m.k == 'beat' ? (S.beat[m.v] || 0) - m.b : Math.floor((S.cnt[m.k] || 0) - m.b);
function msPay(S, i, now) { const m = S.ms[i]; if (!m || m.done || msDone(S, m) < m.n) return null; if (m.k == 'mat') takeMat(S, m.v, m.g, m.n); m.done = 1; cnt(S, 'miss'); const c = Math.round((200 + S.lvl * 90) * m.hard), mc = 3 * m.hard + (S.lvl / 10 | 0), pt = 2 * m.hard; S.cash += c; S.mc += mc; S.pt += pt; gainXp(S, 15 + S.lvl * 4); const r = [...relOf(S, m.who)]; r[0] += 5; S.rel[m.who] = r; return { c, mc, pt }; }
const MSHOP = [['z_over', 1, 8], ['z_stitch', 1, 5], ['key', 1, 4], ['nerve', 3, 10], ['mem', 2, 15], ['pt', 15, 12], ['ws', 5, 10]];
const CHB = { 5: 10, 10: 25, 25: 80, 50: 200, 100: 500, 250: 1500 };
function chain(S, now) { const n = (now < S.ch[1] ? S.ch[0] : 0) + 1; S.ch = [n, now + 40 * MIN, Math.max(S.ch[2], n)]; const b = CHB[n] || 0; S.resp += b; if (b) S.pt += Math.ceil(b / 5); return { n, b }; }
const dayOf = now => Math.floor(now / DAY);
function bounties(S, now) { const d = dayOf(now); if (S.bd[0] != d) { const L = NPC.filter(p => !p.city && p.l <= S.lvl + 6), H = IN.home.flat(), out = []; for (let i = 0; i < Math.min(4, L.length); i++) { const p = L[L.length - 1 - i]; out.push({ v: p.key, who: H[hash(d * 13 + i * 71) * H.length | 0], c: Math.round(150 + p.c * (1.2 + hash(d + i * 7))), y: hash(d * 3 + i * 19) * 6 | 0 }); } S.bd = [d, out]; } return S.bd[1]; }
const WHY = ['欠了我三年的房租。', '把我的招牌砸了。', '骗走了我奶奶的旧照片。', '每晚在我窗下按喇叭。', '往我的汤里倒过洗洁精。', '说我卖的是假货。'];
function claim(S, key, now) { const b = bounties(S, now).find(b => b.v == key && !b.done); if (!b) return 0; b.done = 1; S.cash += b.c; cnt(S, 'boun'); return b.c; }
const GANG = ['铁锚会', '七鳍党', '无灯社', '红线帮', '静默兄弟', '霓虹蛇'], WEEK = 7 * DAY, wk = now => Math.floor((now + 3 * DAY) / WEEK), ZK = Object.keys(CITY).flatMap(k => [0, 1, 2, 3].map(i => k + i));
const gangOf = (z, w) => [GANG[hash(z * 17 + w * 101) * 6 | 0], 60 + (z >> 2) * 25 + (hash(z * 7 + w) * 40 | 0)];
let turfOf = () => ({});   // 联机时由界面层提供其他玩家的地盘点数：{帮派: 点数}
function zoneOwner(S, z, now) { const w = wk(now), [g, b] = gangOf(z, w), F = { ...turfOf(z, w) }; if (S.fac && S.tw.e == w) F[S.fac] = (F[S.fac] || 0) + (S.tw.z[z] || 0); let o = [g, b, 1]; for (const f in F) if (F[f] > o[1]) o = [f, F[f], 0]; return o; }
const ownZone = (S, k, i) => !!S.fac && zoneOwner(S, ZK.indexOf(k + i), S.t)[0] == S.fac;
function turf(S, k, i, now) { const b = stop(S, now, { away: 1 }), z = ZK.indexOf(k + i), w = wk(now); if (b) return { err: b }; if (!S.fac) return { err: '先加入一个帮派' }; if (hereK(S) != k) return { err: '你不在这座城市' }; if (S.e < 15) return { err: '精力不够' }; S.e -= 15; if (S.tw.e != w) S.tw = { e: w, z: {} }; const need = 100 * Math.pow(1.6, z >> 2), p = Math.max(.15, Math.min(.92, .5 + Math.log2(total(S) / need) * .16)); if (Math.random() > p) { S.life = Math.max(1, S.life - maxL(S) * .25); return { t: '对面人比你想的多，你们退了回来。', bad: 1 }; } const v = Math.round(8 + Math.log10(total(S) + 10) * 6); S.tw.z[z] = (S.tw.z[z] || 0) + v; cnt(S, 'turf'); S.fcp += Math.round(v / 3); S.resp += 1; gainXp(S, 10); return { ok: 1, v, t: '你们把对面的旗子摘了下来。' }; }
const tribute = (S, now) => ZK.reduce((a, q, z) => a + (S.fac && S.tw.e == wk(now) && S.tw.z[z] && zoneOwner(S, z, now)[0] == S.fac ? GP[CITY[q.slice(0, -1)].g] * 12 : 0), 0);
// 每天每座城市有两件失物散落在街区里
const lost = (S, k, now) => [0, 1].map(i => { const ci = Object.keys(CITY).indexOf(k), h = hash(dayOf(now) * 61 + ci * 7 + i * 389), q = [`c${ci}_${h * 20 | 0}`, 'drink', matId(CK[h * 14 | 0], h * 97 % 12 | 0, Math.min(5, CITY[k].g + 1)), 'key'][hash(h * 1e6 | 0) * 4 | 0]; return { d: hash((h * 1e7 | 0) + i) * 4 | 0, q, id: `${dayOf(now)}${k}${i}` }; }).filter(x => !S.fnd.includes(x.id));
function pickLost(S, id, now) { const x = lost(S, hereK(S), now).find(x => x.id == id); if (!x) return null; S.fnd = [...S.fnd.slice(-40), id]; give(S, x.q); cnt(S, 'found'); return x.q; }
if (typeof module != 'undefined') module.exports = { fest, ptier, pneed, pgain, getBp, bpShop, BPK, bpCost, setX: (f, g) => { xbon = f; xamm = g; }, matSum, matId, matList, takeMat, gainXp, log, cnt, hash, pick, dayOf, dur, hosp, maxL, TRACK, stop,  bon, medals, takeNeu, race, hunt, corpRate, corpPay, corpDue, CORP, CARS, TRACKS, newMission, msDone, msPay, chain, bounties, turf, zoneOwner, ZK, lost, pickLost, stars, seats, owe, NEU, TRACK, MERIT, buyMerit, usePt, staffV, chatTo, giveTo, askHelp, tie, relOf, maxH, hereK, randMat, MIN, HR, ITEMS, CRIMES, GYMS, HOUSES, EDU, NPC, IMP, STORYQ, JOBS, TRIP, newState, sync, explore, recipe, canCraft, craft, reforge, refine, equip, stockOf, foodOf, museum, curioN, matSum, eff, arOf, total_, cap, tripMs, crime, crimeChance, train, gymOk, attack, spoil, payday, install, canImp, useItem, doStory, canStory, total, maxE, maxN, fmt, inv, give, price, stop, buyAt, sellAt, selling, better, calib, rollQ, dropGear, calCost };
