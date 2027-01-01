const {chromium}=require('/opt/node22/lib/node_modules/playwright');(async()=>{const b=await chromium.launch(),errs=[];const p=await b.newPage({viewport:{width:390,height:664}});p.setDefaultTimeout(4000);p.on('pageerror',e=>errs.push(e.stack));
await p.goto('file://'+__dirname+'/../index.html');await p.click('[data-go]');await p.waitForTimeout(150);const skip=async()=>{for(let i=0;i<90&&await p.isVisible('#dlg');i++){await p.click('#dlg',{position:{x:200,y:60}});await p.waitForTimeout(10)}};await skip();
const ev=(f,a)=>p.evaluate(f,a),ok=(n,v)=>console.log(v?'ok':'FAIL',n,v===true||v===false?'':JSON.stringify(v));let n=0;
const chk=async k=>{const o=await ev(()=>[...document.querySelectorAll('#pane *')].filter(e=>!e.closest('.ct,.seg,.bn')&&e.getBoundingClientRect().right>innerWidth+1).length),t=await p.innerText('#pane');if(o)console.log('FAIL overflow',k,o);if(/undefined|NaN|\[object|null/.test(t))console.log('FAIL text',k,t.match(/.{0,30}(undefined|NaN|\[object|null).{0,10}/)[0]);await p.screenshot({path:`/tmp/p${++n}-${k}.png`})};
const go=async(q,t)=>{await ev(([q,t])=>{if(t)ST_.pt=t;A.go(q);render()},[q,t]);await p.waitForTimeout(80)};
// 旧存档：赛季有没领的奖励
await ev(()=>{S.lvl=12;S.evt=9e15;S.gd=99;S.sea={i:seaI(Date.now()),p:1450,got:[1]};delete S.ps;delete S.py;S.pin=['season','bank'];const c=S.cash;save()});await p.reload();await p.waitForTimeout(400);await skip();
await ev(()=>psS(S,Date.now()));ok('赛季并入',await ev(()=>S.sea.got.length==7&&S.mail.some(m=>m.t=='赛季并入通行证')&&pins(S).includes('pass')));
await go('city');await chk('city');for(const t of ['coin','gift','card','vip','shop','look','bill']){await go('pay',t);await chk('off-'+t);ok('没有可点的购买 '+t,await p.locator('#pane [data-do^="pay"]:not([disabled]):not([data-do^="paycap"])').count()==0)}
ok('充值锁住',await ev(()=>{const r=payIn(S,0,Date.now());A.paygo('0');A.payco('0');A.paycd('m');A.paygf('new');A.pspaid();return !!r.err&&!pyS(S).v&&!pyS(S).c&&!vipL(S)&&!S.py.od.length&&!S.ps.paid}));
await go('pass');await chk('pass-q');ok('任务数',await ev(()=>[S.ps.q.d.length,S.ps.q.w.length,S.ps.q.m.length].join()=='5,6,8'));
ok('任务进度',await ev(()=>{const s=S.ps,p0=s.p;for(const g in PQ)for(const [i] of [...s.q[g]]){const T=PQ[g][i];if(T[0]!='lvl')cnt(S,T[0],T[1])}S.lvl+=2;psS(S,Date.now());return s.p-p0==5*20+6*100+8*150&&Object.values(s.q).flat().every(q=>q[2])}));
await ev(()=>{S.ps.key.d=0;psS(S,Date.now());render()});await p.click('[data-do="psswap:0"]');ok('每天换一次',await ev(()=>S.ps.sw==1&&new Set(S.ps.q.d.map(q=>q[0])).size==5)&&!await p.$('[data-do^="psswap"]'));
await p.click('[data-do="pstake"]');ok('免费线领取',await ev(()=>S.ps.got==19&&S.ps.pg==0&&!pyS(S).c));await p.click('[data-do="psv:rw"]');await chk('pass-rw');
// 打开开关，走完整流程（只在测试里）
ok('代金券不算累充',await ev(()=>{PAYON=true;S.py.cap=200;const r=payIn(S,5,Date.now());return !!r.ok&&S.py.v==100&&S.py.x==0&&!S.py.first}));
ok('每月上限',await ev(()=>{S.py.cap=100;const a=!!payIn(S,0,Date.now()).err;S.py.cap=500;return a}));
ok('退代金券',await ev(()=>{const r=payIn(S,2,Date.now());payRef(S,r.o.i,Date.now());return S.py.v==100&&!payRef(S,r.o.i,Date.now())}));
await go('pay','coin');await chk('on-coin');await p.click('[data-do="payco:1"]');ok('买币算累充',await ev(()=>S.py.v==95&&S.py.c==520&&S.py.x==500&&vipL(S)==2&&S.py.own.tl_first==1&&S.py.bd.drink==10));
await go('pay','card');await p.click('[data-do="paycd:m"]');ok('月卡',await ev(()=>S.py.v==90&&S.py.c==820&&potX(S)==1&&idlX(S)==3*2+6));await chk('on-card');
await go('pay','coin');await p.click('[data-do="paytake"]');ok('每日领取',await ev(()=>S.py.c==840&&!payDue(S,Date.now()).length));ok('漏领补领',await ev(()=>cdDue(S,Date.now()+3*DAY)==3&&cdDue(S,Date.now()+31*DAY)==0));
ok('季卡延长',await ev(()=>{buyCd(S,'q',Date.now());return S.py.cd.tot==120&&S.py.cd.q==1&&S.py.x==2300}));
await go('pay','gift');await p.click('[data-do="paygf:new"]');await p.click('[data-do="paygf:look"]');ok('礼包限购',await ev(()=>!buyGf(S,'new',Date.now())&&S.py.x==3400&&cosHas(S,'fr','f2')));await chk('on-gift');
await go('pass');await p.click('[data-do="pspaid"]');ok('付费线',await ev(()=>S.ps.paid==1&&S.py.x==4400));await p.click('[data-do="pstake"]');ok('补发',await ev(()=>S.ps.pg==19&&S.py.tk.food>0));await chk('pass-paid');
await ev(()=>{S.ps.p=5450;psTake(S)});ok('满级',await ev(()=>S.ps.got==50&&S.ps.pg==50&&S.ps.ex==2&&cosHas(S,'ws','pp0')&&psCan(S.ps)==0));
await go('pay','shop');await chk('on-shop');await ev(()=>{S.py.c=5000;render()});for(const k of ['drink','drink','rn','sl','es'])await p.click(`[data-do="paybuy:${k}"]`);ok('每天两罐',await p.isDisabled('[data-do="paybuy:drink"]'));await p.click('[data-do="paycos:ht:h2"]');await p.selectOption('#tkb',{index:30});await p.click('#tkf button');ok('图纸券',await ev(()=>Object.keys(S.py.bd).some(k=>k.startsWith('bp_'))));
await p.fill('#rnm','新名字');await p.click('#rnf button');ok('改名',await ev(()=>S.name=='新名字'));
ok('绑定不能卖',await ev(()=>{const k=Object.keys(S.py.bd).find(k=>k[0]=='m'&&S.inv[k]==S.py.bd[k]),c=S.cash,n=S.inv[k];A.sell(k,1);A.tsell(k,1);const a=S.cash==c&&S.inv[k]==n;give(S,k,2);A.sell(k,99);const d=S.inv[k]==n&&S.cash>c;give(S,k,-1);return a&&d&&S.py.bd[k]==n-1}));
await ev(()=>{S.py.x=60000;S.py.ct='塔顶住户';for(const [k,i] of [['fr','pd0'],['tl','pp0'],['cc','v2'],['ht','v6'],['bg','qc'],['ws','pp0']])S.py.on[k]=i;const g=Object.keys(GEARS).find(k=>GEARS[k].slot=='wp'&&GEARS[k].lv<3);S.eq.wp=g;Net.add({who:S.name,t:'你好',me:1})});await go('home');await chk('home');await go('nest');await chk('nest');await go('eq');await p.click('[data-do="eqsave:0"]');await chk('eq');
ok('装备方案',await ev(()=>{const w=S.eq.wp;A.off('wp');A.equse('0');return S.eq.wp==w&&eqN(S)==4}));await go('chat');await chk('chat');await go('pay','vip');await chk('on-vip');await go('pay','look');await chk('on-look');
ok('名片往返',await ev(()=>{const c=clean(JSON.parse(JSON.stringify(Net.card(S)))),bad=clean({n:'x',vx:[99,'<b>','<img>','__proto__','c1',{}]});PAYON=false;const off=clean(Net.card(S)).vx[0];PAYON=true;return c.vx.join()=='10,pp0,塔顶住户,pd0,v2,qc'&&bad.vx.join()=='10,,<img>,,c1,'&&vxTag(bad.vx).includes('&#')&&off===10}));
ok('管理员赠送',await ev(async()=>{PAYON=false;const v=S.py.v,a=Srv.acc,st=Srv.st,g=GRT[0][1];Srv.acc={id:'u1'};Srv.st='on';await grTick();const no=S.py.v==v;const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('jy1:u1'));GRT[0][1]=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');await grTick();await grTick();const r=S.py.v==v+1000&&S.mail.some(m=>m.t=='收到代金券');GRT[0][1]=g;Srv.acc=a;Srv.st=st;PAYON=true;return no&&r}));await go('pay','bill');await chk('bill2');
await ev(()=>{const c=clean({...JSON.parse(JSON.stringify(Net.card(S))),n:'对面的人'});c.key='zz';Net.board=[c];Net.id='me';A.who('zz');render()});await chk('who');
ok('换月',await ev(()=>{S.ps.p=5600;S.ps.got=49;const m=S.ps.m;S.t=Date.UTC(2027,1,2);psS(S);return S.ps.m==m+1&&S.ps.p==0&&!S.ps.paid&&S.mail.some(x=>x.t=='上个月的通行证')&&psTh(S.ps.m)==1}));
console.log(errs.join('\n')||'no errors');await b.close()})()
