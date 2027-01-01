// 借忆之城：代金券、霓虹币、VIP、月卡季卡、礼包、外观、装备方案
// 充值总开关。关着的时候谁都不能充值、不会发券。打开之前必须先接好服务器记账：券、币和订单不能信网页存档
let PAYON = false;
// 真钱只能买代金券，1 券 = 1 美元，不算累充；花代金券才算累充，每券 100 点 VIP 经验
const VCT = [1, 5, 10, 20, 50, 100], PAYT = [[1, 100, 0], [5, 520, 20], [10, 1080, 80], [20, 2240, 240], [50, 5800, 800], [100, 12000, 2000]], VPX = [100, 500, 1000, 2000, 4000, 8000, 15000, 25000, 40000, 60000], CDT = { m: ['月卡', 5, 30, 300], q: ['季卡', 13, 90, 1000] }, PSV = 10, CAPS = [20, 50, 100, 200, 500];
const pyS = S => { const P = S.py ||= {}; P.v ||= 0; P.c ||= 0; P.x ||= 0; P.od ||= []; P.own ||= {}; P.on ||= {}; P.cap ||= 100; P.cl ||= {}; P.bd ||= {}; P.tk ||= { bp: 0, food: 0 }; P.sl ||= 0; P.es ||= 0; P.rn ||= 0; return P; };
const vipX = x => VPX.filter(v => x >= v).length, vipL = S => vipX(S.py?.x || 0), cdOn = S => { const c = S.py?.cd; return c && c.e > S.t ? c : null; }, VSH = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5], shfX = S => VSH[vipL(S)] + (S.py?.sl || 0), idlX = S => vipL(S) * 2 + (cdOn(S) ? 6 : 0), potX = S => cdOn(S) ? 1 : 0;
{ const x0 = xbon; xbon = (S, t) => x0(S, t) + (t == 'xp' || t == 'find' ? vipL(S) : 0); }
// 绑定物品：能用，不能卖、不能送
const giveB = (S, k, n) => { give(S, k, n); const b = pyS(S).bd; b[k] = (b[k] || 0) + n; };
const selDo = f => { selF++; try { return f(); } finally { selF--; } }, selW = (o, L) => { for (const k of L) { const f = o[k]; if (f) o[k] = function (...a) { return selDo(() => f.apply(this, a)); }; } };
selW(A2, ['wsell', 'swapgo', 'tsell', 'trjunk']);

