// 借忆之城：野外（附近的敌人、地下城、回合战斗、搜刮、自动机器人）
// 48 个野外：[名字, 一句见闻]，每座城市 4 个，对应 4 个街区
const FIELD = {
  home: [['停运的七号站台', '末班车没有来，灯还给它留着。'], ['沉箱堆场', '集装箱里传来敲门声。'], ['断电的广告层', '巨幅笑脸只剩下半张。'], ['第三蓄水厅', '水面上漂着一张张当票。']],
  hill: [['枯茶梯田', '叶子一碰就碎成粉。'], ['废弃直播间', '补光灯照着空椅子。'], ['断索谷', '缆车厢挂在树上，像果子。'], ['雾里的岗哨', '岗哨没人，广播还在点名。']],
  reef: [['倒扣的货轮', '天花板上长着旋梯。'], ['白化礁盘', '珊瑚像一座安静的骨架城。'], ['失控的潮汐闸', '闸门按自己的心情开合。'], ['深潜舱坟场', '舱窗上全是手印。']],
  sand: [['空鼓谷', '风一吹，整座山谷都在响。'], ['被埋的高速路', '路牌只露出最后两个字。'], ['碎镜原', '一千个太阳落在地上。'], ['干涸的水站', '水表还在往上跳。']],
  rust: [['巨臂林', '起重机排成一片不落叶的树。'], ['磁暴裂谷', '金属的东西都飘在半空。'], ['静默频段', '走进来，耳机里只剩心跳。'], ['溶解工厂', '墙一天比一天薄。']],
  glass: [['碎窗街', '每一步都有回响。'], ['停摆的反应大厅', '所有显示器都停在同一秒。'], ['镜渠下层', '倒影比你先转身。'], ['无人认领区', '行李自己排着队。']],
  pole: [['冷却塔底', '呼出的气会掉在地上。'], ['裂冰带', '冰层下面有灯在走。'], ['封存病区', '门牌号是倒着写的。'], ['坠毁的探空站', '气球还拴在残骸上。']],
  hang: [['断桥网', '网下面还是网，再下面是云。'], ['弃巢', '风把旧羽翼吹得哗哗响。'], ['回声深处', '有人在用你的声音说话。'], ['风眼平台', '四面都是风，只有这里没有。']],
  bell: [['裂钟坑', '一口大钟倒扣着，里面有光。'], ['停转的经轮塔', '齿轮咬着齿轮，谁也不让。'], ['烧毁的香料仓', '空气是甜的，也是苦的。'], ['禁声地窖', '墙上写满了没说出口的话。']],
  salt: [['第九跑道', '跑道灯一盏一盏往远处灭。'], ['关闸的免税廊', '自动门开了又关，像在叹气。'], ['雷达废墟', '屏幕上还有一架飞机在盘旋。'], ['行李分拣井', '传送带通向很深的地方。']],
  alga: [['过度生长的隧道', '墙在很慢地呼吸。'], ['腐果林', '落地的果子还在做梦。'], ['发酵池底', '气泡里裹着人声。'], ['根系档案层', '根把每个字都读了一遍。']],
  orbit: [['失压的货舱', '工具箱绕着你转。'], ['撕裂的帆面', '太阳从裂口里看进来。'], ['碎片环', '一颗螺丝以每秒七公里路过。'], ['天听旧核', '它记得每一个来过的人。']]
};
// 敌人：m 机械 b 生物 g 人 p 程序。每座城市有 4 种当地的，其余是到处都有的
const KD = { m: ['机械', 'gear', 'gear', '怕黑入'], b: ['变异生物', 'bio', 'bio', '常蓄力重击'], g: ['人', 'skull', 'cloth', '会给自己包扎'], p: ['失控程序', 'optic', 'memo', '怕黑入，出手快'] };
const LOCAL = {
  home: [['催收无人机', 'm'], ['井下讨债客', 'g'], ['雨水鼠王', 'b'], ['迷路的导航', 'p']], hill: [['发疯的采茶机', 'm'], ['雾豹', 'b'], ['断网隐士', 'g'], ['过期主播', 'p']], reef: [['锈锚打捞机', 'm'], ['电鳗群', 'b'], ['沉船匪', 'g'], ['假灯塔', 'p']], sand: [['镜阵哨兵', 'm'], ['沙下长虫', 'b'], ['劫水帮', 'g'], ['海市蜃楼', 'p']],
  rust: [['半截推土机', 'm'], ['酸蛙', 'b'], ['拆机帮', 'g'], ['点名广播', 'p']], glass: [['裁切臂', 'm'], ['玻璃蜂', 'b'], ['偷影子的人', 'g'], ['慢半拍的倒影', 'p']], pole: [['巡逻雪橇', 'm'], ['冰蛛', 'b'], ['逃出来的实验员', 'g'], ['叫醒铃', 'p']], hang: [['失速滑翔机', 'm'], ['谷底蝠群', 'b'], ['割绳党', 'g'], ['三天前的你', 'p']],
  bell: [['发条武僧', 'm'], ['铜甲虫', 'b'], ['叛逃的敲钟人', 'g'], ['第十三声', 'p']], salt: [['失控牵引车', 'm'], ['跑道秃鹫', 'b'], ['劫机未遂者', 'g'], ['幽灵航班', 'p']], alga: [['长了苔的收割机', 'm'], ['菌毯', 'b'], ['被接管的园丁', 'g'], ['果子的梦', 'p']], orbit: [['拆站机器人', 'm'], ['真空水母', 'b'], ['断缆宇航员', 'g'], ['天听的耳朵', 'p']]
};
const MOB = [['看门铁犬', 'm'], ['报废安保机', 'm'], ['无主义肢', 'm'], ['超载搬运工', 'm'], ['缺油的保姆机', 'm'], ['双头流浪狗', 'b'], ['霓虹飞蛾群', 'b'], ['下水道巨鳗', 'b'], ['会咬人的苔藓', 'b'], ['吃芯片的乌鸦', 'b'], ['街头打手', 'g'], ['义体猎人', 'g'], ['黑市刀客', 'g'], ['欠债的拳手', 'g'], ['蒙面快递员', 'g'], ['走火的枪贩', 'g'], ['弹窗广告', 'p'], ['被删的客服', 'p'], ['循环播放的歌手', 'p'], ['自称你朋友的语音', 'p']];
// 特性：[名, 力, 防, 速敏, 生命, 暴击, 每回合回血]
const AFF = [['暴怒', 1.3, 1, 1, 1, 0, 0], ['狂战', 1.5, .75, 1, 1.05, 0, 0], ['敏捷', 1, 1, 1.4, 1, 0, 0], ['致命', 1.05, 1, 1, 1, 25, 0], ['坚韧', 1, 1.2, 1, 1.45, 0, 0], ['再生', 1, 1, 1, 1.15, 0, .04]];
const FIELDK = Object.keys(CITY).flatMap(k => [0, 1, 2, 3].map(z => k + z)), fk = f => f.slice(0, -1), fz = f => +f.slice(-1), fName = f => FIELD[fk(f)][fz(f)][0], here_ = S => hereK(S) + (ST_.z || 0);
const fThr = (S, f) => Math.min(S.dc[f] || 0, S.thr[f] ?? 0), fLv = (S, f) => { const l = CITY[fk(f)].lv + fz(f) * 2 + fThr(S, f) * 3; return [l, l + 2]; };
const findNeed = f => 1 + CITY[fk(f)].g * 3 + fz(f) + (CITY[fk(f)].g ? 1 : 0);
// 造一个敌人；boss 更硬
function mkFoe(n, kd, l, af, boss) { const A = af == null ? ['', 1, 1, 1, 1, 0, 0] : AFF[af], v = 4 * Math.pow(1.28, Math.min(20, l)) * Math.pow(1.2, Math.max(0, l - 20)) * (boss ? 1.25 : 1); return { n, kd, l, af: af ?? null, boss: boss ? 1 : 0, st: [v * A[1], v * A[2], v * A[3], v * A[3]].map(x => Math.max(3, Math.round(x))), mx: Math.round((44 + l * 5) * A[4] * (boss ? 1.7 : 1)), wp: 1.1 + l * .045, ar: 1 + l * .02 }; }
function mobOf(f, l, h, elite) { const L = [...LOCAL[fk(f)], ...LOCAL[fk(f)], ...MOB], [n, kd] = L[h(1) * L.length | 0]; return mkFoe(n, kd, l, elite ? h(3) * AFF.length | 0 : null); }
// 附近的敌人：半小时换一批，打掉的会消失
const scanS = (S, f, now) => { const s = Math.floor(now / (30 * MIN)); if (!S.scn || S.scn.s != s || S.scn.f != f) S.scn = { s, f, q: 0, k: [] }; return S.scn; };
function foesAt(S, f, now) { const c = scanS(S, f, now), [a, b] = fLv(S, f), o = FIELDK.indexOf(f) * 997 + c.s % 1e5 * 31 + c.q * 7919; return Array.from({ length: 14 }, (_, i) => { const h = n => hash(o + i * 113 + n * 7 + 1); return { ...mobOf(f, a + Math.min(b - a, i * (b - a + 1) / 14 | 0), h, h(5) < .36), i }; }).filter(x => !c.k.includes(x.i)); }

