// 借忆之城：霓虹币商店。每样东西都写明内容和限购，没有随机，不卖战斗属性、信用点和点数
const nbL = (S, k, n) => { const c = pyS(S).cl['s_' + k], d = dayOf(now()); return c?.[0] == d ? n - c[1] : n; }, nbU = (S, k, n) => { pyS(S).cl['s_' + k] = [dayOf(now()), n - nbL(S, k, n) + 1]; };
const nbMat = S => matPk(S, uTier(S), 4, dayOf(now()), 3);
Object.assign(PSH, {
  food: ['自选食材券', 20, S => `换 3 份自选食材，今天还能买 ${nbL(S, 'food', 5)} 张`, S => nbL(S, 'food', 5) > 0, S => { nbU(S, 'food', 5); pyS(S).tk.food++; }, 'pot'],
  bp: ['自选图纸券', 80, S => `换 1 张自选图纸，今天还能买 ${nbL(S, 'bp', 3)} 张`, S => nbL(S, 'bp', 3) > 0, S => { nbU(S, 'bp', 3); pyS(S).tk.bp++; }, 'book'],
  mat: ['今日材料包', 60, S => `${pkTx(nbMat(S))}，今天还能买 ${nbL(S, 'mat', 3)} 包`, S => nbL(S, 'mat', 3) > 0, S => { const L = nbMat(S); nbU(S, 'mat', 3); for (const x of L) giveB(S, ...x); }, 'crate'],
  swap: ['通行证换任务', 20, S => psS(S, now()).sw ? '今天的免费更换已经用掉，再换一个每日任务' : '免费更换还没用，先去通行证里用掉', S => !!psS(S, now()).sw && psS(S, now()).q.d.some(q => !q[2]), S => { psS(S, now()).sw = 0; }, 'list']
});
Object.assign(COS.tl, { t5: ['借来的名字', 180], t6: ['最后一班地铁', 180], t7: ['霓虹收藏家', 260], t8: ['电梯只到 47 层', 260] });
Object.assign(COS.fr, { f4: ['紫雨', 300, '', '#b48cff', '#2a1a4a'], f5: ['薄荷线', 300, '', '#8dffd0', '#123a30'], f6: ['故障灯', 600, '', '#ff5c9a', '#35e0ff', 1], f7: ['熔金', 600, '', '#ffd23f', '#ff5a1e', 1] });
Object.assign(COS.cc, { c5: ['琥珀', 120, '', '#ffc45c'], c6: ['冰白', 120, '', '#e6fbff'] });
Object.assign(COS.ht, { h3: ['雪站小屋', 480, '', '#a8d0ff', 'pole,1'], h4: ['藻田温室', 480, '', '#8dffa0', 'alga,2'] });
Object.assign(COS.ws, { w1: ['警戒黄', 400, '', '#dcd612'], w2: ['霓虹粉', 400, '', '#ff5c9a'], w3: ['冷焊蓝', 400, '', '#4db8ff'] });
const NBT = [['use', '实用'], ['tl', '称号'], ['fr', '边框'], ['cc', '聊天颜色'], ['ht', '家园主题'], ['ws', '武器涂装']], NBD = { tl: '挂在名片和玩家列表里。', fr: '围在名片徽记外面，标“会动”的有流光效果。', cc: '你在频道里说的话会变成这个颜色，别人也能看到。', ht: '换掉家园页面的横幅和主色。', ws: '给已装备的武器卡片换颜色，只改样子。' };
P2.neon = () => {
  const P = pyS(S), k = NBT.some(x => x[0] == ST_.nb) ? ST_.nb : 'use'; let B = '';
  if (k == 'use') B = `<div class="ls">${Object.entries(PSH).map(([q, x]) => row(x[0], `${x[2](S)}。`, cBtn('paybuy:' + q, x[1], !x[3](S)), '#' + x[5])).join('')}${row('通行证等级', '直接升 1 级，每月最多 10 级，60 币', btn('去通行证', 'go:pass', { c: 'o' }), '#star')}</div><p class="mu">材料、图纸、食材和能量饮都是绑定的，能用，不能卖。</p>`;
  else { const L = Object.entries(COS[k]).filter(([, x]) => x[1]); B = `<p class="mu">${NBD[k]}</p>${k == 'fr' ? `<div class="nfr">${L.map(([id, x]) => `<div>${vxEm(S.name, [0, '', '', id, '', ''])}<b>${x[0]}${x[5] ? '<small>会动</small>' : ''}</b>${nbB(k, id, x)}</div>`).join('')}</div>` : `<div class="ls">${L.map(([id, x]) => row(k == 'cc' ? `<span style="color:${x[3]}">${x[0]}</span>` : cosNm(k, id), k == 'cc' ? `<span style="color:${x[3]}">${esc(S.name)}：今晚的雨真大。</span>` : k == 'tl' ? `<span class="vt o">${x[0]}</span>` : cosHas(S, k, id) ? '已经拥有' : `${x[1]} 霓虹币`, nbB(k, id, x))).join('')}</div>`}`; }
  return `<div class="w"><button class="bk" data-do="go:act">${ic('back')}返回行动</button>${bn('霓虹币商店', `${fmt(P.c)} 霓虹币`, '每样都写明内容，没有随机', 'glass,2', '#ff6db8')}<div class="bt">${btn('获得霓虹币', 'nbget', { c: 'o', s: '用代金券买' })}${btn('我的外观', 'nblook', { c: 'o', s: '换上或取下' })}</div>${resBox()}<div style="height:6px"></div>${seg('nbt', NBT, k)}${B}${k == 'use' ? tkBox(P.tk) + (P.rn ? rnBox(P) : '') : ''}</div>`;
};
const nbB = (k, id, x) => cosHas(S, k, id) ? btn(cosOn(S, k) == id ? '取下' : '换上', `cosw:${k}:${id}`, { c: cosOn(S, k) == id ? 'o' : '' }) : cBtn(`paycos:${k}:${id}`, x[1]);
Object.assign(A2, { nbt(k) { ST_.nb = k; }, nbget() { ST_.pt = 'coin'; A.go('pay'); }, nblook() { ST_.pt = 'look'; A.go('pay'); } });
