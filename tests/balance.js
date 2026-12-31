// 模拟一个每天上线若干次的玩家：node tests/balance.js 天数 每天次数
const C=require('../core.js'),{HR,MIN}=C;for(const job of ['shot','blade','hack']){const S=C.newState('x',job,0,0);S.job2='data';let now=0,L=[];const D=+process.argv[2],N=+process.argv[3];
for(let d=0;d<D&&S.story<6;d++)for(let k=0;k<N;k++){now=d*24*HR+k*(15/N)*HR+1;for(let r=0;r<8;r++){C.sync(S,now);C.payday(S,now);if(S.hosp>now||S.jail>now){now+=5*MIN;continue}
 let b=0;C.CRIMES.forEach((c,i)=>{if(S.cx>=c.need&&C.crimeChance(S,i)>=45)b=i});while(S.n>=C.CRIMES[b].c&&!C.stop(S,now))C.crime(S,b,now);
 for(let g=0;g<5;g++)if(C.gymOk(S,g))S.gym=g;
 const T=[...C.NPC].reverse().find(t=>(S.hitT[t.key]||0)<=now&&t.st.reduce((a,b)=>a+b)<C.total(S)*(t.key=='n4'||t.key=='n8'?1:.8));if(T&&S.e>=35&&S.life>80&&Math.random()<.5){const r=C.attack(S,T,now);if(r.win>0)C.spoil(S,T,'mug')}
 while(S.e>=10&&!C.stop(S,now))C.train(S,Object.keys(S.st).sort((a,b)=>S.st[a]-S.st[b])[0],1,now);
 const buy=(k,n)=>{while(C.inv(S,k)<n&&S.cash>C.buyAt(S,k)*1.5){S.cash-=C.buyAt(S,k);C.give(S,k)}};
 const m=C.STORYQ[S.story];if(C.canStory(S)){C.doStory(S);L.push(`ch${S.story}@d${d}.${k}(L${S.lvl},t${C.total(S)|0},cx${S.cx|0})`)}else if(m)for(const[q,v]of m.req)if(C.ITEMS[q])buy(q,v);
 for(const e in C.EDU)if(!S.course&&!S.edu.includes(e)&&S.cash>C.EDU[e].p*1.2){S.cash-=C.EDU[e].p;S.course={k:e,t:now+C.EDU[e].h*HR}}
 for(const id of C.stockOf(S,'home',now)){const g=GEARS[id],o=GEARS[S.eq[g.slot]];if((!o||o.g<g.g)&&S.lvl>=GLV[g.g]&&S.cash>g.v*1.6){S.cash-=g.v;C.give(S,id);C.equip(S,id)}}
 if(C.HOUSES[S.house+1]&&S.cash>C.HOUSES[S.house+1][2]*1.2){S.house++;S.cash-=C.HOUSES[S.house][2]}
 for(const i of['port','heart','arm','spine','skin','eye'])if((S.imp[i]||0)<(i=='port'?3:2)){buy('scrap',8);buy('chip',8);buy('nerve',3);C.install(S,i)}
 now+=2*MIN}}
console.log(job,L.join(' '),'| L',S.lvl,'tot',C.total(S)|0,'cx',S.cx|0,'cash',C.fmt(S.cash),'won',S.won,S.lost,'gym',S.gym,'house',S.house,'imp',JSON.stringify(S.imp),'eq',JSON.stringify(S.eq))}
