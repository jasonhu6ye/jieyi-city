// 借忆之城：烹饪（食材、菜谱、火候、点单）
// 食材：每个品级 4 种，依次是肉、菜、粮、调味
const INGN = [['冻鱼块', '水培小白菜', '隔夜米', '粗盐'], ['合成五花肉', '天台番茄', '荞麦面团', '酱油膏'], ['灰羽鸽', '发光蘑菇', '糯米粉', '干辣椒'], ['雪地羊腿', '冰层海带', '老酵头', '陈年茶叶'], ['深湾巨蚝', '绿藻芽', '黑麦', '野蜂蜜'], ['失重和牛', '轨道草莓', '星麦', '记忆松露']], INGP = [40, 110, 380, 1300, 4600, 16000], ING4 = ['肉类', '蔬菜', '主粮', '调味'];
INGN.forEach((L, g) => L.forEach((n, c) => { ITEMS[`i${g}_${c}`] = { n, d: `食材，${ING4[c]}`, g, ing: 1, ic: ['drum', 'bio', 'grain', 'spray'][c], v: INGP[g] }; }));
const ingAt = g => `i${Math.max(0, Math.min(5, g - (Math.random() < .3 ? 1 : 0)))}_${Math.random() * 4 | 0}`;
// 菜：[名, 需要等级, 品级, [肉, 菜, 粮, 味], 加成类别, 数值, 恢复类别, 恢复量, 火候 0 小 1 中 2 大, 一句话]
const DISH = [
  ['白粥', 1, 0, [0, 0, 2, 1], 'mood', 30, 'l', 15, 0, '生病的时候，它是唯一会等你的东西。'], ['蛋炒饭', 1, 0, [0, 1, 2, 1], 'gym', 4, 'e', 8, 2, '锅气比芯片值钱。'], ['盐水煮鱼', 2, 0, [2, 0, 0, 1], 'hunt', 5, 'l', 25, 1, '鱼是假的，汤是真的。'], ['清炒小白菜', 3, 0, [0, 3, 0, 1], 'find', 8, 'h', 40, 2, '三十秒，多一秒都不行。'],
  ['阳春面', 4, 1, [0, 1, 2, 1], 'stat', 3, 'e', 12, 1, '老秦看了一眼，说面条太紧张。'], ['番茄炖肉', 5, 1, [2, 2, 0, 1], 'life', 8, 'l', 35, 0, '炖到窗户起雾就好了。'], ['酱油烤串', 7, 1, [3, 0, 0, 2], 'crime', 2, 'n', 4, 2, '半条街的人会跟着味道过来。'], ['荞麦煎饼', 8, 1, [0, 1, 3, 1], 'mine', 10, 'e', 14, 1, '翻面的那一下，全看缘分。'],
  ['蘑菇炖鸽', 10, 2, [2, 2, 0, 1], 'life', 12, 'l', 45, 0, '汤会发一点光，关灯喝更好。'], ['麻辣糯米鸡', 12, 2, [2, 0, 2, 2], 'crit', 6, 'n', 5, 2, '辣到能听见隔壁的广播。'], ['夜光蘑菇饭', 13, 2, [0, 3, 2, 1], 'find', 18, 'e', 18, 1, '适合走夜路之前吃。'], ['红糖年糕', 15, 2, [0, 0, 3, 2], 'sell', 5, 'h', 90, 0, '嘴甜，生意就好谈。'],
  ['茶香羊腿', 18, 3, [3, 0, 0, 2], 'stat', 7, 'l', 60, 0, '用掉半斤陈茶，山里人看了心疼。'], ['冰海带汤', 20, 3, [0, 3, 0, 2], 'hosp', 12, 'l', 70, 1, '据说喝完能梦见退潮。'], ['酵头面包', 22, 3, [0, 1, 3, 1], 'gym', 10, 'e', 24, 2, '酵头比这座城还老。'], ['羊肉泡饼', 24, 3, [2, 1, 2, 1], 'leech', 5, 'e', 26, 1, '饼要自己掰，掰小一点。'],
  ['蜜汁烤蚝', 28, 4, [3, 0, 0, 2], 'crit', 12, 'n', 8, 2, '壳上还贴着海关的封条。'], ['绿藻拌面', 30, 4, [0, 3, 2, 1], 'mine', 28, 'e', 30, 1, '面会自己动，别怕。'], ['黑麦蜂蜜糕', 32, 4, [0, 0, 3, 2], 'crime', 5, 'h', 180, 0, '给门卫一块，他就看不见你。'], ['海陆一锅', 35, 4, [3, 2, 1, 2], 'life', 24, 'l', 90, 0, '一口锅装得下整条海岸线。'],
  ['松露和牛', 40, 5, [3, 0, 0, 2], 'stat', 14, 'e', 40, 2, '咬下去，会想起一件没发生过的事。'], ['草莓星麦塔', 43, 5, [0, 3, 2, 1], 'mood', 260, 'h', 320, 1, '在失重里烤的，圆得很认真。'], ['忘忧汤', 46, 5, [1, 2, 0, 3], 'xp', 25, 'l', 100, 0, '喝完，先忘掉的是配方。'], ['最后的晚餐', 50, 5, [3, 3, 3, 3], 'stat', 20, 'l', 100, 1, '摆满一桌，只差一个人。']
];
const DQ = [['夹生的', .5, 0], ['家常', 1, 1], ['拿手', 1.4, 3], ['招牌', 1.9, 5]], HEAT = ['小火', '中火', '大火'], DRN = { h: '心情', e: '精力', n: '胆量', l: '生命' }, DISHT = 2 * HR;
Object.assign(TAGN, { cook: '菜的效果', xp: '经验' });
const dNeed = i => DISH[i][3].map((n, c) => [`i${DISH[i][2]}_${c}`, n]).filter(x => x[1]), dCost = i => dNeed(i).reduce((a, [, n]) => a + INGP[DISH[i][2]] * n, 0), dVal = (i, q) => +(DISH[i][5] * DQ[q][1]).toFixed(1), dRes = (i, q) => Math.round(DISH[i][7] * DQ[q][1]);
const dEn = (i, q) => DISH[i][6] == 'e' ? 0 : Math.round((8 + DISH[i][2] * 4) * DQ[q][1]);
const dText = (i, q) => `${dEn(i, q) ? `精力 +${dEn(i, q)}，` : ''}${DRN[DISH[i][6]]} +${dRes(i, q)}${DISH[i][6] == 'l' ? '%' : ''}，2 小时内${tagT(DISH[i][4], dVal(i, q))}`;
function eatDish(S, i, q, now) {
  const D = DISH[i]; if (S.jail > now) return { err: '拘留所里不能用' }; if ((S.cd.dish || 0) > now) return { err: `还很饱，${dur(S.cd.dish - now)}后再吃` }; S.cd.dish = now + 30 * MIN; const m = 1 + bon(S, 'cook') / 200, x = dRes(i, q) * m, t = D[6], e = (v, k, mx) => { if (S[k] < mx) S[k] = Math.min(mx, S[k] + v); };
  e(t == 'e' ? x : dEn(i, q) * m, 'e', maxE(S) * 1.5); if (t == 'l') e(maxL(S) * x / 100, 'life', maxL(S)); if (t == 'n') e(x, 'n', maxN(S) * 1.5); if (t == 'h') e(x, 'h', maxH(S) * 1.5 + 60); S.fd = [i, q, now + DISHT, m]; cnt(S, 'eat'); return { ok: 1, t: `${DQ[q][0]}${D[0]}：${D[9]}<br>${dText(i, q)}。` };
}
DISH.forEach((D, i) => DQ.forEach((Q, q) => { const id = `k${i}_${q}`; ITEMS[id] = { n: Q[0] + D[0], d: dText(i, q), g: Q[2], ic: 'pot', dish: 1, v: Math.round(dCost(i) * [.5, 1.3, 1.8, 2.8][q]), fx: (S, now) => { const r = eatDish(S, i, q, now); if (r.ok) give(S, id, -1); return r; } }; }));
// 技能与加成：只有最近吃的一道菜生效
SKL.cook = ['烹饪', '在厨房做菜', 'pot', S => S.kx, 2.5, 2, 'cook', 1]; SKT.cook = 'cook';
const fdOn = S => S.fd && S.fd[2] > S.t && DISH[S.fd[0]] ? S.fd : null, xbon0 = xbon; xbon = (S, t) => { const f = fdOn(S); return xbon0(S, t) + (f && DISH[f[0]][4] == t ? dVal(f[0], f[1]) * f[3] : 0); };
const cookP = (S, i, h) => { const l = skLv(S, 'cook')[0] - DISH[i][1], ok = h == DISH[i][8], b = Math.min(45, 4 + l * .9), a = Math.min(45, 22 + l * 1.2), r = Math.max(2, 14 - l); return ok ? [r, 100 - r - a - b, a, b] : [45, 55, 0, 0]; };
const INGMAX = 15, ingLeft = (S, k, now) => { const s = Math.floor(now / (3 * HR)) + hereK(S); if (S.ib?.s != s) S.ib = { s, n: {} }; return INGMAX - (S.ib.n[k] || 0); };
function cookGo(S, i, h, n, now) { const D = DISH[i], b = stop(S, now, { away: 1 }), N = dNeed(i); if (b) return { err: b }; if (skLv(S, 'cook')[0] < D[1]) return { err: `烹饪 ${D[1]} 级才会做` }; n = Math.min(n, ...N.map(([k, q]) => Math.floor(inv(S, k) / q))); if (n < 1) return { err: '食材不够' }; const got = {}, P_ = cookP(S, i, h); for (let c = 0; c < n; c++) { for (const [k, q] of N) give(S, k, -q); let r = Math.random() * 100, q = 0; while (q < 3 && r > P_[q]) r -= P_[q++]; const id = `k${i}_${q}`; give(S, id); got[id] = (got[id] || 0) + 1; S.kx += (1 + D[2] * 1.2) * (h == D[8] ? 1 : .6); gainXp(S, 2 + D[2] * 4); } cnt(S, 'cook', n); const hit = h == D[8]; if (hit) S.kh[i] = 1; return { ok: 1, n, got, hit, hi: h > D[8] }; }
// 点单：每小时一位客人；菜市场每 3 小时换一批
const orderOf = (S, now) => { const s = Math.floor(now / HR), l = skLv(S, 'cook')[0], L = DISH.map((d, i) => i).filter(i => DISH[i][1] <= l), i = L[L.length - 1 - (hash(s * 19) * Math.min(5, L.length) | 0)]; return { s, i, who: IN.home.flat()[hash(s * 29) * 28 | 0], pay: Math.round(dCost(i) * 3 + 60) }; };
const ordItem = (S, i) => [1, 2, 3].map(q => `k${i}_${q}`).find(k => inv(S, k));
const ingShop = (S, now) => { const s = Math.floor(now / (3 * HR)), g = CITY[hereK(S)].g, top = Math.max(g, [1, 4, 10, 18, 28, 40].findLastIndex(x => skLv(S, 'cook')[0] >= x)); return Array.from({ length: Math.min(6, top + 1) }, (_, k) => [0, 1, 2, 3].filter(c => k == top || hash(s * 53 + k * 11 + c) < .8).map(c => `i${k}_${c}`)).slice(-3).flat(); };
TRACK.push(['掌勺', '道菜出锅', S => S.cnt.cook || 0, [5, 50, 250, 1000, 5000]]);
Object.assign(P2, {
  cook() {
    const t = now(), l = skLv(S, 'cook')[0], f = fdOn(S), O = orderOf(S, t), od = S.ko == O.s, oi = ordItem(S, O.i), F = FOLKS[O.who], sel = ST_.kd, fil = ST_.kf || 'can', L = DISH.map((d, i) => i).filter(i => DISH[i][1] <= l && (fil == 'all' || dNeed(i).every(([k, n]) => inv(S, k) >= n))), nx = DISH.find(d => d[1] > l), my = Object.keys(S.inv).filter(k => ITEMS[k].dish), hv = Object.keys(S.inv).filter(k => ITEMS[k].ing);
    return `${sub_('cook', 0, 0, '', '厨房', '“火候这种事，锅会告诉你。”')}${skBar('cook')}${f ? row(`正在生效：${ITEMS[`k${f[0]}_${f[1]}`].n}`, `${tagT(DISH[f[0]][4], +(dVal(f[0], f[1]) * f[3]).toFixed(1))}，还有 ${cd(f[2])}`, '', '#pot') : ''}
    <h2>今日点单<small>每小时一位</small></h2>${od ? `<p class="mu">这位客人吃好了，下一位 ${dur((O.s + 1) * HR - t)}后到。</p>` : row(F.n, `想吃${DISH[O.i][0]}，家常以上就行。<br>付 ${fmt(O.pay)} 信用点，交情 +4`, btn('上菜', 'kord', { off: !oi, s: oi ? ITEMS[oi].n : '还没做' }), '#cup')}
    <h2>菜谱<small>会做 ${DISH.filter(d => d[1] <= l).length}/${DISH.length}</small></h2>${seg('kfil', [['can', '食材齐了'], ['all', '全部会做的']], fil)}<div class="ls">${L.map(i => { const D = DISH[i], N = dNeed(i), mx = Math.min(...N.map(([k, n]) => Math.floor(inv(S, k) / n))), on = sel == i; return `<div>${row(`<span style="color:${GCOL[D[2]]}">${D[0]}</span>`, `${dText(i, 1)}<br>${N.map(([k, n]) => `<span ${inv(S, k) < n ? 'style="color:#ff7d98"' : ''}>${ITEMS[k].n} ${inv(S, k)}/${n}</span>`).join('，')}`, btn(on ? '收起' : '下厨', 'ksel:' + i, { c: 'o', off: mx < 1 && !on }), '#pot')}${on ? `<div class="eb"><p>${D[9]}</p><p>${S.kh[i] ? `你记得这道菜要用<b style="color:var(--y)">${HEAT[D[8]]}</b>。` : '还没摸清火候，挑一个试试。火候不对，做不出拿手菜。'}</p>${[1, 5].map(n => n > 1 && mx < 2 ? '' : `<div class="bt">${HEAT.map((h, q) => btn(h, `kgo:${i}:${q}:${n}`, { c: S.kh[i] && q == D[8] ? 'c' : 'o', s: `做 ${Math.min(n, mx)} 份`, off: mx < 1 })).join('')}</div>`).join('')}</div>` : ''}</div>`; }).join('') || '<p class="mu">现有的食材凑不成一道菜，去下面的菜市场看看。</p>'}</div>${nx ? `<p class="mu">烹饪 ${nx[1]} 级学会${nx[0]}。</p>` : ''}
    ${my.length ? `<h2>做好的菜</h2><div class="ls">${my.map(k => row(`${tint(ITEMS[k])} ×${inv(S, k)}`, ITEMS[k].d, btn('吃掉', 'use:' + k, { off: (S.cd.dish || 0) > t }), '#pot')).join('')}</div>` : ''}
    <h2>菜市场<small>每 3 小时换一批</small></h2><div class="ls">${ingShop(S, t).map(k => row(`${tint(ITEMS[k])}${inv(S, k) ? ` ×${inv(S, k)}` : ''}`, `${ITEMS[k].d}，剩 ${ingLeft(S, k, t)} 份`, btn(fmt(buyAt(S, k)), `ibuy:${k}:1`, { off: S.cash < buyAt(S, k) || !ingLeft(S, k, t) }) + btn('×5', `ibuy:${k}:5`, { c: 'o', off: S.cash < buyAt(S, k) * 5 || ingLeft(S, k, t) < 5 }), '#' + k)).join('')}</div><p class="mu">探索、狩猎、野外敌人和搜刮也会得到食材，城市越远，食材越好。</p>${hv.length ? `<h2>手上的食材</h2><p>${hv.map(k => `${tint(ITEMS[k])} ×${inv(S, k)}`).join('，')}</p>` : ''}</div>`;
  }
});
Object.assign(A2, {
  kfil(k) { ST_.kf = k; }, ksel(i) { ST_.kd = ST_.kd == i ? null : +i; }, ibuy(k, n) { if (blocked({ away: 1 }) || !ingShop(S, now()).includes(k)) return; const c = buyAt(S, k) * +n; if (S.cash < c || ingLeft(S, k, now()) < +n) return; S.cash -= c; S.ib.n[k] = (S.ib.n[k] || 0) + +n; give(S, k, +n); toast(`买下${ITEMS[k].n} ×${n}`); },
  kgo(i, h, n) { const l0 = skLv(S, 'cook')[0], r = cookGo(S, +i, +h, +n, now()); if (r.err) return toast(r.err); quest('cook', r.n); const l1 = skLv(S, 'cook')[0], nw = DISH.filter(d => d[1] > l0 && d[1] <= l1).map(d => d[0]); if (dNeed(+i).some(([k, q]) => inv(S, k) < q)) ST_.kd = null; say(`出锅：${Object.entries(r.got).map(([k, q]) => `${tint(ITEMS[k])} ×${q}`).join('，')}。<br>${r.hit ? '火候正好，记住了。' : r.hi ? '火大了，下次小一点。' : '火小了，下次大一点。'}${l1 > l0 ? `<br><b>烹饪升到 ${l1} 级</b>${nw.length ? `，学会了${nw.join('、')}` : ''}。` : ''}`, r.hit); $('pane').scrollTop = 0; },
  kord() { const O = orderOf(S, now()), k = ordItem(S, O.i); if (blocked({ away: 1 }) || S.ko == O.s || !k) return; S.ko = O.s; const p = Math.round(O.pay * [1, 1, 1.4, 2][+k.slice(-1)]); give(S, k, -1); S.cash += p; S.kx += 1 + DISH[O.i][2]; const r = relOf(S, O.who); S.rel[O.who] = [r[0] + 4, ...r.slice(1)]; say(`${FOLKS[O.who].n}吃完把碗推回来，付了 <b>${fmt(p)}</b> 信用点。`, 1); $('pane').scrollTop = 0; }
});

