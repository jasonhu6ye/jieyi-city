// 借忆之城：联机。没有连接时游戏照常单机运行
const EPOCH = 1800, RAID_HP = 6000;
const RAIDS = [['warden', '百足守井者'], ['sky', '天听残响'], ['hound', '夜巡铁獒王']];
const epoch = () => Math.floor(Date.now() / 1000 / EPOCH);
const num = (v, max = 1e30) => { v = Number(v); return Number.isFinite(v) ? Math.min(max, Math.max(0, v)) : 0; };
const str = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').slice(0, n);
const clean = d => d && typeof d == 'object' ? { n: str(d.n, 12) || '无名氏', j: JOBS[d.j] ? d.j : 'blade', c: num(d.c, 5) | 0, l: num(d.l, 9999) | 0, p: num(d.p), dps: num(d.dps), hp: num(d.hp) || 1, z: ZONES[d.z] ? d.z : 'street', top: num(d.top, 9999) | 0, duel: num(d.duel, 1e6) | 0, rb: num(d.rb, 9999) | 0, b: Array.isArray(d.b) ? [num(d.b[0]), num(d.b[1], 6000)] : [0, 0] } : null;
const Net = {
  room: null, db: null, id: null, on: false, write: false, peers: [], board: [], chat: [], msgs: [], seen: new Set, dmg: {}, cb: () => { }, start: Date.now(),
  card(S) { const s = stats(S); return { n: S.name, j: S.job, c: S.col, l: S.lvl, p: s.power, dps: Math.round(s.dps), hp: Math.round(s.hp), z: S.zone, top: S.topD, duel: S.duel, rb: S.rb, b: [S.boss.e, S.boss.p] }; },
  note(key, b) { if (b[0] != epoch()) return; if (this.dmgE != b[0]) { this.dmgE = b[0]; this.dmg = {}; } this.dmg[key] = Math.max(this.dmg[key] || 0, b[1]); },
  raid(S) { if (this.dmgE != epoch()) { this.dmgE = epoch(); this.dmg = {}; } let t = S.boss.e == epoch() ? S.boss.p : 0; for (const k in this.dmg) if (k != this.id) t += this.dmg[k]; return Math.min(RAID_HP, t); },
  push(S) { if (!this.room) return; this.room.presence({ g: this.card(S), m: this.msgs }).catch(() => { }); },
  say(S, t) { t = str(t, 60).trim(); if (!t) return; const m = { i: Date.now(), t }; this.msgs = [...this.msgs, m].slice(-3); this.add({ who: S.name, t, me: 1, at: m.i }); this.push(S); },
  add(m) { this.chat.push(m); if (this.chat.length > 60) this.chat.shift(); this.cb('chat'); },
  async init(getS, onCloud) {
    const C = window.claude; if (!C?.use) return this.cb('off');
    C.use('room').then(room => {
      if (!room) return this.cb('off'); this.room = room; const end = () => { this.on = false; this.room = null; this.peers = []; this.cb('peers'); };
      room.onConnection(v => { this.on = v; this.cb('peers'); if (v && getS()) this.push(getS()); }, end);
      room.onPeers(({ peers }) => {
        const by = {}; for (const p of peers) {
          if (p.isMe || p.kind != 'viewer') continue; const g = clean(p.presence.g); if (!g) continue; const key = p.by || p.peer; by[key] = { ...g, key }; this.note(key, g.b);
          if (Array.isArray(p.presence.m)) for (const m of p.presence.m.slice(-3)) { const id = p.peer + num(m?.i), t = str(m?.t, 60); if (!t || this.seen.has(id)) continue; this.seen.add(id); if (num(m.i) > this.start - 6e5) this.add({ who: g.n, t, at: num(m.i) }); }
        } this.peers = Object.values(by); this.cb('peers');
      }, end);
    }).catch(() => this.cb('off'));
    try {
      const [db, user] = await Promise.all([C.use('db'), C.use('user')]); if (!db || !user) return; this.id = await user.id(); this.db = db; if (!this.id) return;
      this.write = (await user.can('data.write')) !== false;
      db.collection('players').limit(200).onSnapshot(s => { this.board = s.docs.map(d => { const g = clean(d.data()); return g && { ...g, key: d.id }; }).filter(Boolean); this.board.forEach(g => this.note(g.key, g.b)); this.cb('board'); }, () => { });
      const s = await db.doc(`data/users/${this.id}/save`).get(); if (s.exists) { const d = JSON.parse(s.data().s); if (d?.v == 2) onCloud(d); } this.ready = true;
    } catch (e) { }
  },
  busy: false, ready: false,
  async save(S) {
    if (!this.db || !this.id || !this.write || !this.ready || this.busy) return; this.busy = true;
    try { await this.db.doc(`players/${this.id}`).set(this.card(S)); await this.db.doc(`data/users/${this.id}/save`).set({ s: JSON.stringify(S) }); this.saved = Date.now(); } catch (e) { if (e?.code == 'not_permitted' || e?.code == 'permission_denied') this.write = false; } this.busy = false;
  }
};
