// 借忆之城：每月通行证。做任务得通行证点数，每 100 点一级，共 50 级，两条奖励线
const PSL = 50, PSP = 100, PS0 = 2027 * 12, psM = t => { const d = new Date(t); return Math.max(PS0, d.getUTCFullYear() * 12 + d.getUTCMonth()); }, psTh = m => (m - PS0) % PTH.length, psEnd = m => Date.UTC(Math.floor(m / 12), m % 12 + 1, 1);
// 任务：[计数, 数量, 说明, 去哪里]
const PQ = {
  d: [['exp', 5, '探索 5 次', 'city'], ['field', 3, '赢 3 场野外战斗', 'wild'], ['eat', 1, '去餐厅吃一顿饭', 'eat'], ['train', 50, '训练用掉 50 精力', 'gym'], ['trade', 1, '在收售站做成一笔', 'trade'], ['crime', 5, '犯罪得手 5 次', 'crime'], ['cook', 1, '做一道菜', 'cook'], ['chat', 2, '和 2 位居民聊天', 'folk'], ['miss', 1, '完成一个委托', 'miss'], ['craft', 1, '打印一件装备', 'craft'], ['mine', 3, '挖矿 3 次', 'mine'], ['st', 3, '做成 3 笔街头生意', 'street'], ['boss', 1, '打一次世界首领', 'boss'], ['sleep', 1, '在家睡一觉', 'nest']],
  w: [['dg', 2, '通关 2 次地下城', 'wild'], ['boss', 5, '打 5 次世界首领', 'boss'], ['craft', 3, '打印 3 件装备', 'craft'], ['miss', 5, '完成 5 个委托', 'miss'], ['chat', 10, '和居民聊 10 次', 'folk'], ['trip', 1, '跑一趟外地', 'trip'], ['field', 20, '赢 20 场野外战斗', 'wild'], ['exp', 40, '探索 40 次', 'city'], ['train', 500, '训练用掉 500 精力', 'gym'], ['trade', 6, '在收售站做成 6 笔', 'trade'], ['cook', 6, '做 6 道菜', 'cook'], ['well', 1, '从深井里回来一次', 'well'], ['grow', 3, '收 3 次自己种的食材', 'nest']],
  m: [['lvl', 2, '升 2 级', 'wild'], ['dg', 8, '通关 8 次地下城', 'wild'], ['boss', 15, '打 15 次世界首领', 'boss'], ['craft', 12, '打印 12 件装备', 'craft'], ['miss', 20, '完成 20 个委托', 'miss'], ['trip', 4, '跑 4 趟外地', 'trip'], ['field', 80, '赢 80 场野外战斗', 'wild'], ['exp', 150, '探索 150 次', 'city'], ['cook', 25, '做 25 道菜', 'cook'], ['trade', 25, '在收售站做成 25 笔', 'trade'], ['crime', 150, '犯罪得手 150 次', 'crime'], ['side', 1, '推进一章城市支线', 'side', S => SK.some(k => cityOn(S, k) && sideN(S, k) < 4)], ['oc', 3, '做成 3 次组织大案', 'oc']]
}, PQN = { d: ['每日任务', 5, 20], w: ['每周任务', 6, 100], m: ['每月任务', 8, 150] };
const psPick = (S, k, s, n) => { const L = PQ[k].map((q, i) => [i, hash(s * 131 + i * 17 + k.charCodeAt(0))]).filter(([i]) => !PQ[k][i][4] || PQ[k][i][4](S)).sort((a, b) => a[1] - b[1]).slice(0, n); return L.map(([i]) => [i, 0, 0]); };
const psNew = (m, S) => ({ m, p: 0, got: 0, pg: 0, paid: 0, bl: 0, ex: 0, lv: S.lvl, q: {}, key: {} });
function psS(S, t = S.t) {
  const m = psM(t); let s = S.ps;
  if (!s) { s = S.ps = psNew(m, S); const L = []; for (let l = 1; l <= seaLv(S); l++) { const r = seaClaim(S, l); if (r) L.push(r.u ? ITEMS[r.it[0]].n : seaTx(r).replace(/<[^>]*>/g, '')); } if (L.length) addMail(S, '临渊市政厅', '赛季并入通行证', `旧赛季没领的奖励已经放进背包：${L.join('，')}。以后的奖励都在通行证里。`, null, t); }
  if (s.m != m) { const L = psTake(S); const o = s; s = S.ps = psNew(m, S); s.q = o.q; s.key = o.key; delete s.key.m; if (L.length) addMail(S, '临渊市政厅', '上个月的通行证', `没领的奖励已经放进背包：${psSum(L).replace(/<[^>]*>/g, '')}。`, null, t); }
  for (const [k, id] of [['d', dayOf(t)], ['w', wk(t)], ['m', m]]) if (s.key[k] != id) { s.key[k] = id; s.q[k] = psPick(S, k, id, PQN[k][1]); if (k == 'd') s.sw = 0; }
  const u = s.q.m.find(q => PQ.m[q[0]]?.[0] == 'lvl'); if (u && !u[2] && S.lvl - s.lv > u[1]) { u[1] = Math.min(2, S.lvl - s.lv); if (u[1] > 1) psDone(S, 'm', u); } return s;
}
const psDone = (S, k, q) => { q[2] = 1; S.ps.p += PQN[k][2]; if (typeof toast == 'function' && typeof document != 'undefined') toast(`通行证任务“${PQ[k][q[0]][2]}”完成，+${PQN[k][2]} 点`); };
{ const c0 = cntH; cntH = (S, k, n) => { c0(S, k, n); const s = psS(S); for (const g in PQ) for (const q of s.q[g]) { const T = PQ[g][q[0]]; if (T && T[0] == k && !q[2]) { q[1] = Math.min(T[1], q[1] + n); if (q[1] >= T[1]) psDone(S, g, q); } } }; }
const psLv = s => Math.min(PSL, Math.floor(s.p / PSP)), psEx = s => Math.max(0, Math.floor((s.p - PSL * PSP) / 200));
// 奖励：it 物品，cash 信用点，pt 点数，u 专属装备，co 霓虹币，cos 外观，tk 自选券，b 绑定
function psRw(S, l, paid, m = S.ps.m) {
  const g = uTier(S), k = l % 5, h = psTh(m);
  if (!paid) return l == 40 ? { cos: ['bg', 'pb' + h] } : l == 50 ? { cos: ['tl', 'pf' + h] } : l % 10 == 0 ? { u: 1 } : k == 0 ? { it: [['bx_' + Math.min(5, g + 1), 1]] } : k == 1 ? { cash: Math.round((GP[g] * 25 + 150) * (1 + Math.min(30, l) * .05)) } : k == 2 ? { it: [['drink', 2]] } : k == 3 ? { it: [['bx_' + g, 1]] } : { pt: 8 };
  return l == 10 ? { cos: ['tl', 'pp' + h] } : l == 20 ? { cos: ['fr', 'pp' + h] } : l == 30 ? { tk: ['bp', 2] } : l == 40 ? { cos: ['ht', 'pp' + h] } : l == 50 ? { cos: ['ws', 'pp' + h, 'fr', 'pd' + h] } : k == 0 ? { co: 100 } : k == 2 ? { it: [['drink', 1]], b: 1 } : k == 3 ? { tk: ['food', 1] } : { it: matPk(S, g, 4, l, 2), b: 1 };
}
const psTx = r => r.u ? '忆海系列专属装备' : r.cash ? `${fmt(r.cash)} 信用点` : r.pt ? `${r.pt} 点数` : r.co ? `${r.co} 霓虹币` : r.tk ? `自选${r.tk[0] == 'bp' ? '图纸' : '食材'}券 ×${r.tk[1]}` : r.cos ? [0, 2].filter(i => r.cos[i]).map(i => `${CON[r.cos[i]]}“${COS[r.cos[i]][r.cos[i + 1]][0]}”`).join('，') : pkTx(r.it);
function psGive(S, r) { if (r.cash) S.cash += r.cash; if (r.pt) S.pt += r.pt; if (r.co) pyS(S).c += r.co; if (r.tk) pyS(S).tk[r.tk[0]] += r.tk[1]; if (r.cos) for (let i = 0; i < r.cos.length; i += 2) cosGet(S, r.cos[i], r.cos[i + 1]); if (r.it) for (const x of r.it) (r.b ? giveB : give)(S, ...x); if (r.u) r = { it: [[uDrop(S, 2), 1]] }; return r; }
const psCan = s => psLv(s) - s.got + (s.paid ? psLv(s) - s.pg : 0) + psEx(s) - s.ex;
function psTake(S) { const s = S.ps, L = [], l = psLv(s); while (s.got < l) L.push(psGive(S, psRw(S, ++s.got, 0))); if (s.paid) while (s.pg < l) L.push(psGive(S, psRw(S, ++s.pg, 1))); while (s.ex < psEx(s)) { s.ex++; L.push(psGive(S, { it: [['bx_' + uTier(S), 1], ['drink', 1]] })); } return L; }
const psSum = L => { let c = 0, p = 0, co = 0; const it = {}, tk = {}, o = []; for (const r of L) { c += r.cash || 0; p += r.pt || 0; co += r.co || 0; if (r.it) for (const [k, n] of r.it) it[k] = (it[k] || 0) + n; if (r.tk) tk[r.tk[0]] = (tk[r.tk[0]] || 0) + r.tk[1]; if (r.cos) o.push(psTx(r)); } return [c && `${fmt(c)} 信用点`, p && `${p} 点数`, co && `${co} 霓虹币`, ...Object.entries(it).map(([k, n]) => `${tint(ITEMS[k])} ×${n}`), ...Object.entries(tk).map(x => psTx({ tk: x })), ...o].filter(Boolean).join('，'); };
P2.pass = () => {
  const t = now(), s = psS(S, t), l = psLv(s), h = PTH[psTh(s.m)], n = psCan(s), k = ST_.pv == 'rw' ? 'rw' : 'q', e = psEnd(s.m) - t; let B = '';
  if (k == 'q') B = Object.keys(PQ).map(g => `<h2>${PQN[g][0]}<small>每个 ${PQN[g][2]} 点</small></h2>${g == 'd' && !s.sw && s.q.d.some(q => !q[2]) ? '<p class="mu">每天可以免费换掉一个。</p>' : ''}<div class="ls">${s.q[g].map((q, i) => { const T = PQ[g][q[0]]; return `<div class="pq ${q[2] ? 'ok' : ''}"><div><b>${T[2]}</b><small>${q[1]}/${T[1]}</small></div>${q[2] ? '<b>完成</b>' : `${g == 'd' && !s.sw ? btn('换', 'psswap:' + i, { c: 'o' }) : ''}${btn('去做', 'go:' + T[3])}`}${bar(q[1], T[1])}</div>`; }).join('')}</div>`).join('');
  else B = `<div class="bt">${s.paid ? '<b>付费线已开通</b>' : btn('开通付费线', 'pspaid', { c: 'c', s: `${PSV} 代金券`, off: pyS(S).v < PSV })}${l < PSL ? btn('买 1 级', 'psbuy', { c: 'o', s: `60 币，本月 ${s.bl}/10`, off: s.bl > 9 || pyS(S).c < 60 }) : ''}</div><p class="mu">${PAYON ? '' : '充值暂未开放，付费线现在只能看。'}两条线的点数一样。付费线没有战斗属性、信用点和点数，晚开通也会补发前面的等级。</p><div class="pr_"><b>级</b><b>免费</b><b>付费</b>${Array.from({ length: PSL }, (_, i) => i + 1).map(i => `<i class="${i <= l ? 'on' : ''}">${i}</i><span class="${i <= s.got ? 'psd' : i <= l ? 'on' : ''}">${psTx(psRw(S, i, 0))}</span><span class="${i <= s.pg ? 'psd' : s.paid && i <= l ? 'on' : 'lk'}">${psTx(psRw(S, i, 1))}</span>`).join('')}</div><p class="mu">满级以后，每 200 点再得一只补给箱和一罐能量饮，两条线都一样。</p>`;
  return `<div class="w">${bn('每月通行证', h[0], `还有 ${e > 2 * DAY ? Math.ceil(e / DAY) + ' 天' : dur(e)}结束`, h[1], h[2])}${resBox()}<div class="bx" style="margin-top:12px">${lvr(l, '通行证等级', l >= PSL ? PSP : s.p % PSP, PSP)}</div><div class="bt">${btn('全部领取', 'pstake', { c: n ? 'c' : '', off: !n, s: n ? `${n} 份` : '没有可领的' })}</div>${tkBox(pyS(S).tk)}${seg('psv', [['q', '任务'], ['rw', '奖励']], k)}${B}${k == 'rw' ? uBox() : ''}</div>`;
};
P2.season = P2.pass;
Object.assign(A2, {
  psv(k) { ST_.pv = k; }, pstake() { const L = (psS(S, now()), psTake(S)); if (L.length) { say(`领取了 ${L.length} 份奖励：${psSum(L)}。`, 1); save(1); } },
  psswap(i) { const s = psS(S, now()), q = s.q.d[+i]; if (s.sw || !q || q[2]) return; const N = PQ.d.map((_, j) => j).filter(j => !s.q.d.some(x => x[0] == j)); s.sw = 1; s.q.d[+i] = [pick(N), 0, 0]; },
  pspaid() { const s = psS(S, now()); if (s.paid || !vcUse(S, PSV, '通行证付费线', now())) return; s.paid = 1; say('付费线开通了，前面等级的奖励可以一起领。', 1); }, psbuy() { const s = psS(S, now()); if (s.bl > 9 || psLv(s) >= PSL || !payUse(S, 60)) return; s.bl++; s.p += PSP; }
});