// 餐厅：每个街区一家，招牌菜是那座城市品级的菜；坐下就吃，不进背包
const EATS = {
  home: [['半夜两点粥铺', '只在别人睡着的时候开门。'], ['滩边大排档', '塑料凳子比客人先认识你。'], ['招牌背面食堂', '厨师靠霓虹灯照明。'], ['井口小炒', '热气从井盖里冒上来。']], hill: [['雾里粥棚', '看不见老板，只看见勺子。'], ['旧收音机餐吧', '点歌送一碟咸菜。'], ['缆车上的厨房', '吃完正好到站。'], ['守林人的灶', '柴火是捡的，故事是真的。']],
  reef: [['甲板面馆', '桌子会跟着潮水晃。'], ['珊瑚炖菜馆', '汤是温的，灯是活的。'], ['涨潮烧烤', '潮来了就换楼上坐。'], ['潜水员煎饼铺', '老板数到三就翻面。']], sand: [['鼓点面摊', '下面的节奏很讲究。'], ['矿工炖锅', '一锅养活三个班。'], ['日光烤串', '不用火，用镜子。'], ['驼铃饼铺', '饼硬得可以当盾。']],
  rust: [['机械手食堂', '帮厨有六条胳膊。'], ['磁铁山鸡庄', '筷子要用木头的。'], ['深夜电台饭堂', '每上一道菜，念一个名字。'], ['酸雨沟糖水铺', '外面酸，里面甜。']], glass: [['吹泡泡炖品', '碗是当天吹的。'], ['透明厨房', '厨师从不背对客人。'], ['倒影饭店', '水里那桌总是先吃完。'], ['失物塔甜品', '勺子没有一对一样的。']],
  pole: [['零下羊肉馆', '进门先发一条毯子。'], ['冰芯汤屋', '汤底有三万年。'], ['值班护士的面包房', '按铃就有热的。'], ['极光泡馍', '窗口位要排队。']], hang: [['网兜羊腿', '菜从上面吊下来。'], ['倒挂汤馆', '汤不洒，是本事。'], ['回声面包店', '三天前的香味刚到。'], ['风穴饭庄', '帽子请寄存。']],
  bell: [['铸钟师食堂', '开饭敲一下就够。'], ['经轮素斋', '转一圈，上一道。'], ['香料桥面包坊', '猜中配料打八折，没人猜中过。'], ['无声泡馍', '点菜请写字。']], salt: [['头等舱烤蚝', '安全带可以解开了。'], ['免税面馆', '香水味是上一任留下的。'], ['塔台甜点', '每一盘都获准降落。'], ['转盘火锅', '菜自己转到你面前。']],
  alga: [['菌丝蚝场', '墙会告诉你哪只最新鲜。'], ['果园面屋', '先跟面说声谢谢。'], ['发酵甜品厂', '整栋楼都是烤箱。'], ['根须大锅饭', '锅底连着地底。']], orbit: [['失重牛排馆', '肉要追着切。'], ['太阳帆甜品', '烤箱朝着太阳。'], ['坟场汤吧', '敬每一颗退休的卫星。'], ['最后一桌', '只有一张桌子，灯只照着你。']]
};
const eatN = (k, z) => EATS[k][z][0], menuOf = (k, z) => { const g = CITY[k].g, a = g * 4 + z; return [[a, 2], [g * 4 + (z + 1) % 4, 1], [g * 4 + (z + 2) % 4, 1], [g ? (g - 1) * 4 + z : (z + 3) % 4, 1]]; }, menuP = (i, q) => Math.round(dCost(i) * [0, 1.6, 2.4][q] + 20), WANT = 3;
const eatS = (S, now) => { const s = Math.floor(now / (6 * HR)); if (S.er?.s != s) S.er = { s, n: {} }; return S.er.n; };
P2.eat = () => {
  if (S.trip && !S.trip.at) return P.trip(); const t = now(), k = hereK(S), z = ST_.z || 0, M = menuOf(k, z), full = (S.cd.dish || 0) > t, f = fdOn(S), sg = M[0][0], n = WANT - (eatS(S, t)[k + z] || 0), it = ordItem(S, sg);
  return `${top_(`${k},${z}`, 0, '', eatN(k, z), EATS[k][z][1], ['zone:' + z, CITY[k].a[z][0]])}<div class="w">${resBox()}${f ? row(`正在生效：${DQ[f[1]][0]}${DISH[f[0]][0]}`, `${tagT(DISH[f[0]][4], +(dVal(f[0], f[1]) * f[3]).toFixed(1))}，还有 ${cd(f[2])}`, '', '#pot') : ''}<h2>菜单<small>${full ? `还很饱，${dur(S.cd.dish - t)}后再吃` : '坐下就吃'}</small></h2><div class="ls">${M.map(([i, q], x) => row(`<span style="color:${GCOL[DQ[q][2]]}">${DISH[i][0]}</span>${x ? '' : '　招牌'}`, dText(i, q), btn(fmt(menuP(i, q)), 'eatgo:' + x, { off: full || S.cash < menuP(i, q) }), '#pot')).join('')}</div><p class="mu">吃过招牌菜，就能记住它的火候。</p>
  <h2>后厨收菜<small>每 6 小时收 ${WANT} 份</small></h2>${row(DISH[sg][0], n < 1 ? '今天收够了，晚点再来' : `家常以上都收，价钱比别处高。还收 ${n} 份`, btn('卖一份', 'eatsell', { off: n < 1 || !it, s: it ? fmt(ITEMS[it].v * 1.3) : skLv(S, 'cook')[0] < DISH[sg][1] ? `烹饪 ${DISH[sg][1]} 级会做` : '你还没做' }), '#bowl')}<div class="bt">${btn('去厨房做菜', 'go:cook', { c: 'o' })}</div></div>`;
};
Object.assign(A2, {
  eatgo(x) { if (blocked({ away: 1 })) return; const [i, q] = menuOf(hereK(S), ST_.z || 0)[x], c = menuP(i, q); if (S.cash < c) return; const r = eatDish(S, i, q, now()); if (r.err) return toast(r.err); S.cash -= c; quest('use'); let u = ''; if (x == 0 && !S.kh[i]) { S.kh[i] = 1; u = `<br>你看了一眼灶台，记住了：${HEAT[DISH[i][8]]}。`; } say(r.t + u, 1); $('pane').scrollTop = 0; },
  eatsell() { if (blocked({ away: 1 })) return; const f = hereK(S) + (ST_.z || 0), E = eatS(S, now()), k = ordItem(S, menuOf(hereK(S), ST_.z || 0)[0][0]); if (!k || (E[f] || 0) >= WANT) return; E[f] = (E[f] || 0) + 1; const c = Math.round(ITEMS[k].v * 1.3); give(S, k, -1); S.cash += c; say(`后厨尝了一口，点点头。${tint(ITEMS[k])}卖了 <b>${fmt(c)}</b> 信用点。`, 1); }
});