// ---------- 外观：编号: [名字, 霓虹币价格（0 是不卖）, 来源, 颜色 1, 颜色 2, 会动] ----------
const PTH = [['雨棚街', 'home,0', '#6fe0a0'], ['无名城', 'orbit,3', '#b48cff'], ['零号轨道', 'orbit,1', '#4fd0c8']], by3 = (id, f) => Object.fromEntries(PTH.map((t, i) => [id + i, f(t, i)]));
const COS = {
  tl: { t1: ['雨夜常客', 180], t2: ['夜班经理', 180], t3: ['黄灯不停', 180], t4: ['从不加班', 180], first: ['第一束霓虹', 0, '第一次花代金券'], ...by3('pf', t => [t[0] + '住客', 0, `“${t[0]}”通行证免费线 50 级`]), ...by3('pp', t => [t[0] + '贵客', 0, `“${t[0]}”通行证付费线 10 级`]) },
  fr: { f1: ['黄黑警戒', 300, '', '#dcd612', '#3a3a10'], f2: ['冷光蓝', 300, '', '#4db8ff', '#0d3a5a'], f3: ['锈火', 300, '', '#ff8a3c', '#5a1a10'], first: ['初亮', 0, '第一次花代金券', '#ff5c9a', '#4fd0c8'], card: ['四季灯', 0, '购买季卡', '#ffd23f', '#6fe0a0'], v5: ['流光', 0, 'VIP 5', '#ee33c6', '#4db8ff', 1], ...by3('pp', t => [t[0] + '边框', 0, `“${t[0]}”通行证付费线 20 级`, t[2], '#22303a']), ...by3('pd', t => [t[0] + '流光', 0, `“${t[0]}”通行证付费线 50 级`, t[2], '#ee2b55', 1]) },
  cc: { c1: ['酸橙', 120, '', '#b6ff4a'], c2: ['珊瑚', 120, '', '#ff8f7a'], c3: ['电蓝', 120, '', '#6cc4ff'], c4: ['藕紫', 120, '', '#d0a0ff'], v2: ['灯牌粉', 0, 'VIP 2', '#ff6db8'] },
  ht: { h1: ['旧港晨雾', 480, '', '#8ff2ff', 'reef,1'], h2: ['沙海黄昏', 480, '', '#ffc36a', 'sand,2'], v6: ['霓虹雨夜', 0, 'VIP 6', '#ff6db8', 'home,2'], v10: ['塔顶', 0, 'VIP 10', '#9ad8ff', 'glass,1'], ...by3('pp', t => [t[0] + '之家', 0, `“${t[0]}”通行证付费线 40 级`, t[2], t[1]]) },
  bg: { mc: ['月卡', 0, '月卡有效期内', '#4fd0c8'], qc: ['季卡', 0, '季卡有效期内', '#ffd23f'], ...by3('pb', t => [t[0] + '徽章', 0, `“${t[0]}”通行证免费线 40 级`, t[2]]) },
  ws: by3('pp', t => [t[0] + '涂装', 0, `“${t[0]}”通行证付费线 50 级`, t[2]])
}, CON = { tl: '称号', fr: '名片边框', cc: '聊天颜色', ht: '家园主题', bg: '徽章', ws: '武器外观' }, cosOk = (k, id) => typeof id == 'string' && Object.hasOwn(COS[k], id) ? id : '';
const cosHas = (S, k, id) => !!COS[k][id] && (!!S.py?.own?.[k + '_' + id] || /^v\d+$/.test(id) && vipL(S) >= +id.slice(1) || k == 'bg' && !!cdOn(S) && (id == 'mc' || id == 'qc' && !!cdOn(S).q)), cosOn = (S, k) => { const id = S.py?.on?.[k]; return id && cosHas(S, k, id) ? id : ''; }, cosGet = (S, k, id) => { pyS(S).own[k + '_' + id] = 1; };
const vxOf = S => [S.py?.hide ? 0 : vipL(S), cosOn(S, 'tl'), vipL(S) > 9 && S.py.ct || '', cosOn(S, 'fr'), cosOn(S, 'cc'), cosOn(S, 'bg')], vxCl = v => { v = Array.isArray(v) ? v : []; const L = num(v[0], 10) | 0; return [L, cosOk('tl', v[1]), L > 9 ? str(v[2], 6).trim() : '', cosOk('fr', v[3]), cosOk('cc', v[4]), cosOk('bg', v[5])]; };
const vxTag = v => `${v[0] ? `<span class="vt">VIP ${v[0]}</span>` : ''}${v[5] ? `<span class="vt" style="--v:${COS.bg[v[5]][3]}">${COS.bg[v[5]][0]}</span>` : ''}${v[2] || v[1] ? `<span class="vt o">${esc(v[2] || COS.tl[v[1]][0])}</span>` : ''}`, vxEm = (n, v) => { const f = COS.fr[v[3]], e = `<div class="em cut">${emblem(n)}</div>`; return f ? `<div class="frx cut ${f[5] ? 'mv' : ''}" style="--f1:${f[3]};--f2:${f[4]}">${e}</div>` : e; };
const nestTh = S => COS.ht[cosOn(S, 'ht')], wsC = S => COS.ws[cosOn(S, 'ws')]?.[3];