// 掉落表：[物品, 最少, 最多, 几率%]。mode：0 打一场，1 搜刮一次，2 机器人跑一趟
const bpOf = f => { const i = FIELDK.indexOf(f); return [BPK[(i * 6 + 3) % BPK.length], BPK[(i * 6 + 167) % BPK.length]]; };
function lootT(S, f, mode = 0, kd) { const g = CITY[fk(f)].g, c = CITY[fk(f)].a[fz(f)][1], i = FIELDK.indexOf(f), b = n => (i * 5 + n * 3) % 12, m = [1, 1.6, 2][mode] * (1 + fThr(S, f) * .12), bp = bpOf(f), q = (id, a, z, p) => [id, a, z, Math.min(95, +(p * m).toFixed(1))];
  return [q(matId(c, b(0), g), 1, 3, 42), q(matId(c, b(1), g), 1, 2, 26), q(matId(c, b(2), Math.min(5, g + 1)), 1, 1, 6), q(matId(kd ? KD[kd][2] : ['gear', 'bio', 'cloth', 'memo'][fz(f)], b(3), g), 1, 2, 22), q('scrap', 1, 2, 20), q(`i${g}_${kd == 'b' ? 0 : i % 4}`, 1, 2, kd == 'b' ? 45 : 16), q(`i${g}_${(i + 1 + (i >> 2)) % 4}`, 1, 2, 14), q('chip', 1, 1, 7), q('med', 1, 1, 6), mode == 2 ? ['ai', 1, 1, 2] : q('ai', 1, 1, 3), q('bp_' + bp[0], 1, 1, 2.4), q('bp_' + bp[1], 1, 1, 2.4), q('bx_' + g, 1, 1, 2), q('bx_' + Math.min(5, g + 1), 1, 1, .5)]; }
function rollLoot(S, T, got = {}, x = 1, pm = 1) { for (const [id, a, b, p] of T) if (Math.random() * 100 < p * pm) { const n = (a + (Math.random() * (b - a + 1) | 0)) * x; got[id] = (got[id] || 0) + n; } return got; }
const giveAll = (S, got) => { for (const k in got) give(S, k, got[k]); };

// 新物品：AI 核心和六档补给箱
ITEMS.ai = { n: 'AI 核心', d: '派一台机器人去地下城跑一趟', p: 3000, v: 1000 };
GRADE.forEach((G, g) => { ITEMS['bx_' + g] = { n: `${G}补给箱`, d: '打开得到材料、信用点，运气好有装备或图纸', g, v: GP[g] * 5, fx: (S, now) => { give(S, 'bx_' + g, -1); const got = {}; for (let i = 0; i < 4; i++) { const id = randMat(null, g); got[id] = (got[id] || 0) + 1; } const c = Math.round(GP[g] * (1 + Math.random() * 3)); S.cash += c; if (Math.random() < .3) got['bp_' + rbp(S)] = 1; giveAll(S, got); if (Math.random() < .25) got[dropGear(S, g, .3)] = 1; return { ok: 1, t: `箱子里有 ${fmt(c)} 信用点，${lootTx(got)}` }; } }; });
const lootTx = got => Object.entries(got).map(([k, n]) => `${tint(ITEMS[k])} ×${n}`).join('，') || '没有别的东西';

