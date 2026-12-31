// 借忆之城：联机。每个玩家只写自己的名片；袭击、劫狱、购买、赠送都记在动作方的名片里，由对方读取后结算
const EPOCH = 1800, RAID_HP = 4000;
const RAIDS = ['天穹押运列车', '蜃楼地下金库', '深井备份库'];
const epoch = () => Math.floor(Date.now() / 1000 / EPOCH);
const num = (v, max = 1e15) => { v = Number(v); return Number.isFinite(v) ? Math.min(max, Math.max(0, v)) : 0; };
const str = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').slice(0, n);
const arr = (a, n) => Array.isArray(a) ? a.slice(0, n).filter(x => x && typeof x == 'object') : [];
const okId = k => Object.hasOwn(ITEMS, k) || /^g[\d_]+@\d{1,3}$/.test(k) && !!ITEMS[k];
const clean = d => d && typeof d == 'object' ? {
  n: str(d.n, 12) || '无名氏', vx: vxCl(d.vx), j: ORIGIN[d.j] ? d.j : 'blade', c: num(d.c, 5) | 0, l: Math.max(1, num(d.l, 999) | 0), st: [0, 1, 2, 3].map(i => Math.max(1, num(d.st?.[i], 1e9))), wp: GEARS[d.wp]?.wp ? d.wp : null, ar: Math.max(1, num(d.ar, 6)),
  pl: Math.max(1, num(d.pl, 9999) | 0), c$: num(d.c$), w: num(d.w), h: num(d.h), jl: num(d.jl), tr: d.tr ? 1 : 0, f: str(d.f, 10).trim(), r: num(d.r, 1e9), sp: str(d.sp, 80), fr: (Array.isArray(d.fr) ? d.fr : []).slice(0, 30).map(x => str(x, 80)), b: arr2(d.b), tw: [num(d.tw?.[0]) | 0, (Array.isArray(d.tw?.[1]) ? d.tw[1] : []).slice(0, 10).filter(Array.isArray).map(q => [num(q[0], 47) | 0, num(q[1], 5000)])], bo: arr(d.bo, 5).map(x => ({ i: num(x.i), to: str(x.to, 80), nm: str(x.nm, 12), v: num(x.v, 1e9) })), t: num(d.t), wb: [num(d.wb?.[0]), num(d.wb?.[1], 4000)], wk: [0, 1, 2, 3].map(i => num(d.wk?.[i], 1e5)), fw: [0, 1, 2, 3].map(i => num(d.fw?.[i], 1e5)), ft: str(d.ft, 10).trim(), fv: num(d.fv, 1e9), au: arr(d.au, 12).filter(x => typeof x.it == 'string' && okId(x.it)).map(x => ({ i: num(x.i), it: x.it, n: Math.max(1, num(x.n, 99) | 0), p: Math.max(1, num(x.p, 1e12)), t: num(x.t) })), bd: (Array.isArray(d.bd) ? d.bd : []).slice(0, 40).filter(Array.isArray).map(b => [str(b[0], 80), num(b[1]), num(b[2], 1e12)]),
  a: arr(d.a, 12).map(x => ({ i: num(x.i), k: str(x.k, 6), to: str(x.to, 80), v: num(x.v, x.k == 'buy' || x.k == 'claim' ? 1e15 : 1e7), it: (typeof x.it == 'string' && okId(x.it)) ? x.it : null, n: num(x.n, 99) | 0, w: str(x.w, 5), ...(x.k == 'mail' ? { tx: str(x.tx, 80) } : {}) })), sh: d.sh && typeof d.sh == 'object' && CITY[d.sh.k] ? { n: str(d.sh.n, 12).trim() || '无名小店', k: d.sh.k, z: num(d.sh.z, 3) | 0, th: Object.hasOwn(SHOPT, d.sh.th) ? d.sh.th : 'mix', s: num(d.sh.s, 1e6) | 0 } : null, li: arr(d.li, 30).filter(x => (typeof x.it == 'string' && okId(x.it))).map(x => ({ i: num(x.i), it: x.it, n: Math.max(1, num(x.n, 99) | 0), p: Math.max(1, num(x.p, 1e12)) }))
} : null;
const arr2 = b => Array.isArray(b) ? [num(b[0]), num(b[1], RAID_HP)] : [0, 0];
const Net = {
  room: null, db: null, id: null, on: false, write: false, ready: false, busy: false, peers: [], board: [], chat: [], msgs: [], seen: new Set, dmg: {}, cb: () => { }, live: false, async claim() { return true; }, start: Date.now(),
  card(S) { const o = { n: S.name, vx: vxOf(S), j: S.job, c: S.col, l: S.lvl, st: eff(S), wp: S.eq.wp || null, ar: +arOf(S).toFixed(2), pl: S.pl, c$: Math.round(S.cash), w: Math.round(S.cash + S.bank + HOUSES[S.house][2]), h: S.hosp, jl: S.jail, tr: S.trip ? 1 : 0, f: S.fac, r: Math.round(S.resp), sp: S.sp, fr: S.pal.slice(0, 30), tw: [S.tw.e, Object.entries(S.tw.z).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => [+k, v])], bo: S.bo, wb: [S.wbs.s, S.wbs.d], wk: [S.wkp.w, Math.round(S.wkp.p), S.wkp.lw || 0, Math.round(S.wkp.lp || 0)], fw: [S.fw.w, S.fw.p, S.fw.lw || 0, S.fw.lp || 0], ft: S.ft, fv: S.fv, au: S.au.map(({ i, it, n, p, t }) => ({ i, it, n, p, t })), bd: S.bid.filter(b => b.v).map(b => [b.to, b.i, b.v]), b: [S.raid.e, S.raid.p], a: S.acts, li: S.list, ...(S.shop ? { sh: { n: S.shop.n, k: S.shop.k, z: S.shop.z, th: S.shop.th, s: S.shop.sold } } : {}), t: Date.now() }; return o; },
  all() { const m = {}; for (const p of [...this.board, ...this.peers]) if (p.key != this.id) m[p.key] = p; return Object.values(m); },
  find(k) { return this.all().find(p => p.key == k); }, online(k) { return this.peers.some(p => p.key == k); },
  note(key, b) { if (b[0] != epoch()) return; if (this.dmgE != b[0]) { this.dmgE = b[0]; this.dmg = {}; } this.dmg[key] = Math.max(this.dmg[key] || 0, b[1]); },
  raid(S) { if (this.dmgE != epoch()) { this.dmgE = epoch(); this.dmg = {}; } let t = S.raid.e == epoch() ? S.raid.p : 0; for (const k in this.dmg) if (k != this.id) t += this.dmg[k]; return Math.min(RAID_HP, t); },
  act(S, o) { S.acts = [{ i: Date.now(), ...o }, ...S.acts].slice(0, 12); this.push(S); this.save(S); },
  // 结算别人对我做的事
  inbox(S, now) {
    if (!this.id) return []; const out = []; for (const p of this.all()) for (const x of p.a) {
      const id = p.key.slice(0, 40) + x.i; if (x.to != this.id || S.seen.includes(id) || x.i < S.born || x.i < now - 3 * 24 * HR) continue; S.seen.push(id); if (S.seen.length > 150) S.seen.shift(); let m = '';
      if (x.k == 'hit') { if (S.lvl < 3 || S.hosp > now || S.trip) continue; const c = x.w == 'mug' ? Math.round(Math.min(x.v, S.cash * .05)) : 0; S.cash -= c; hosp(S, now, x.w == 'hosp' ? 25 : 10, `被${p.n}袭击`); m = `${p.n} 袭击了你${c ? `，抢走 ${fmt(c)} 信用点` : ''}，你被送进医院。`; }
      if (x.k == 'bust' && S.jail > now) { S.jail = 0; m = `${p.n} 把你从拘留所捞了出来。`; }
      if (x.k == 'buy') { const q = S.list.findIndex(l => l.i == x.v); if (q >= 0) { const l = S.list.splice(q, 1)[0]; S.cash += l.p; if (S.shop) { S.shop.sold++; S.shop.rev += l.p; } m = `${p.n} 买走了你寄售的${ITEMS[l.it].n}×${l.n}，收入 ${fmt(l.p)}。`; } }
      if (x.k == 'gift' && x.it) { const n = Math.min(10, x.n); give(S, x.it, n); m = `${p.n} 送给你${ITEMS[x.it].n}×${n}。`; }
      if (x.k == 'heal' && S.hosp > now) { S.hosp = now; S.life = Math.max(S.life, maxL(S) / 2); m = `${p.n} 救治了你，你可以出院了。`; }
      if (x.k == 'pay' && x.v >= 100) { const v = Math.floor(x.v); S.bank += v; bankLog(S, `${p.n}转来`, v, now); m = `${p.n} 给你转账 ${fmt(v)}，已进银行。`; }
      if (x.k == 'mail' && x.tx) { addMail(S, p.n, '玩家来信', x.tx, null, now, p.key); m = `${p.n} 给你写了一封信。`; }
      if (x.k == 'claim') { const q = S.bo.findIndex(b => b.i == x.v); if (q >= 0) { const b = S.bo.splice(q, 1)[0]; m = `${p.n} 完成了你的悬赏，打倒了${b.nm}。`; } }
      if (m) { log(S, m, now); out.push(m); }
    } return out;
  },
  push(S) { if (this.room && S) this.room.presence({ g: this.card(S), m: this.msgs }).catch(() => { }); },
  say(S, t) { t = str(t, 80).trim(); if (!t) return; const m = { i: Date.now(), t }; this.msgs = [...this.msgs, m].slice(-3); this.add({ who: S.name, t, me: 1, at: m.i }); this.push(S); },
  add(m) { this.chat.push(m); if (this.chat.length > 80) this.chat.shift(); this.cb('chat'); },
  async init(getS, onCloud) {
    const C = window.claude?.use ? window.claude : this.src; if (!C) return;
    C.use('room').then(room => {
      if (!room) return; this.room = room; const end = () => { this.on = false; this.room = null; this.peers = []; this.cb('peers'); };
      room.onConnection(v => { this.on = v; if (v) this.push(getS()); this.cb('peers'); }, end);
      room.onPeers(({ peers }) => {
        const by = {}; for (const p of peers) {
          if (p.isMe || p.kind != 'viewer') continue; const g = clean(p.presence.g); if (!g) continue; const key = p.by || p.peer; by[key] = { ...g, key }; this.note(key, g.b);
          for (const m of arr(p.presence.m, 3)) { const id = p.peer + num(m.i), t = str(m.t, 80); if (!t || this.seen.has(id)) continue; this.seen.add(id); if (num(m.i) > this.start - 6e5) this.add({ who: g.n, t, at: num(m.i) }); }
        } this.peers = Object.values(by); this.cb('peers');
      }, end);
    }).catch(() => { });
    try {
      const [db, user] = await Promise.all([C.use('db'), C.use('user')]); if (user) this.id = await user.id(); if (!db || !this.id) return; this.db = db; this.write = (await user.can('data.write')) !== false;
      db.collection('players').limit(300).onSnapshot(s => { this.board = s.docs.map(d => { const g = clean(d.data()); return g && { ...g, key: d.id }; }).filter(Boolean); this.board.forEach(g => this.note(g.key, g.b)); this.live = true; this.cb('peers'); }, () => { });
      const s = await db.doc(`data/users/${this.id}/save`).get(); if (s.exists) { const d = migrate(JSON.parse(s.data().s)); if (d) onCloud(d); } this.ready = true;
    } catch (e) { }
  },
  async save(S) {
    if (!this.db || !this.write || !this.ready || !S) return; if (this.busy) { this.again = 1; return; } this.busy = true;
    try { await this.db.doc(`players/${this.id}`).set(this.card(S)); await this.db.doc(`data/users/${this.id}/save`).set({ s: JSON.stringify(S) }); this.saved = 1; } catch (e) { if (e?.code == 'not_permitted' || e?.code == 'permission_denied') this.write = false; } this.busy = false; if (this.again) { this.again = 0; this.save(S); }
  }
};
turfOf = (z, w) => { const F = {}; for (const p of Net.all()) if (p.f && p.tw[0] == w) for (const [k, v] of p.tw[1]) if (k == z) F[p.f] = (F[p.f] || 0) + v; return F; };
