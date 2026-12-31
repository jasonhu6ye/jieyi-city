// 借忆之城：战斗专精（4 条路线，每条 10 级）和主动技能（12 个，每次带一个）
// 点数从 5 级起每升 1 级给 1 点；技能只在拿着对应武器时生效；主动技能什么武器都能用
const ZJ = {
  blade: ['利刃', 'knife', '流血、处决、吸血。拖得越久，对方越站不住。', [['磨刃', '伤害 +6%', { dmg: 6 }], ['深割', '流血伤害 +50%', { bl: 50 }], ['轻步', '闪避 +4%', { dg: 4 }], ['连斩', '每一连击多加 2% 伤害', { cb: 2 }], ['不止血', '流血多持续 2 回合', { bn: 2 }], ['见红', '暴击率 +6%', { cr: 6 }], ['饮刃', '造成的伤害有 3% 变成生命', { lc: 3 }], ['断后', '对方生命低于 35% 时，伤害 +20%', { ex: 20 }], ['斩杀', '暴击伤害 +30%', { cd: 30 }], ['一线天', '伤害 +12%', { dmg: 12 }]]],
  blunt: ['钝器', 'fist', '打失衡、扛伤害、反击。站得稳，再出手。', [['沉腕', '失衡 +20%', { ps: 20 }], ['厚皮', '受到的伤害 -5%', { rd: 5 }], ['重心', '命中 +5%', { ac: 5 }], ['砸接缝', '对失衡的敌人伤害 +20%', { st: 20 }], ['反震', '防御反击伤害 +30%', { ct: 30 }], ['铁骨', '受到的伤害 -7%', { rd: 7 }], ['震荡', '失衡 +30%', { ps: 30 }], ['加重', '伤害 +8%', { dmg: 8 }], ['山崩', '对失衡的敌人再 +30%', { st: 30 }], ['不倒', '受到的伤害 -10%', { rd: 10 }]]],
  gun: ['枪械', 'pistol', '先手、补枪、暴击。别让它走到你面前。', [['稳瞄', '命中 +6%', { ac: 6 }], ['抢先', '第一回合伤害 +25%', { fs: 25 }], ['双发', '补枪机会 +12%', { ex2: 12 }], ['标定', '暴击率 +6%', { cr: 6 }], ['穿甲', '打在护盾上多留 20% 伤害', { pi: 20 }], ['弹幕', '补枪机会 +15%', { ex2: 15 }], ['屏息', '超载一击伤害 +15%', { ul: 15 }], ['拉开距离', '闪避 +6%', { dg: 6 }], ['爆头', '暴击伤害 +35%', { cd: 35 }], ['清场', '伤害 +12%', { dmg: 12 }]]],
  tech: ['电子', 'term', '黑入、破甲、超载。让它的系统替你干活。', [['后门', '黑入成功率 +8%', { hk: 8 }], ['回充', '出手有 25% 机会多充 1 格', { cg: 25 }], ['绝缘', '受到的伤害 -5%', { rd: 5 }], ['延时', '破甲多持续 1 回合', { bk: 1 }], ['过压', '伤害 +14%', { dmg: 14 }], ['穿盾', '打在护盾上多留 20% 伤害', { pi: 20 }], ['回流', '造成的伤害有 3% 变成生命', { lc: 3 }], ['满载', '超载一击伤害 +20%', { ul: 20 }], ['根权限', '黑入成功率 +12%', { hk: 12 }], ['奇点', '超载一击伤害 +30%', { ul: 30 }]]]
}, ZJK = Object.keys(ZJ), ZJC = [1, 1, 1, 2, 2, 2, 3, 3, 3, 4], ZJU = [1, 4, 8];
// 主动技能：[路线, 名字, 说明, 冷却回合, 图标]，每条路线学到 1、4、8 级时各解锁一个
const SKA = {
  b1: ['blade', '放血', '一刀划开，流血 5 回合，伤害很高', 5, 'knife'], b2: ['blade', '影步', '躲开对方这一回合的动作，并且反手一刀，容易暴击', 5, 'boot'], b3: ['blade', '一刀两断', '必中。对方生命低于 35% 时，伤害翻倍', 5, 'katana'],
  h1: ['blunt', '震地', '必中，几乎打满失衡，还能打断蓄力和恢复', 5, 'hammer'], h2: ['blunt', '铁壁', '3 回合内受到的伤害少六成，并充 2 格超载', 6, 'lock'], h3: ['blunt', '碎甲', '砸开护甲，破甲 4 回合', 5, 'crate'],
  g1: ['gun', '三连发', '连开三枪，每枪单独算命中和暴击', 5, 'pistol'], g2: ['gun', '压制', '打一枪，对方 3 回合内命中减半', 6, 'target'], g3: ['gun', '穿甲弹', '必中，无视护盾，伤害很高', 5, 'rifle'],
  t1: ['tech', '过载脉冲', '立刻充 3 格超载，再放一道电弧', 6, 'bolt'], t2: ['tech', '断网', '对方两回合什么都做不了', 7, 'power'], t3: ['tech', '回路', '打出去的伤害有一部分变成自己的生命', 6, 'cross']
}, SKR = k => { const r = SKA[k][0]; return ZJU[Object.keys(SKA).filter(q => SKA[q][0] == r).indexOf(k)]; };
const zjS = S => S.zj ||= { p: {}, a: '', n: 0 }, zjN = (S, r) => zjS(S).p[r] || 0, zjAll = S => Math.max(0, S.lvl - 4), zjUsed = S => ZJK.reduce((a, r) => a + ZJC.slice(0, zjN(S, r)).reduce((x, y) => x + y, 0), 0), zjLeft = S => zjAll(S) - zjUsed(S);
const zjB = (S, r) => { const o = { dmg: 0, bl: 0, dg: 0, cb: 0, bn: 0, cr: 0, lc: 0, ex: 0, cd: 0, ps: 0, rd: 0, ac: 0, st: 0, ct: 0, fs: 0, ex2: 0, pi: 0, ul: 0, hk: 0, cg: 0, bk: 0 }; for (const [, , e] of ZJ[r][3].slice(0, zjN(S, r))) for (const k in e) o[k] += e[k]; return o; };
const skOn = (S, k) => !!SKA[k] && zjN(S, SKA[k][0]) >= SKR(k), skA = S => skOn(S, zjS(S).a) ? S.zj.a : '';
function zjUp(S, r) { const n = zjN(S, r); if (!ZJ[r] || n > 9) return '这条路线已经学完了'; if (zjLeft(S) < ZJC[n]) return '专精点数不够'; S.zj.p[r] = n + 1; if (!skA(S)) { const k = Object.keys(SKA).find(q => skOn(S, q)); if (k) S.zj.a = k; } return ''; }
const zjCost = S => zjS(S).n ? S.lvl * 400 : 0;
function zjReset(S) { const c = zjCost(S); if (!zjUsed(S)) return '还没有学过'; if (S.bt) return '先打完眼前这一场'; if (S.cash < c) return '信用点不够'; S.cash -= c; S.zj = { p: {}, a: '', n: S.zj.n + 1 }; return ''; }
P2.zj = () => {
  const cur = wcl(S), r = ZJ[ST_.zr] ? ST_.zr : cur, R = ZJ[r], n = zjN(S, r), l = zjLeft(S), a = skA(S), c = zjCost(S);
  return `<div class="w">${resBox()}${g2([['可用点数', l], ['已用', zjUsed(S)], ['手上的武器', WCL[cur][0]]], 't3')}<p class="mu">5 级起，每升 1 级得 1 点。技能要拿着对应的武器才生效，主动技能不限武器。</p>${seg('zjr', ZJK.map(k => [k, `${ZJ[k][0]} ${zjN(S, k)}`]), r)}
    <h2>${R[0]}专精<small>${n}/10${r == cur ? '，生效中' : '，换上这类武器才生效'}</small></h2><p class="mu">${R[2]}</p>${n < 10 ? `<div class="bt">${btn(`学“${R[3][n][0]}”`, 'zjup:' + r, { c: 'c', s: `${ZJC[n]} 点`, off: l < ZJC[n] })}</div>` : ''}<div class="ls">${R[3].map((x, i) => row(`${i + 1}. ${x[0]}`, `${x[1]}${ZJU.includes(i + 1) ? `<br>解锁主动技能“${SKA[Object.keys(SKA).filter(q => SKA[q][0] == r)[ZJU.indexOf(i + 1)]][1]}”` : ''}`, i < n ? '<b style="color:var(--y)">已学</b>' : `<b class="mu">${ZJC[i]} 点</b>`, i < n ? '#star' : '#lock')).join('')}</div>
    <h2>主动技能<small>${a ? `带着“${SKA[a][1]}”` : '还没有'}</small></h2><p class="mu">战斗里多一格技能，每次只能带一个，随时可以换。</p><div class="ls">${Object.entries(SKA).map(([k, x]) => row(x[1], `${x[2]}，冷却 ${x[3]} 回合`, skOn(S, k) ? k == a ? '<b style="color:var(--y)">已带上</b>' : btn('带上', 'skset:' + k) : `<b class="mu">${ZJ[x[0]][0]} ${SKR(k)} 级</b>`, '#' + x[4])).join('')}</div>
    <div class="bt">${btn('重置专精', 'zjre', { c: 'o', s: c ? fmt(c) : '第一次免费', off: !zjUsed(S) || S.cash < c })}${btn(`时机条：${S.tqx ? '关' : '开'}`, 'btqs', { c: 'o' })}</div></div>`;
};
Object.assign(A2, { zjr(k) { ST_.zr = k; }, zjup(r) { const x = ZJ[r]?.[3][zjN(S, r)], e = zjUp(S, r); e ? toast(e) : say(`学会了“${x[0]}”，${x[1]}。`, 1); }, skset(k) { if (!skOn(S, k)) return; if (S.bt) return toast('打完这一场再换'); zjS(S).a = k; toast(`带上了“${SKA[k][1]}”`); }, zjre() { const e = zjReset(S); e ? toast(e) : say('专精点数全部退回来了，重新选吧。', 1); } });