// ---------- 回合战斗 ----------
// 敌人先亮出下一步，你再决定怎么接
const INT = { atk: ['准备进攻', 'fist', '普通的一击。放手打。'], heavy: ['正在蓄力', 'up', '这一击很重。防御能挡住，还能反击。'], fast: ['连续出手', 'bolt', '两下轻的。防御或抢先打倒它。'], guard: ['架起护盾', 'lock', '普通攻击打不动。黑入能破盾。'], heal: ['正在恢复', 'cross', '用重击可以打断它。'] };
const IW = { m: [44, 18, 6, 26, 6], b: [40, 34, 18, 0, 8], g: [44, 16, 12, 8, 20], p: [32, 12, 28, 20, 8] };
const nextInt = B => { const w = IW[B.kd]; let r = Math.random() * 100, i = 0; while (r > w[i] && i < 4) r -= w[i++]; const k = Object.keys(INT)[i]; return k == B.it && k != 'atk' || k == 'heal' && B.hp > B.mx * .7 ? 'atk' : k; };
function bNew(S, foe, o) { const B = { ...foe, hp: foe.mx, r: 1, ch: 0, cd: 0, brk: 0, log: [], am: o.src == 'n' ? xamm(S) : 1, ...o }; if (o.src != 'n') { B.am = xamm(S); xamm(S, 1); } B.it = nextInt(B); S.bt = B; ST_.br = null; return B; }
const MEDS = ['q_gel', 'med', 'q_band'], medK = S => MEDS.find(k => inv(S, k)), medV = { q_gel: .8, med: .4, q_band: .25 }, hackP = (S, B) => Math.min(95, 55 + impLv(S, 'port') * 6 + (S.job == 'hack' ? 10 : 0) + ('mp'.includes(B.kd) ? 20 : 0) - (B.boss ? 10 : 0));
const hitP = (a, b) => Math.max(.2, Math.min(.96, a / (a + b) * 1.5 - .02)), pow_ = (s, d, ar, wp) => { const r = s / (s + d * ar); return 38 * r * r * wp * (.85 + Math.random() * .3); };
function bAct(S, k, now) {
  const B = S.bt; if (!B) return { err: '' }; const b = stop(S, now, { away: 1 }); if (b) return { err: b }; const e = eff(S), L = [], add = (m, t) => { L.push([m, t]); }, out = { mine: 0, his: 0 }, cr = bon(S, 'crit') / 100, w = GEARS[S.eq.wp]?.sn || '拳头'; let take = 1, skip = 0, broke = 0;
  if (k == 'ult' && B.ch < 5 || k == 'hck' && B.cd > 0 || k == 'med' && !medK(S)) return { err: { ult: '超载还没充满', hck: '黑入还在冷却', med: '身上没有药' }[k] };
  const hit = (mul, acc, how) => { if (Math.random() > hitP(e[2], B.st[3]) * acc) { add(1, `你${how}，${pick(MISS)}。`); return 0; } const c = Math.random() < .1 + cr, g = B.it == 'guard' && !broke && k != 'ult' ? (k == 'hvy' ? .6 : .3) : 1, v = Math.max(1, Math.round(pow_(e[0], B.st[1], B.ar, (GEARS[S.eq.wp]?.wp || 1) * B.am) * mul * g * (B.brk > 0 ? 1.4 : 1) * (c ? 1.8 + bon(S, 'cdmg') / 100 : 1))); B.hp = Math.max(0, B.hp - v); out.mine += v; S.life = Math.min(maxL(S), S.life + v * bon(S, 'leech') / 100); add(1, `你${how}${c ? '，暴击' : ''}，造成 ${v} 点伤害${g < 1 ? '，大半被护盾吃掉' : ''}。`); return v; };
  if (k == 'atk') { if (hit(1, 1, `用${w}出手`)) B.ch = Math.min(5, B.ch + 1); }
  if (k == 'hvy') { if (hit(1.75, .72, '蓄满力砸下去') && B.it == 'heal') { skip = 1; add(1, `${B.n}的恢复被打断了。`); B.ch = Math.min(5, B.ch + 1); } }
  if (k == 'dfn') { take = .3; B.ch = Math.min(5, B.ch + 1); add(1, '你压低重心，等它过来。'); }
  if (k == 'hck') { B.cd = 4; if (Math.random() * 100 < hackP(S, B)) { skip = 1; broke = 1; B.brk = 3; B.ch = Math.min(5, B.ch + 1); add(1, `你黑进了${B.kd == 'b' ? '它颈后的标签' : '它的系统'}，${B.n}僵住了，护甲敞开。`); } else add(1, '黑入失败，对方换了一把锁。'); }
  if (k == 'ult') { B.ch = 0; hit(2.7, 9, '把所有电量压进这一下'); if (B.it == 'heal') skip = 1; }
  if (k == 'med') { const m = medK(S), v = Math.min(maxL(S) - S.life, maxL(S) * medV[m] * (1 + bon(S, 'medi') / 100)); S.life += v; give(S, m, -1); add(1, `你用了${ITEMS[m].n}，生命 +${Math.round(v)}。`); }
  if (k == 'run') { if (Math.random() < Math.max(.3, Math.min(.95, .35 + e[2] / (e[2] + B.st[2]) * .6))) { S.bt = null; out.end = 'run'; out.B = B; out.L = [...B.log, [1, '你甩掉了它。']]; return out; } add(0, '你没能甩掉它。'); }
  if (B.hp > 0) {
    const strike = (mul, how) => { if (Math.random() > hitP(B.st[2], e[3])) return add(0, `${B.n}${how}，${pick(MISS)}。`); const c = Math.random() < .06 + (B.af != null ? AFF[B.af][5] : 0) / 100, v = Math.max(1, Math.round(pow_(B.st[0], e[1], arOf(S), B.wp) * mul * take * (c ? 1.8 : 1))); S.life = Math.max(0, S.life - v); out.his += v; add(0, `${B.n}${how}${c ? '，暴击' : ''}，你受到 ${v} 点伤害。`); };
    if (!skip) { if (B.it == 'atk') strike(1, '扑了上来'); if (B.it == 'heavy') { strike(2.3, '一记重击砸下'); if (k == 'dfn') { B.ch = Math.min(5, B.ch + 1); hit(.9, 9, '挡住之后反手一击'); } } if (B.it == 'fast') { strike(.6, '先试探了一下'); if (S.life > 0) strike(.6, '紧跟着又一下'); } if (B.it == 'guard') add(0, `${B.n}躲在护盾后面。`); if (B.it == 'heal') { const v = Math.round(B.mx * .18); B.hp = Math.min(B.mx, B.hp + v); add(0, `${B.n}恢复了 ${v} 点生命。`); } }
    if (B.af != null && AFF[B.af][6] && B.hp > 0) B.hp = Math.min(B.mx, B.hp + Math.round(B.mx * AFF[B.af][6]));
  }
  if (B.brk > 0) B.brk--; if (B.cd > 0) B.cd--; B.r++; B.log = [...B.log, ...L].slice(-14); out.L = B.log; out.B = B;
  if (B.hp <= 0) { S.bt = null; out.end = 'win'; } else if (S.life <= 0) { S.life = 1; S.bt = null; out.end = 'lose'; } else if (B.r > 40) { S.bt = null; out.end = 'run'; } else B.it = nextInt(B); return out;
}
// 自动出手：只会按最稳的办法打，不会省药
const autoK = S => { const B = S.bt, L = S.life / maxL(S); return B.ch > 4 ? 'ult' : L < .3 && medK(S) ? 'med' : B.it == 'heavy' ? 'dfn' : B.it == 'guard' && !B.cd ? 'hck' : B.it == 'heal' ? 'hvy' : 'atk'; };
const foeXp = B => Math.round((3 + B.l * 1.3) * (B.af != null ? 1.5 : 1) * (B.boss ? 2.5 : 1)), foeCash = B => Math.round((12 + B.st[1] * 2.6) * (.7 + Math.random() * .6) * (B.af != null ? 1.5 : 1) * (B.boss ? 3 : 1));
function wildEnd(S, out, now) {   // 野外与地下城的结算；袭击街头对手走 attack
  const B = out.B, D = S.dg, R = { end: out.end, B, L: out.L, got: {} };
  if (out.end == 'win') { R.xp = Math.round(foeXp(B) * (D ? 1.4 : 1)); R.cash = foeCash(B); S.cash += R.cash; rollLoot(S, lootT(S, B.f, 0, B.kd), R.got, 1, (B.af != null ? 1.8 : 1) * (D ? 1.5 : 1) * (B.risk ? 2 : 1)); giveAll(S, R.got); if (B.af != null && Math.random() < .08 || B.boss && Math.random() < .35) R.got[dropGear(S, CITY[fk(B.f)].g, B.boss ? 1 : .3)] = 1; cnt(S, 'field'); if (B.i != null && S.scn?.f == B.f) S.scn.k.push(B.i);
    if (D) { D.i++; D.n = (D.n || 0) + 1; if (D.i >= DGN) { const g = CITY[fk(B.f)].g, bp = 'bp_' + pick(bpOf(B.f)), bx = 'bx_' + Math.min(5, g + (Math.random() < .5 ? 1 : 0)); R.clear = 1; give(S, bp); give(S, bx); R.got[bp] = (R.got[bp] || 0) + 1; R.got[bx] = (R.got[bx] || 0) + 1; R.xp += Math.round(foeXp(B)); R.thr = (S.dc[B.f] || 0) + 1; S.dc[B.f] = R.thr; cnt(S, 'dg'); if (Math.random() * 100 < uThr(fThr(S, B.f))) { const u = uDrop(S, 0); R.got[u] = 1; } S.dg = null; log(S, `通关地下城“${fName(B.f)}”。`); } } R.up = gainXp(S, R.xp); }
  else if (out.end == 'lose') { hosp(S, now, 4 + Math.min(20, B.l * .6), `在${fName(B.f)}被${B.n}打倒`); S.dg = null; log(S, `在${fName(B.f)}被${B.n}打倒，送医。`); } else S.dg = null; return R;
}
// 地下城：六场，中途不恢复生命。每场选一条路
const DGN = 6;
function dgIn(S, f, now) { const b = stop(S, now, { away: 1 }); if (b) return { err: b }; if (S.bt || S.dg) return { err: '先打完眼前这一场' }; if (S.e < 20) return { err: '需要 20 点精力' }; if (S.life < maxL(S) * .5) return { err: '生命不到一半，先养好伤' }; S.e -= 20; S.dg = { f, i: 0, s: Math.random() * 1e6 | 0 }; return { ok: 1 }; }
function dgFoe(S, risk) { const D = S.dg, f = D.f, [a] = fLv(S, f), h = n => hash(D.s + D.i * 131 + risk * 17 + n * 7), l = a + 1 + (D.i >> 1); if (D.i == DGN - 1) { const [n, kd] = LOCAL[fk(f)][fz(f)]; return mkFoe(`${fName(f)}的${n}`, kd, l + 1, D.s % AFF.length, 1); } return mobOf(f, l + (risk ? 1 : 0), h, risk || h(5) < .2); }