// ---------- 记账 ----------
const payM = (S, now) => pyS(S).od.filter(o => o.k == 'v' && !o.ref && psM(o.t) == psM(now)).reduce((a, o) => a + o.u, 0), payOd = (S, o, now) => { const L = pyS(S).od; o = { i: Math.max(now, (L[0]?.i || 0) + 1), t: now, ...o }; L.unshift(o); if (L.length > 200) L.pop(); return o; };
// 充值代金券：只有开关打开、付款成功以后才会走到这里
function payIn(S, k, now) { const u = VCT[k], P = pyS(S); if (!PAYON) return { err: '充值暂未开放' }; if (!u) return { err: '没有这一档' }; if (payM(S, now) + u > P.cap) return { err: `超过了你设的每月上限 ${P.cap} 美元` }; P.v += u; return { ok: 1, o: payOd(S, { k: 'v', u, n: `代金券 ×${u}` }, now) }; }
// 花代金券：算累充
function vcUse(S, u, n, now) { const P = pyS(S); if (!(u > 0) || P.v < u) return false; P.v -= u; P.x += u * 100; payOd(S, { k: 's', u, n }, now); if (!P.first) { P.first = 1; cosGet(S, 'tl', 'first'); cosGet(S, 'fr', 'first'); giveB(S, 'drink', 10); } log(S, `花 ${u} 代金券买了${n}`, now); return true; }
const buyCo = (S, k, now) => { const T = PAYT[k]; if (!T || !vcUse(S, T[0], `${T[1]} 霓虹币`, now)) return false; pyS(S).c += T[1]; return true; };
function buyCd(S, k, now) { const C = Object.hasOwn(CDT, k) && CDT[k]; if (!C || !vcUse(S, C[1], C[0], now)) return false; const P = pyS(S), c = P.cd; P.c += C[3]; if (c && c.e > now) { c.tot += C[2]; c.e += C[2] * DAY; if (k == 'q') c.q = 1; } else P.cd = { s: now, e: now + C[2] * DAY, tot: C[2], n: 0, q: k == 'q' ? 1 : 0 }; if (k == 'q') cosGet(S, 'fr', 'card'); return true; }
// 能量药水：只把精力回满，没有冷却和其他效果，不限购，绑定
ITEMS.ep = { n: '能量药水', d: '精力回满', v: 0, ic: 'bolt', fx: S => { if (S.jail > S.t) return { err: '拘留所里不能用' }; if (S.e >= maxE(S)) return { err: '精力已经是满的' }; give(S, 'ep', -1); S.e = maxE(S); return { t: '喝下能量药水，精力<b>回满</b>。' }; } };
const EPP = 1; function buyEp(S, n, now) { if (![1, 10].includes(n) || !vcUse(S, n * EPP, `能量药水 ×${n}`, now)) return false; giveB(S, 'ep', n); return true; }
// 礼包：[名字, 代金券, 限购, 内容]。内容全部写明，没有随机
const GFT = {
  new: ['新手礼包', 1, 'o', S => ({ co: 60, it: [['drink', 5], ...matPk(S, uTier(S), 4, 1, 3)], tk: ['bp', 1] })], day: ['每日补给', 1, 'd', S => ({ co: 60, it: [['drink', 2]], tk: ['food', 2] })],
  mat: ['每周材料礼包', 3, 'w', S => ({ co: 150, it: matPk(S, uTier(S), 6, wk(S.t), 6) })], bp: ['每周图纸礼包', 5, 'w', S => ({ co: 200, tk: ['bp', 4], it: matPk(S, uTier(S), 4, wk(S.t) + 3, 3) })],
  home: ['家园礼包', 8, 'o', () => ({ co: 300, cos: ['ht', 'h1'], tk: ['food', 6] })], look: ['名片礼包', 10, 'o', () => ({ co: 500, cos: ['fr', 'f2', 'tl', 't1', 'cc', 'c3'], rn: 1 })]
}, GFL = { o: '每人一次', d: '每天一次', w: '每周一次' }, gfKey = (k, now) => ({ o: 1, d: dayOf(now), w: wk(now) })[GFT[k][2]], gfOk = (S, k, now) => pyS(S).cl['g_' + k] != gfKey(k, now), gfTx = r => [r.co && `${r.co} 霓虹币`, r.it && pkTx(r.it), r.tk && `自选${r.tk[0] == 'bp' ? '图纸' : '食材'}券 ×${r.tk[1]}`, r.rn && '改名卡 ×1', r.cos && psTx({ cos: r.cos })].filter(Boolean).join('，');
function buyGf(S, k, now) { const G = Object.hasOwn(GFT, k) && GFT[k]; if (!G || !gfOk(S, k, now)) return null; const r = G[3](S); if (!vcUse(S, G[1], G[0], now)) return null; const P = pyS(S); P.cl['g_' + k] = gfKey(k, now); P.rn += r.rn || 0; psGive(S, { co: r.co, it: r.it, tk: r.tk, cos: r.cos, b: 1 }); return r; }
const refOk = (S, o, now) => o.k == 'v' && !o.ref && now - o.t < 14 * DAY && pyS(S).v >= o.u;
function payRef(S, i, now) { const o = pyS(S).od.find(x => x.i == i); if (!o || !refOk(S, o, now)) return null; o.ref = 1; pyS(S).v -= o.u; return o; }
const cdDue = (S, now) => { const c = S.py?.cd; return c && c.e > now ? Math.min(c.tot, Math.floor((now - c.s) / DAY) + 1) - c.n : 0; };
const matPk = (S, g, q, s, n = 5) => { g = Math.max(0, Math.min(5, g)); return Array.from({ length: n }, (_, i) => [matId(CK[(s + i * 2) % CK.length], (s * 5 + i) % 12, g), q]); }, pkTx = L => L.map(([k, n]) => `${tint(ITEMS[k])} ×${n}`).join('，');
// 可以领的福利：[编号, 名字, 说明, 领取]
function payDue(S, now) {
  const P = pyS(S), v = vipL(S), D = [], d = dayOf(now), w = wk(now), m = psM(now), c = cdDue(S, now), n = v > 4 ? 2 : 1;
  if (c > 0) D.push(['cd', (P.cd.q ? '季卡' : '月卡') + '每日领取', `${c} 天：霓虹币 ${c * 20}，能量饮 ×${c}`, () => { P.cd.n += c; P.c += c * 20; giveB(S, 'drink', c); }]);
  if (v && P.cl.d != d) D.push(['vd', 'VIP 每日能量饮', `能量饮 ×${n}`, () => { P.cl.d = d; giveB(S, 'drink', n); }]);
  if (v > 2 && P.cl.w != w) { const L = matPk(S, uTier(S) + (v > 6 ? 1 : 0), 3, w); D.push(['vw', 'VIP 每周材料包', pkTx(L), () => { P.cl.w = w; for (const x of L) giveB(S, ...x); }]); }
  if (v > 7 && P.cl.m != m) D.push(['vm', 'VIP 每月改名卡', '改名卡 ×1', () => { P.cl.m = m; P.rn++; }]);
  if (v > 8 && P.cl.b != w) D.push(['vb', 'VIP 每周图纸', '自选图纸券 ×1', () => { P.cl.b = w; P.tk.bp++; }]); return D;
}
// ---------- 管理员赠送：[编号, 账号编号的 sha256, 代金券]。每个存档只到账一次；花掉时和买来的券一样算累充 ----------
const GRT = [['g1', 'c829696595fb9a307d480fd3b1cafc5e8feca4bc6a0af0b1fa7974349396fca4', 1000]]; let grH = null;
async function grTick() {
  if (!S || Srv.st != 'on' || !Srv.acc || !$('modal').hidden) return; const id = Srv.acc.id;
  if (grH?.[0] != id) { grH = [id, '']; const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('jy1:' + id)); grH = [id, [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')]; }
  const P = pyS(S); P.gr ||= []; for (const [g, h, n] of GRT) if (h == grH[1] && !P.gr.includes(g)) { P.gr.push(g); P.v += n; payOd(S, { k: 'g', u: n, n: `赠送代金券 ×${n}` }, now()); addMail(S, '临渊市政厅', '收到代金券', `管理员送给你 ${n} 代金券，已经到账。在“充值中心”里可以用，花掉的算累充。`, null, now()); toast(`收到赠送的 ${n} 代金券`); save(1); render(); }
}
setInterval(() => grTick().catch(() => { }), 3000);
// ---------- 商店 ----------
const drkL = (S, now) => { const P = pyS(S), d = dayOf(now); return P.cl.k?.[0] == d ? 2 - P.cl.k[1] : 2; };
const PSH = { drink: ['能量饮', 30, () => '每天 2 罐，只能自己用', S => drkL(S, now()) > 0, S => { const d = dayOf(now()), n = drkL(S, now()); pyS(S).cl.k = [d, 3 - n]; giveB(S, 'drink', 1); }, 'drink'], rn: ['改名卡', 200, S => `换一个代号，你有 ${pyS(S).rn} 张`, () => 1, S => pyS(S).rn++, 'id'], sl: ['货架格子', 300, S => `寄售和店铺多摆一件，买过 ${pyS(S).sl}/3`, S => pyS(S).sl < 3, S => pyS(S).sl++, 'tag'], es: ['装备方案位', 200, S => `多存一套装备，买过 ${pyS(S).es}/3`, S => pyS(S).es < 3, S => pyS(S).es++, 'helmet'] };
const payUse = (S, n) => { const P = pyS(S); if (!(n > 0) || P.c < n) return false; P.c -= n; return true; }, cBtn = (d, n, off) => btn('买', d, { s: `${n} 币`, off: off || pyS(S).c < n });
// ---------- 装备方案 ----------
const eqN = S => 2 + (vipL(S) > 3 ? 1 : 0) + (S.py?.es || 0), eqL = S => (S.eqs ||= []);
function eqUse(S, i) { const E = eqL(S)[i]; if (!E) return null; const miss = []; let n = 0; for (const [sl, id] of Object.entries(E.eq)) { if (S.eq[sl] == id) continue; if (!GEARS[id] || !inv(S, id) || !equip(S, id)) miss.push(ITEMS[id]?.n || '旧装备'); else n++; } return { n, miss }; }
const eqBox = () => `<h2>装备方案<small>${eqL(S).filter(Boolean).length}/${eqN(S)}</small></h2><div class="ls">${Array.from({ length: eqN(S) }, (_, i) => { const E = eqL(S)[i]; return row(`方案 ${i + 1}`, E ? Object.values(E.eq).slice(0, 3).map(id => ITEMS[id]?.n || '旧装备').join('、') + (Object.keys(E.eq).length > 3 ? ` 等 ${Object.keys(E.eq).length} 件` : '') : '空着', `${E ? btn('换上', 'equse:' + i) : ''}${btn(E ? '覆盖' : '存下现在这套', 'eqsave:' + i, { c: 'o', off: !Object.keys(S.eq).length })}`, '#helmet'); }).join('')}</div>`;

// ---------- 页面 ----------
const VPK = ['名牌标志，每天 1 罐能量饮', '聊天颜色“灯牌粉”', '每周固定材料包', '多 1 个装备方案位', '会动的名片边框“流光”，每天 2 罐能量饮', '家园主题“霓虹雨夜”', '每周材料包升一档', '每月 1 张改名卡', '每周 1 张自选图纸券', '自定义称号，家园主题“塔顶”'], PTB = [['coin', '充值'], ['gift', '礼包'], ['card', '月卡'], ['vip', 'VIP'], ['shop', '商店'], ['look', '外观'], ['bill', '记录']];
const payNo = () => PAYON ? '' : '<div class="res cut"><p>充值暂未开放，现在谁都不能付款。这里可以先看内容和价格。</p></div>', vB = (d, u, off) => btn('购买', d, { c: 'c', s: `${u} 代金券`, off: off || pyS(S).v < u });
P2.pay = () => {
  const P = pyS(S), t = now(), v = vipL(S), k = PTB.some(x => x[0] == ST_.pt) ? ST_.pt : 'coin', D = payDue(S, t), nx = VPX[v]; let B = '';
  if (k == 'coin') B = `${payNo()}<h2>充值代金券</h2><p class="mu">1 代金券 = 1 美元。充值代金券不算累充，花掉的时候才算。</p><div class="tl vct">${VCT.map((u, i) => `<button data-do="paygo:${i}" ${PAYON ? '' : 'disabled class="no"'}>${ic('tag')}<b>${u} 代金券<small>${PAYON ? `${u} 美元` : `${u} 美元，未开放`}</small></b></button>`).join('')}</div><h2>用代金券买霓虹币</h2><div class="ls">${PAYT.map(([u, c, b], i) => row(`${fmt(c)} 霓虹币`, b ? `里面有 ${fmt(b)} 是赠送的` : '1 代金券换 100 币', vB('payco:' + i, u), '#hex')).join('')}</div>${P.first ? '' : `<h2>第一次花代金券</h2><p>买什么都送：称号“第一束霓虹”、名片边框“初亮”、10 罐能量饮。每人一次。</p>`}<h2>先说清楚</h2><p class="mu">代金券和霓虹币买不到战斗属性、信用点和点数，不能进赌桌、彩票，也不能转给别人或换成钱。开放以后只限 18 岁以上，每月有上限，没花掉的代金券 14 天内可以退。</p>`;
  if (k == 'gift') B = `${payNo()}<p class="mu">内容全部写明，没有随机。里面的材料和图纸是绑定的，能用，不能卖。</p><div class="est">${row(`能量药水 <span class="vt o">不限量</span>`, `精力回满，没有冷却，也没有其他效果。你有 ${inv(S, 'ep')} 瓶`, '', '#ep')}<div class="bt">${vB('payep:1', EPP).replace('购买', '买 1 瓶')}${vB('payep:10', 10 * EPP).replace('购买', '买 10 瓶')}${btn('喝 1 瓶', 'use:ep', { c: 'o', s: `精力 ${S.e | 0}/${maxE(S)}`, off: !inv(S, 'ep') || S.e >= maxE(S) })}</div></div><div class="ls">${Object.entries(GFT).map(([q, G]) => { const ok = gfOk(S, q, t); return row(`${G[0]} <span class="vt o">${GFL[G[2]]}</span>`, gfTx(G[3](S)), ok ? vB('paygf:' + q, G[1]) : '<b>已买</b>', '#crate'); }).join('')}</div>`;
  if (k == 'card') { const c = cdOn(S); B = `${payNo()}${c ? `<div class="bx"><span>${c.q ? '季卡' : '月卡'}</span><p style="margin:4px 0">还有 ${Math.ceil((c.e - t) / DAY)} 天，已经领了 ${c.n}/${c.tot} 天。</p></div>` : ''}<div class="ls">${Object.entries(CDT).map(([q, [n, u, d, now_]]) => row(`${n}，${d} 天`, `马上得 ${fmt(now_)} 霓虹币，每天再领 20 币和 1 罐能量饮，一共 ${fmt(now_ + d * 20)} 币${q == 'q' ? '。另送名片边框“四季灯”' : ''}`, vB('paycd:' + q, u), '#star')).join('')}</div><h2>有效期内</h2>${g2([['挂机次数', '+6'], ['家园种植', '+1 格'], ['名片徽章', '月卡或季卡']])}<p class="mu">漏领的天数，到期前都能补。再买一张是延长时间，加成不叠加。不会自动续费。</p>`; }
  if (k == 'vip') B = `<div class="bx">${lvr(v, 'VIP 等级', nx ? P.x : VPX[9], nx || VPX[9])}</div><p class="mu">每花 1 代金券得 100 点 VIP 经验：买霓虹币、月卡、季卡、通行证、礼包都算。只充值、不花不算。等级不会掉。${PAYON ? '' : '充值还没开放。'}</p><div class="ls">${VPX.map((x, i) => row(`VIP ${i + 1}${i < v ? ' <b style="color:var(--y)">已达到</b>' : ''}`, `${VPK[i]}<br>经验 +${i + 1}%，多拿材料的机会 +${i + 1}%，挂机 +${2 * i + 2} 次，货架 +${VSH[i + 1]} 格`, `<small class="mu" style="white-space:nowrap">累计 ${x / 100} 券</small>`)).join('')}</div>${v ? `<div class="bt">${btn(P.hide ? '显示我的 VIP 标志' : '隐藏我的 VIP 标志', 'payhide', { c: 'o' })}</div>` : ''}${v > 9 ? `<form id="ctf"><input type="text" id="ct" maxlength="6" value="${esc(P.ct || '')}" placeholder="自定义称号，6 个字" aria-label="自定义称号"><button class="b">保存</button></form>` : ''}`;
  if (k == 'shop') B = `${payNo()}<div class="ls">${Object.entries(PSH).map(([q, x]) => row(x[0], `${x[2](S)}。`, cBtn('paybuy:' + q, x[1], !x[3](S)), '#' + x[5])).join('')}${row('通行证付费线', `本月有效，50 级奖励。${PSV} 代金券`, btn('去看看', 'go:pass', { c: 'o' }), '#list')}</div>${['tl', 'fr', 'cc', 'ht'].map(q => `<h2>${CON[q]}</h2><div class="ls">${Object.entries(COS[q]).filter(([, x]) => x[1]).map(([id, x]) => row(cosNm(q, id), `${x[1]} 霓虹币`, cosHas(S, q, id) ? '<b>已有</b>' : cBtn(`paycos:${q}:${id}`, x[1]))).join('')}</div>`).join('')}`;
  if (k == 'look') B = `<p class="mu">点一下换上，再点一下取下。</p>${Object.keys(COS).map(q => `<h2>${CON[q]}</h2><div class="ls">${Object.entries(COS[q]).map(([id, x]) => row(cosNm(q, id), x[2] || `商店，${x[1]} 币`, cosHas(S, q, id) ? btn(cosOn(S, q) == id ? '取下' : '换上', `cosw:${q}:${id}`, { c: cosOn(S, q) == id ? 'o' : '' }) : '<small class="mu">还没有</small>')).join('')}</div>`).join('')}`;
  if (k == 'bill') { const m = payM(S, t); B = `${g2([['本月充值', `${m} 美元`], ['每月上限', `${P.cap} 美元`], ['累充', `${P.x / 100} 券`], ['代金券', P.v]])}<h2>每月上限</h2>${seg('paycap', CAPS.map(c => [c, c + '']), P.cap)}<p class="mu">单位是美元。超过上限就不能再充值。</p><h2>记录</h2><div class="ls">${P.od.slice(0, 60).map(o => row(o.k == 'v' ? `充值 ${o.n}` : o.k == 'g' ? '赠送的代金券' : o.n, `${new Date(o.t).toLocaleDateString('zh-CN')}，${o.k == 'v' ? `${o.u} 美元${o.ref ? '，已退款' : ''}` : o.k == 'g' ? `到账 ${o.u} 代金券` : `花 ${o.u} 代金券`}`, refOk(S, o, t) ? btn('退款', 'payref:' + o.i, { c: 'o' }) : '')).join('') || '<p class="mu">还没有记录。</p>'}</div>`; }
  const tk = P.tk; return `<div class="w"><button class="bk" data-do="go:act">${ic('back')}返回行动</button>${bn('充值中心', `${fmt(P.v)} 代金券`, `${fmt(P.c)} 霓虹币，VIP ${v}${nx ? `，再花 ${(nx - P.x) / 100} 券升级` : ''}`, 'home,2', '#ff6db8')}${resBox()}${D.length ? `<h2>可以领<small>${D.length} 份</small></h2><div class="ls">${D.map(d => row(d[1], d[2])).join('')}</div><div class="bt">${btn('全部领取', 'paytake', { c: 'c' })}</div>` : ''}${tkBox(tk)}${P.rn ? rnBox(P) : ''}<div style="height:8px"></div>${seg('ptab', PTB, k)}${B}</div>`;
};
const cosNm = (q, id) => { const x = COS[q][id]; return q == 'fr' ? `<i class="swt ${x[5] ? 'mv' : ''}" style="--f1:${x[3]};--f2:${x[4]}"></i>${x[0]}` : x[3] ? `<i class="swt" style="--f1:${x[3]};--f2:${x[3]}"></i>${x[0]}` : x[0]; };
const rnBox = P => `<h2>改名卡<small>${P.rn} 张</small></h2>${Srv.used && Srv.acc ? '<p class="mu">联机账号的代号存在服务器上，网页改不了。这项要等服务器更新，卡会一直留着。</p>' : '<form id="rnf"><input type="text" id="rnm" maxlength="12" autocomplete="off" placeholder="新代号，2 到 12 个字" aria-label="新代号"><button class="b">改名</button></form>'}`;
const tkBox = tk => (tk.bp ? `<h2>自选图纸券<small>${tk.bp} 张</small></h2><form id="tkf"><select id="tkb" aria-label="选图纸">${BPK.map(k => `<option value="${k}">${esc(bpn(k))}</option>`).join('')}</select><button class="b">兑换</button></form>` : '') + (tk.food ? `<h2>自选食材券<small>${tk.food} 张</small></h2><div class="bt">${[0, 1, 2, 3].map(c => btn(ITEMS[grK(grTi(S), c)].n, 'tkfood:' + c, { c: 'o', s: '×3' })).join('')}</div>` : '');
Object.assign(A2, {
  ptab(k) { ST_.pt = k; }, payhide() { const P = pyS(S); P.hide = P.hide ? 0 : 1; Net.push(S); }, paycap(c) { if (CAPS.includes(+c)) pyS(S).cap = +c; },
  paygo() { return toast(PAYON ? '付款还没有接好' : '充值暂未开放'); },   // 真正接收款时，这里打开付款页，到账由服务器通知
  payco(i) { if (!buyCo(S, +i, now())) return toast('代金券不够'); say(`买到 ${fmt(PAYT[i][1])} 霓虹币。`, 1); save(1); }, paycd(k) { if (!buyCd(S, k, now())) return toast('代金券不够'); say(`${CDT[k][0]}生效了，得到 ${CDT[k][3]} 霓虹币。`, 1); save(1); }, paygf(k) { const r = buyGf(S, k, now()); if (!r) return toast('代金券不够'); say(`打开${GFT[k][0]}：${gfTx(r)}。`, 1); save(1); },
  payep(n) { if (!buyEp(S, +n, now())) return toast('代金券不够'); say(`买到能量药水 ×${+n}。`, 1); save(1); },
  payref(i) { if (payRef(S, +i, now())) say('退款已经登记，对应的代金券已扣回。', 1); },
  paytake() { const D = payDue(S, now()); if (!D.length) return; for (const d of D) d[3](); say(`领取了：${D.map(d => d[2]).join('，')}。`, 1); },
  paybuy(k) { const x = Object.hasOwn(PSH, k) && PSH[k]; if (!x || !x[3](S) || !payUse(S, x[1])) return toast('霓虹币不够'); x[4](S); say(`买下${x[0]}，用掉 ${x[1]} 霓虹币。`, 1); },
  paycos(q, id) { const x = COS[q]?.[id]; if (!x?.[1] || cosHas(S, q, id) || !payUse(S, x[1])) return toast('霓虹币不够'); cosGet(S, q, id); pyS(S).on[q] = id; say(`买下“${x[0]}”，已经换上。`, 1); Net.push(S); },
  cosw(q, id) { if (!COS[q] || !cosHas(S, q, id)) return; const o = pyS(S).on; o[q] = o[q] == id ? '' : id; Net.push(S); },
  tkfood(c) { const P = pyS(S), k = grK(grTi(S), +c); if (!P.tk.food || !ITEMS[k]) return; P.tk.food--; giveB(S, k, 3); say(`换到${tint(ITEMS[k])} ×3。`, 1); },
  eqsave(i) { i = +i; if (!(i >= 0 && i < eqN(S))) return; eqL(S)[i] = { eq: { ...S.eq } }; say(`现在这套存进了方案 ${i + 1}。`, 1); }, equse(i) { const r = eqUse(S, +i); if (r) say(`${r.n ? `换上了 ${r.n} 件装备` : '没有需要换的'}。${r.miss.length ? `找不到：${r.miss.join('、')}。` : ''}`, !r.miss.length); }
});
document.addEventListener('submit', e => {
  const f = e.target.id; if (!S || !['tkf', 'rnf', 'ctf'].includes(f)) return; const P = pyS(S); res = null;
  if (f == 'tkf') { const k = $('tkb').value; if (P.tk.bp > 0 && BPK.includes(k)) { P.tk.bp--; giveB(S, 'bp_' + k, 1); say(`换到${bpn(k)}。`, 1); } }
  if (f == 'rnf') { const n = str($('rnm').value, 12).trim(); if (P.rn > 0 && n.length > 1 && !(Srv.used && Srv.acc)) { P.rn--; S.name = n; ST_.nk = 1; say(`以后大家叫你${esc(n)}。`, 1); Net.push(S); } else return toast('代号要 2 到 12 个字'); }
  if (f == 'ctf' && vipL(S) > 9) { P.ct = str($('ct').value, 6).trim(); say('称号已保存。', 1); Net.push(S); }
});
