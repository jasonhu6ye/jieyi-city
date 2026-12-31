// 借忆之城：好友。每个玩家在自己的名片里写上加了谁，两边都加了对方才算好友
const PALMAX = 30, GRMAX = 5;
const palReq = () => Net.id ? Net.all().filter(p => p.fr.includes(Net.id) && !S.pal.includes(p.key) && !S.pno.includes(p.key)) : [];
const palOk = p => !!p && !!Net.id && S.pal.includes(p.key) && p.fr.includes(Net.id), grT = () => { const d = dayOf(now()); if (S.pgr[0] != d) S.pgr = [d, []]; return S.pgr[1]; };
const agoT = t => t > 0 ? `${dur(Math.max(6e4, now() - t))}前在线` : '不在线', palSt = p => { const t = now(); return `${p.l} 级${p.f ? `，${esc(p.f)}` : ''}，${Net.online(p.key) ? '<b style="display:inline;color:var(--y)">在线</b>' : agoT(p.t)}${p.h > t ? '，住院' : p.jl > t ? '，拘留' : p.tr ? '，出行' : ''}`; };
function palSet(k, on) {
  if (!k || k == Net.id) return; const p = Net.find(k), n = p ? p.n : S.pn[k] || '对方'; if (on) { if (S.pal.includes(k)) return; if (S.pal.length >= PALMAX) return toast(`好友最多 ${PALMAX} 位`); S.pal.push(k); S.pn[k] = n; S.pno = S.pno.filter(x => x != k); if (palOk(p)) { if (!S.pok.includes(k)) S.pok.push(k); toast(`你和${n}成为好友了`); } else toast(`已向${n}发出申请`); }
  else { S.pal = S.pal.filter(x => x != k); S.pok = S.pok.filter(x => x != k); delete S.pn[k]; S.pno = [...S.pno.filter(x => x != k), k].slice(-100); toast(`已移除${n}`); } Net.push(S); Net.save(S);
}
// 新申请、对方同意、好友上线时提醒一次
function palTick() {
  if (!Net.id || !Net.live) return []; const out = [], t = now();
  for (const p of palReq()) if (!S.psn.includes(p.key)) { S.psn = [...S.psn, p.key].slice(-100); out.push(`${p.n} 想加你为好友`); }
  for (const k of S.pal) { const p = Net.find(k); if (!p) continue; S.pn[k] = p.n; if (palOk(p) && !S.pok.includes(k)) { S.pok.push(k); out.push(`${p.n} 同意了，你们是好友了`); } }
  if (!Net.on) return out; const on = S.pal.filter(k => Net.online(k)); ST_.pat ||= {}; for (const k of on) { if (ST_.pon && !ST_.pon.includes(k) && palOk(Net.find(k)) && t > (ST_.pat[k] || 0)) { ST_.pat[k] = t + 10 * MIN; out.push(`好友 ${S.pn[k]} 上线了`); } } ST_.pon = on; return out;
}
P2.pals = () => {
  const q = palReq(), T = ST_.pt || 'l', L = S.pal.map(k => [k, Net.find(k)]), rk = ([k, p]) => !p ? 3 : Net.online(k) ? 0 : palOk(p) ? 1 : 2, on = L.filter(([k]) => Net.online(k)).length, g = grT(), s = (ST_.pq || '').trim().toLowerCase();
  const wait = !Net.id || !Net.live ? (Srv.used && !Srv.acc ? accBn() : `<p class="mu">${Srv.used ? '正在连接服务器，稍等一下。' : '还没有连上其他玩家。'}</p>`) : '', add = p => row(esc(p.n), palSt(p), btn('查看', 'who:' + p.key, { c: 'o' }) + btn('加好友', 'paladd:' + p.key), '#folks');
  const V = {
    l: () => L.length ? `<p class="mu">在线 ${on} 位，共 ${L.length}/${PALMAX} 位。每天可以问候 ${GRMAX} 位好友，对方收到一份${ITEMS.candy.n}，你心情 +5。</p><div class="ls">${L.sort((a, b) => rk(a) - rk(b) || (b[1]?.t || 0) - (a[1]?.t || 0)).map(([k, p]) => p ? row(esc(p.n), palOk(p) ? palSt(p) : `${p.l} 级，等对方同意`, (palOk(p) ? btn(g.includes(k) ? '已问候' : '问候', 'palhi:' + k, { off: g.includes(k) || g.length >= GRMAX }) : '') + btn('查看', 'who:' + k, { c: 'o' }), palOk(p) ? '#folks' : '#lock') : row(esc(S.pn[k] || '未知玩家'), '暂时找不到，可能很久没上线了', btn('移除', 'paldel:' + k, { c: 'o' }), '#lock')).join('')}</div>` : `<p>还没有好友。去“添加”里按代号找人，或者从在线玩家里挑。</p><div class="bt">${btn('去添加', 'palt:a')}</div>`,
    q: () => q.length ? `<div class="ls">${q.map(p => row(esc(p.n), palSt(p), btn('同意', 'paladd:' + p.key) + btn('忽略', 'palno:' + p.key, { c: 'o' }), '#mail')).join('')}</div>` : '<p class="mu">现在没有新的申请。</p>',
    a: () => { const A_ = Net.all().filter(p => !S.pal.includes(p.key) && (!s || p.n.toLowerCase().includes(s))).sort((a, b) => Net.online(b.key) - Net.online(a.key) || b.t - a.t).slice(0, 20); return `<form id="palf"><input type="text" id="pq" maxlength="12" value="${esc(ST_.pq || '')}" placeholder="输入对方的代号" aria-label="对方的代号" autocomplete="off"><button class="b">查找</button></form><h2>${s ? '查找结果' : '最近在线的玩家'}</h2><div class="ls">${A_.map(add).join('')}</div>${A_.length ? '' : `<p class="mu">${s ? '没有找到。确认代号没写错，对方也要先注册并进过游戏。' : '还没有其他玩家。把游戏网址发给朋友，对方注册后就会出现在这里。'}</p>`}`; }
  };
  return `<div class="w">${resBox()}${seg('palt', [['l', `好友 ${S.pal.length}`], ['q', `申请${q.length ? ` ${q.length}` : ''}`], ['a', '添加']], T)}${wait}${wait && T != 'l' ? '' : V[T]()}</div>`;
};
const palK = f => (...k) => f(k.join(':'));
Object.assign(A2, { palt(k) { ST_.pt = k; }, paladd: palK(k => palSet(k, 1)), paldel: palK(k => palSet(k, 0)), palno: palK(k => { S.pno = [...S.pno, k].slice(-100); }), palhi: palK(k => { const p = Net.find(k), g = grT(); if (!palOk(p) || g.includes(k) || g.length >= GRMAX) return; g.push(k); S.h = Math.max(S.h, Math.min(maxH(S), S.h + 5)); Net.act(S, { k: 'gift', to: k, it: 'candy', n: 1 }); say(`你问候了${esc(p.n)}，顺手塞去一份${ITEMS.candy.n}。心情 <b>+5</b>。`, 1); }) });