// ---------- 挂机 ----------
const IDM = { sc: 15 * MIN, bot: 20 * MIN }, idMax = (S, k) => k == 'bot' ? Math.min(20, inv(S, 'ai')) : Math.min(48, 8 + (skLv(S, 'find')[0] >> 1)), idBad = (S, k, f) => k == 'sc' ? skLv(S, 'find')[0] < findNeed(f) ? `探索等级要到 ${findNeed(f)}` : '' : S.lvl < fLv(S, f)[0] ? `人物等级要到 ${fLv(S, f)[0]}` : inv(S, 'ai') < 1 ? '没有 AI 核心' : '';
const idCost = (S, k, f, n, o) => ({ ai: k == 'bot' ? n : 0, drink: (o.tm || 0) * Math.ceil(n / 4), candy: o.xp ? Math.ceil(n / 4) : 0, cash: o.x2 ? n * Math.round(GP[CITY[fk(f)].g] * 1.5 + 20) : 0 });
const idXp = (S, k, f) => k == 'bot' ? Math.round((3 + fLv(S, f)[0] * 1.3) * 3) : 3 + CITY[fk(f)].g * 2;
function idGo(S, k, f, n, o, now) { const b = stop(S, now, { away: 1 }) || idBad(S, k, f), c = idCost(S, k, f, n, o); if (b) return { err: b }; if (S.idl[k]) return { err: '上一批还没回来' }; if (n < 1 || n > idMax(S, k)) return { err: '次数不对' }; for (const i of ['ai', 'drink', 'candy']) if (inv(S, i) < c[i]) return { err: `${ITEMS[i].n}不够` }; if (S.cash < c.cash) return { err: '信用点不够' }; for (const i of ['ai', 'drink', 'candy']) if (c[i]) give(S, i, -c[i]); S.cash -= c.cash; S.idl[k] = { f, n, t: now, ms: Math.round(IDM[k] * (1 - (o.tm || 0) * .2)), x2: o.x2 ? 1 : 0, xp: o.xp ? 1 : 0, T: fThr(S, f) }; return { ok: 1 }; }
const idDone = (S, k, now) => { const I = S.idl[k]; return I ? Math.min(I.n, Math.floor((now - I.t) / I.ms)) : 0; }, idFull = (S, now) => ['sc', 'bot'].filter(k => S.idl[k] && idDone(S, k, now) >= S.idl[k].n);
function idTake(S, k, now) { const I = S.idl[k]; if (!I) return null; const d = idDone(S, k, now), got = {}, T = lootT(S, I.f, k == 'bot' ? 2 : 1); for (let i = 0; i < d; i++) rollLoot(S, T, got, 1 + I.x2); giveAll(S, got); const xp = Math.round(d * idXp(S, k, I.f) * (1 + I.x2) * (I.xp ? 1.8 : 1)); if (k == 'sc') cnt(S, 'exp', Math.round(d * (I.xp ? 1.8 : 1))); else { cnt(S, 'bot', d); give(S, 'ai', I.n - d); } const up = gainXp(S, xp); S.idl[k] = null; return { got, xp, d, I, up }; }
TRACK.push(['野外猎手', '场野外胜利', S => S.cnt.field || 0, [5, 50, 250, 1000, 5000]], ['清道夫', '次通关地下城', S => S.cnt.dg || 0, [1, 8, 30, 120, 400]]);
SKL.fight[3] = S => S.won + (S.cnt.field || 0) * .25; SKL.fight[1] = '赢下战斗';

// ---------- 页面 ----------
const h1_ = t => `<h1 class="yt">${t}</h1>`, bk_ = (d, t, s) => `<button class="bk" data-do="${d}">${ic('back')}<span>返回${t}${s ? `<small>${s}</small>` : ''}</span></button>`;
const bigc = (d, i, n, p, need, tag, no) => `<button class="go cut act_" data-do="${d}">${ic(i)}<b>${n}</b><p>${p}</p><span class="nd">需要：${need}${no ? `<span class="no">${no}</span>` : ''}</span><span class="tag">${tag}</span></button>`;
const hms = ms => { const s = Math.max(0, Math.round(ms / 1000)); return [s / 3600 | 0, s / 60 % 60 | 0, s % 60].map(x => String(x).padStart(2, '0')).join(':'); };
const affN = B => B.af == null ? B.n : `${B.n}（${AFF[B.af][0]}）`;
const odds = (S, B) => { const e = eff(S), wp = (GEARS[S.eq.wp]?.wp || 1), a = hitP(e[2], B.st[3]) * pow_(e[0], B.st[1], B.ar, wp) / B.mx, b = hitP(B.st[2], e[3]) * pow_(B.st[0], e[1], arOf(S), B.wp) / Math.max(1, S.life), q = a / b; return q > 4 ? ['轻松', '#6fe0a0'] : q > 1.6 ? ['有把握', '#c3e6dc'] : q > .8 ? ['势均力敌', '#dcd612'] : q > .4 ? ['危险', '#ff9a4d'] : ['几乎必输', '#ff4d70']; };
const lootLs = T => T.map(([id, a, b, p]) => { const kn = S.dex.includes(id) || inv(S, id) || /^(scrap|chip|med|ai|bp_|i\d)/.test(id); return `<p>${kn ? `${tint(ITEMS[id])} ×${a == b ? a : `${a}~${b}`}　<span class="mu">${p}%</span>` : '<span class="mu">未知的物品　??%</span>'}</p>`; }).join('');
const hpb = (v, m, c) => `<div class="hp" style="--c:${c}"><u style="width:${Math.max(0, Math.min(100, v / m * 100))}%"></u><span>${Math.ceil(v)} / ${m}</span></div>`;
const idCard = k => { const I = S.idl[k]; if (!I) return ''; const t = now(), d = idDone(S, k, t), full = d >= I.n; return `<button class="go cut act_" data-do="idle:${k}">${ic(k == 'bot' ? 'robo' : 'mapf')}<b>${k == 'bot' ? '机器人正在跑图' : '正在搜刮'}</b><p>${fName(I.f)}，${d}/${I.n} 次${full ? '' : `，还要 ${cd(I.t + I.ms * I.n)}`}</p>${bar(Math.min(I.n, (t - I.t) / I.ms), I.n)}<span class="tag">${full ? '可以领取' : '进行中'}</span></button>`; };
Object.assign(P2, {
  wild() {
    if (S.trip && !S.trip.at) return P.trip(); const f = here_(S), k = fk(f), z = fz(f), C = CITY[k], [a, b] = fLv(S, f), th = fThr(S, f), dc = S.dc[f] || 0, fb1 = idBad(S, 'sc', f), fb2 = idBad(S, 'bot', f), sc = `${k},${z}`;
    return `<div class="w wd_"><div><p class="crumb">${C.n} · ${C.a[z][0]} · <b>${fName(f)}</b></p>${bk_('walk:' + z, C.a[z][0])}${h1_(fName(f))}<p class="mu">${FIELD[k][z][1]}</p>${resBox()}${goc('go:scan', 'target', '附近的敌人', '扫描周围，挑一个动手。外面的敌人弱一些，经验和战利品也少一些。', `等级 ${a} 到 ${b}`, sc)}${goc(S.dg ? 'go:dung' : 'go:dung', 'corpb', '地下城', '连打六场，中途不恢复生命。敌人更强，经验和战利品更多，最后有首领。', dc ? `通关 ${dc} 次` : '还没通关', `${k},${(z + 1) % 4}`)}
    ${dc ? `<div class="thr"><span>威胁等级 ${th}<small>越高敌人越强。3 级起通关有 ${uThr(Math.max(3, th))}% 几率掉天听系列</small></span>${btn('−', 'thr:-1', { c: 'o', off: !th || S.dg })}${btn('+', 'thr:1', { c: 'o', off: th >= dc || S.dg })}</div>` : ''}</div>
    <div><h2>行动</h2>${S.idl.bot ? idCard('bot') : bigc('idle:bot', 'robo', '部署自动机器人', '派一台机器人进地下城，跑一趟用掉一个 AI 核心。关掉网页也会继续。', `AI 核心 ×1（你有 ${inv(S, 'ai')}）`, '挂机刷经验', fb2)}${S.idl.sc ? idCard('sc') : bigc('idle:sc', 'mapf', '搜刮', `在${fName(f)}四处翻找，看看能捡到什么。也许今天运气好。`, `探索等级 ${findNeed(f)}（你是 ${skLv(S, 'find')[0]}）`, '挂机收集资源', fb1)}
    <h2>旅行</h2>${goc('walk:' + z, 'train', `返回${C.a[z][0]}`, `${C.a[z][2]}`, C.n, sc)}${k == 'home' ? '' : goc('walk:trip', 'corpb', '去车站', `从这里可以回到临渊市。`, '出行', 'home,0')}<h2>这里能找到</h2><div class="lt">${lootLs(lootT(S, f))}</div></div></div>`;
  },
  scan() {
    if (S.trip && !S.trip.at) return P.trip(); const f = here_(S), t = now(), L = foesAt(S, f, t), c = S.scn;
    return `<div class="w">${bk_('go:wild', '野外')}${h1_('敌人')}${resBox()}<p class="mu">${fName(f)}。黄色的带特性，更难打，掉得也更多。${dur((c.s + 1) * 30 * MIN - t)}后换一批。</p><div class="en">${L.map(B => { const o = odds(S, B), on = ST_.fe == B.i; return `<button data-do="foe:${B.i}" class="${B.af != null ? 'el' : ''}" aria-expanded="${on}"><span>lv${B.l}</span><b>${affN(B)}</b><i style="color:${o[1]}">${o[0]}</i></button>${on ? `<div class="eb"><p>${KD[B.kd][0]}，${KD[B.kd][3]}。生命 ${B.mx}，力量 ${fmt(B.st[0])}，防御 ${fmt(B.st[1])}，速度 ${fmt(B.st[2])}。</p><p>打赢得到经验 ${foeXp(B)}、信用点和战利品。</p><div class="bt">${btn('开战', 'fgo:' + B.i, { c: 'c', s: '精力 5', off: S.e < 5 || S.bt || S.dg || S.life < maxL(S) * .15 })}</div></div>` : ''}`; }).join('') || '<p>附近已经清空了。</p>'}</div><div class="bt">${btn('重新扫描', 'rescan', { c: 'o', s: '精力 2', off: S.e < 2 })}</div></div>`;
  },
  fight() {
    const B = S.bt, R = ST_.br; if (!B && !R) return `<div class="w"><p>现在没有战斗。</p>${btn('去野外', 'go:wild')}</div>`; const X = B || R.B, sc = X.f ? `${fk(X.f)},${X.boss ? (fz(X.f) + 1) % 4 : fz(X.f)}` : X.sc || 'home,3', L = (B ? B.log : R.L).slice(-4), M = maxL(S), dm = ST_.dm || {}; ST_.dm = null;
    const top = `<div class="hero bh">${cvs_(sc)}<div class="tx"><p style="margin:0">lv${X.l}　${KD[X.kd][0]}${X.boss ? '　首领' : ''}</p><h1 ${X.af == null && !X.boss ? 'style="color:#e6f5f0;text-shadow:none"' : ''}>${affN(X)}</h1></div><span class="bi">${ic(KD[X.kd][1])}</span>${dm.mine ? `<em class="dm">-${dm.mine}</em>` : ''}<div class="bb_">${hpb(B ? X.hp : R.end == 'win' ? 0 : X.hp, X.mx, '#ee2b55')}</div></div>`;
    const lg = `<div class="fl" style="max-height:none;margin:10px 0" aria-live="polite">${L.map(([m, x]) => `<p class="${m ? 'm' : 't'}">${x}</p>`).join('') || `<p>${X.n}看见你了。</p>`}</div>`;
    if (!B) { const w = R.end == 'win'; return `<div class="w bt_">${top}${lg}<div class="res cut ${w ? 'ok' : R.end == 'lose' ? 'bad' : ''}"><p><b style="font-size:21px">${w ? R.clear ? '地下城通关' : '战斗胜利' : R.end == 'lose' ? '你被打倒了' : '你撤了出来'}</b></p>${w ? `<p>经验 +${R.xp}，信用点 +${fmt(R.cash)}</p><p>${lootTx(R.got)}</p>${R.thr ? `<p>威胁等级 ${R.thr} 已解锁。</p>` : ''}` : R.end == 'lose' ? `<p>醒来时已经在医院，还要 ${dur(S.hosp - now())}。</p>` : ''}</div><div style="display:flex;justify-content:space-between"><span class="mu">你的生命</span></div>${hpb(S.life, M, '#6fb8a4')}<div class="bt">${R.end == 'lose' ? btn('去诊所', 'go:hosp') : S.dg ? btn('继续深入', 'go:dung', { c: 'c' }) : btn('继续找敌人', 'go:scan', { c: 'c' })}${btn('回野外', 'go:wild', { c: 'o' })}</div></div>`; }
    const I = INT[B.it], m = medK(S);
    return `<div class="w bt_">${top}<div class="it_ ${B.it}">${ic(I[1])}<span><b>${I[0]}</b><small>${I[2]}</small></span>${B.brk ? '<i>护甲敞开</i>' : ''}</div>${lg}<div class="me_"><span>${esc(S.name)}　第 ${B.r} 回合</span><span class="chg" aria-label="超载 ${B.ch}/5">超载 ${[0, 1, 2, 3, 4].map(i => `<u class="${i < B.ch ? 'on' : ''}"></u>`).join('')}</span></div>${hpb(S.life, M, '#6fb8a4')}${dm.his ? `<em class="dm me">-${dm.his}</em>` : ''}
    <div class="ag">${[['atk', 'fist', '攻击', '稳定，充 1 格'], ['hvy', 'up', '重击', '命中低，伤害高'], ['dfn', 'lock', '防御', '少受七成伤害'], ['hck', 'term', '黑入', B.cd ? `冷却 ${B.cd} 回合` : `成功率 ${hackP(S, B)}%`, B.cd], ['med', 'cross', '用药', m ? `${ITEMS[m].n} ×${inv(S, m)}` : '没有药', !m], ['ult', 'bolt', '超载一击', B.ch > 4 ? '必中，无视护盾' : `还差 ${5 - B.ch} 格`, B.ch < 5]].map(([k, i, n, s, no]) => tile('ba:' + k, i, n, s, { off: no, hi: k == 'ult' && B.ch > 4 })).join('')}</div><div class="bt">${btn('自动打完', 'bauto', { c: 'o' })}${btn(S.dg ? '撤出地下城' : '逃跑', 'ba:run', { c: 'o' })}</div></div>`;
  },
  dung() {
    const D = S.dg, f = D ? D.f : here_(S), k = fk(f), z = fz(f); if (!D && S.trip && !S.trip.at) return P.trip(); const M = maxL(S), m = medK(S), [a] = fLv(S, f), last = D && D.i == DGN - 1;
    return `<div class="w">${D ? '' : bk_('go:wild', '野外')}${h1_(`${fName(f)}<small>地下城</small>`)}${resBox()}<div class="dn">${Array.from({ length: DGN }, (_, i) => `<u class="${D && i < D.i ? 'ok' : D && i == D.i ? 'on' : ''}">${i == DGN - 1 ? '首领' : i + 1}</u>`).join('')}</div>${D ? `<div style="display:flex;justify-content:space-between"><span>你的生命</span><span class="mu">地下城里不会恢复</span></div>${hpb(S.life, M, '#6fb8a4')}<h2>${last ? '最后一扇门' : '选一条路'}</h2>${(last ? [0] : [0, 1]).map(r => { const B = dgFoe(S, r), o = odds(S, B); return `<button class="go cut" data-do="dgo:${r}">${cvs_(`${k},${(z + r + D.i) % 4}`)}${ic(KD[B.kd][1])}<b ${B.af != null ? 'style="color:var(--y)"' : ''}>lv${B.l} ${affN(B)}</b><p>${last ? '首领。打赢必得一张图纸和一个补给箱。' : r ? '险路：敌人更强，战利品翻倍。' : '稳路：普通的守卫。'}<br><span style="color:${o[1]}">${o[0]}</span></p><span class="tag">开战</span></button>`; }).join('')}<div class="bt">${btn('用药', 'dgmed', { c: 'o', s: m ? `${ITEMS[m].n} ×${inv(S, m)}` : '没有药', off: !m || S.life >= M })}${btn('带着东西离开', 'dgout', { c: 'o' })}</div>` : `<p>六场战斗，每场选一条路：稳路普通，险路敌人更强、战利品翻倍。中途不会恢复生命，可以用药，也可以随时离开。到手的东西都归你，被打倒就结束。</p>${g2([['敌人等级', `${a + 1} 到 ${a + 4}`], ['通关次数', S.dc[f] || 0], ['首领', LOCAL[k][z][0]]], 't3')}<div class="bt">${btn('进入地下城', 'dgin', { c: 'c', s: '精力 20', off: S.e < 20 || S.life < M * .5 || S.bt })}</div>${S.life < M * .5 ? '<p class="mu">生命不到一半，先养好伤。</p>' : ''}<h2>固定掉落的图纸</h2><p>${bpOf(f).map(bpn).join('，')}</p>`}</div>`;
  },
  idle() {
    const k = arg == 'bot' ? 'bot' : 'sc', I = S.idl[k], t = now(), nm = k == 'bot' ? '部署自动机器人' : '搜刮';
    if (I) { const d = idDone(S, k, t), full = d >= I.n; return `<div class="w">${bk_('go:wild', '野外')}${h1_(nm)}${resBox()}<div class="ck_" id="ick" data-e="${I.t + I.ms * I.n}">${hms(I.t + I.ms * I.n - t)}</div><p style="text-align:center" class="mu">${fName(I.f)}，完成 ${d}/${I.n} 次</p>${pgb(I.t, I.ms * I.n)}<p>${full ? '全部完成了，把东西拿回来吧。' : '可以去做别的事，关掉网页也会继续。'}</p><div class="bt">${full ? btn('领取', 'idtake:' + k, { c: 'c' }) : btn('现在收工', 'idtake:' + k, { c: 'o', s: `只拿已完成的 ${d} 次${k == 'bot' ? '，没用的核心退回' : ''}` })}</div></div>`; }
    const f = here_(S), bad = idBad(S, k, f), mx = Math.max(1, idMax(S, k)), n = ST_.in = Math.max(1, Math.min(mx, ST_.in || mx)), o = ST_.io ||= {}, tm = o.tm || 0;
    const bs = (id, i, n, d, on, cost) => `<button class="bo ${on ? 'on' : ''}" data-do="ido:${id}" aria-pressed="${!!on}">${ic(i)}<span><b>${n}</b><small>${d}</small></span><em>${on ? '已开启' : '开启'}<small>${cost}</small></em></button>`, q = Math.ceil(n / 4);
    return `<div class="w">${bk_('go:wild', '野外')}${h1_(nm)}<div class="ck_" id="ict">${hms(n * IDM[k] * (1 - tm * .2))}</div><p style="text-align:center" class="mu">${fName(f)}</p>${bad ? `<div class="res cut bad"><p>${bad}。</p></div>` : ''}<div class="lt" id="idv">${idList(k, f, n, o)}</div>${bs('tm', 'watch', `减少时间${tm ? `（当前 ${tm * 20}%）` : ''}`, '每档快 20%，可以叠到 40%', tm, `能量饮 ×${q}/档`)}${bs('x2', 'crate', '双倍收获', '雇人帮手，物品和经验翻倍', o.x2, fmt(idCost(S, k, f, n, { x2: 1 }).cash))}${bs('xp', 'neuro', '经验加成', '经验 +80%', o.xp, `跳跳糖 ×${q}`)}
    <div class="nm">${btn('最小', 'idn:min', { c: 'o' })}<input type="number" id="idn" min="1" max="${mx}" value="${n}" aria-label="次数">${btn('最大', 'idn:max', { c: 'o' })}</div><input type="range" id="idr" min="1" max="${mx}" value="${n}" aria-label="次数"><div class="nm s">${[-10, -5, -1, 1, 5, 10].map(v => btn(v > 0 ? '+' + v : v, 'idn:' + v, { c: 'o' })).join('')}</div><div class="bt">${btn('开始', 'idgo:' + k, { c: 'c', off: bad })}</div>${k == 'bot' ? `<h2>AI 核心<small>你有 ${inv(S, 'ai')} 个</small></h2><p class="mu">敌人和搜刮都会掉，军火店也卖。也可以自己组装。</p><div class="bt">${btn('组装一个', 'aimake', { s: `走私芯片 ${inv(S, 'chip')}/3，600 信用点`, off: inv(S, 'chip') < 3 || S.cash < 600 })}</div>` : ''}</div>`;
  }
});
const idList = (k, f, n, o) => { const c = idCost(S, k, f, n, o), N = Object.entries(c).filter(x => x[1]).map(([i, v]) => i == 'cash' ? `${fmt(v)} 信用点` : `${ITEMS[i].n} ${inv(S, i)}/${v}`); return `<p>需要：${N.join('，') || (k == 'sc' ? `探索等级 ${findNeed(f)}` : '')}</p><p>每次有机会得到：</p>${lootLs(lootT(S, f, k == 'bot' ? 2 : 1))}<p>经验 +${fmt(n * idXp(S, k, f) * (o.x2 ? 2 : 1) * (o.xp ? 1.8 : 1))}${k == 'sc' ? `，探索经验 +${Math.round(n * (o.xp ? 1.8 : 1))}` : ''}</p>`; };
const bDone = r => {   // 一场打完：街头对手走袭击结算，其余走野外结算
  const B = r.B; if (B.src == 'n') { const p = NPC.find(n => n.key == B.key); ST_.br = null; page = 'who'; arg = B.key; if (r.end == 'run') { say('你撤了，精力白费了。'); return; } atkDone(p, attack(S, p, now(), { lines: r.L, win: r.end == 'win' ? 1 : -1 })); return; }
  ST_.br = wildEnd(S, r, now()); if (r.end == 'win') quest('field'); if (ST_.br.up) toast(`升到 ${S.lvl} 级`); if (r.end == 'lose') Net.push(S);
};
Object.assign(A2, {
  thr(d) { const f = here_(S); S.thr[f] = Math.max(0, Math.min(S.dc[f] || 0, fThr(S, f) + +d)); S.scn = null; }, foe(i) { ST_.fe = ST_.fe == i ? null : +i; }, rescan() { if (S.e < 2 || blocked({ away: 1 })) return; S.e -= 2; const c = scanS(S, here_(S), now()); c.q++; c.k = []; ST_.fe = null; $('pane').scrollTop = 0; },
  fgo(i) { if (blocked({ away: 1 }) || S.bt || S.dg || S.e < 5) return; const f = here_(S), B = foesAt(S, f, now()).find(x => x.i == i); if (!B) return; S.e -= 5; ST_.fe = null; bNew(S, B, { src: 'w', f }); page = 'fight'; $('pane').scrollTop = 0; },
  ba(k) { const r = bAct(S, k, now()); if (r.err != null) return r.err && toast(r.err); ST_.dm = r; if (r.end) { bDone(r); $('pane').scrollTop = 0; } }, bauto() { let r; for (let i = 0; i < 60 && S.bt; i++) { r = bAct(S, autoK(S), now()); if (r.err != null) return r.err && toast(r.err); } if (r?.end) bDone(r); $('pane').scrollTop = 0; },
  npcgo() { const p = NPC.find(n => n.key == arg); if (!p) return; if (S.bt || S.dg) return toast('先打完眼前这一场'); const r = attack(S, p, now(), 'go'); if (r.err) return toast(r.err); bNew(S, { n: p.n, l: p.l, kd: 'g', af: null, boss: p.city ? 1 : 0, st: p.st, mx: 90 + p.l * 10, wp: 1 + p.l * .03, ar: 1 + p.l * .025 }, { src: 'n', key: p.key, sc: p.city ? p.city + ',2' : 'home,' + p.l % 4 }); page = 'fight'; $('pane').scrollTop = 0; },
  dgin() { const r = dgIn(S, here_(S), now()); if (r.err) toast(r.err); $('pane').scrollTop = 0; }, dgo(r) { if (!S.dg || S.bt || blocked({ away: 1 })) return; bNew(S, dgFoe(S, +r), { src: 'd', f: S.dg.f, risk: +r }); page = 'fight'; $('pane').scrollTop = 0; }, dgout() { S.dg = null; say('你原路退了出来，东西都还在。', 1); page = 'wild'; }, dgmed() { const m = medK(S); if (!m) return; S.life = Math.min(maxL(S), S.life + maxL(S) * medV[m] * (1 + bon(S, 'medi') / 100)); give(S, m, -1); say(`用了${ITEMS[m].n}。`, 1); },
  idle(k) { page = 'idle'; arg = k; res = null; ST_.in = 0; $('pane').scrollTop = 0; }, ido(k) { const o = ST_.io ||= {}; if (k == 'tm') o.tm = ((o.tm || 0) + 1) % 3; else o[k] = !o[k]; }, idn(v) { const m = Math.max(1, idMax(S, arg == 'bot' ? 'bot' : 'sc')); ST_.in = v == 'min' ? 1 : v == 'max' ? m : Math.max(1, Math.min(m, (ST_.in || 1) + +v)); ST_.nk = 1; },
  idgo(k) { const r = idGo(S, k, here_(S), ST_.in, ST_.io || {}, now()); if (r.err) return toast(r.err); ST_.io = {}; $('pane').scrollTop = 0; }, idtake(k) { const r = idTake(S, k, now()); if (!r) return; quest('explore', k == 'sc' ? r.d : 0); page = 'wild'; $('pane').scrollTop = 0; say(r.d ? `${fName(r.I.f)}，${r.d} 次。经验 <b>+${fmt(r.xp)}</b>。<br>${lootTx(r.got)}` : '一次都还没完成，空手回来了。', r.d); if (r.up) toast(`升到 ${S.lvl} 级`); },
  aimake() { if (inv(S, 'chip') < 3 || S.cash < 600) return; give(S, 'chip', -3); S.cash -= 600; give(S, 'ai'); toast('组装好一个 AI 核心'); }
});
// 滑块拖动时只更新数字和清单
document.addEventListener('input', e => { if (e.target.id != 'idr' && e.target.id != 'idn') return; const k = arg == 'bot' ? 'bot' : 'sc', m = Math.max(1, idMax(S, k)), n = Math.max(1, Math.min(m, e.target.value | 0)); ST_.in = n; const o = ST_.io || {}, w = e.target.id == 'idr' ? 'idn' : 'idr'; $(w).value = n; $('ict').textContent = hms(n * IDM[k] * (1 - (o.tm || 0) * .2)); $('idv').innerHTML = idList(k, here_(S), n, o); });
document.addEventListener('change', e => { if (e.target.id == 'idr' || e.target.id == 'idn') { ST_.nk = 1; e.target.blur(); render(); } });
let idOld = ''; function wildTick() { const L = idFull(S, now()), k = L.join(); if (k && k != idOld && L.length >= idOld.split(',').filter(Boolean).length) toast(`${L.includes('bot') && !idOld.includes('bot') ? '机器人跑完了' : '搜刮完成了'}，可以去野外领取`); idOld = k; const c = $('ick'); if (c) c.textContent = hms(c.dataset.e - now()); return k; }
