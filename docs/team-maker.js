(() => {
 const baseRoute=route, lanes=['Top','Jungle','Mid','ADC','Support'], key='lcc-team-v1-'+seasonKey;
 const ko=()=>localStorage.getItem('lcc-language')==='ko', t=(en,kr)=>ko()?kr:en;
 const lane=i=>ko()?['탑','정글','미드','원딜','서폿'][i%5]:lanes[i%5];
 const team=i=>i?t('Red team','레드 팀'):t('Blue team','블루 팀');
 const blank=()=>Array(10).fill('');
 let slots=blank(), undo=null;
 try{const a=JSON.parse(localStorage.getItem(key));if(Array.isArray(a)&&a.length===10)slots=a}catch{}
 let roster;
 const groups=a=>[a.slice(0,5),a.slice(5)].map(g=>g.filter(Boolean).map(id=>roster.get(id)));
 const mean=(g,k)=>avg(g,k);
 const gap=a=>{const [b,r]=groups(a);return mean(b,'power')-mean(r,'power')};
 function swap(a,i){[a[i],a[i+5]]=[a[i+5],a[i]]}
 function balance(a){
   let best=a, cost=Math.abs(gap(a));
   for(let mask=1;mask<32;mask++){
     const b=a.slice();lanes.forEach((_,i)=>{if(mask&(1<<i))swap(b,i)});
     const delta=Math.abs(gap(b));
     if(delta<cost-1e-8){best=b;cost=delta}
   }
   return best;
 }
 function recent(){
   for(const [,g] of matches()){
     if(g.length!==10||g.some(p=>p.void||!roster.has(p.player)))continue;
     const a=[1,0].flatMap(w=>lanes.map(l=>g.find(p=>p.win===w&&p.lane===l)?.player));
     if(a.every(Boolean)&&new Set(a).size===10)return a;
   }
 }
 function commit(a,msg='',focus=''){
   undo=slots.slice();slots=a;
   try{localStorage.setItem(key,JSON.stringify(slots))}catch{}
   draw(msg);if(focus)document.getElementById(focus)?.focus({preventScroll:true})
 }
 function slot(i){
   const p=roster.get(slots[i]),label=team(i>=5)+' '+lane(i);
   const opts=[...roster.values()].filter(x=>x===p||!slots.includes(x.name)).sort((a,b)=>Number(b.lane===lanes[i%5])-Number(a.lane===lanes[i%5])||b.power-a.power);
   return `<div class="tm-slot ${i<5?'blue':'red'}"><select id="tm-${i}" aria-label="${label}" data-slot="${i}"><option value="">${p?t('Remove player','선수 빼기'):t('+ Add player','+ 선수 추가')}</option>${opts.map(x=>`<option value="${esc(x.name)}" ${x===p?'selected':''}>${esc(x.name.split('#')[0])}${x===p?'':' · '+x.lane+' · '+n(x.power,1)}</option>`).join('')}</select>${p?`<div class="tm-meta">${powerTierBadge(p.power)} <b>${n(p.power,1)}</b> <span>${p.list.filter(r=>r.lane===lanes[i%5]).length}${t(' games here','경기 출전')}</span></div>`:''}</div>`
 }
 function compare(gs){
   const diff=gap(slots),pct=Math.round(1000/(1+Math.exp(-diff/20)))/10;
   const metrics=[['power',t('Avg. power','평균 파워'),1],['wr',t('Season win rate','시즌 승률'),1,'%'],['ratio','KDA',2],['damage',t('Damage/min','분당 피해량'),0],['gold',t('Gold/min','분당 골드'),1],['vision',t('Vision/min','분당 시야'),2],['kp',t('Kill participation','킬 관여율'),1,'%'],['fit',t('Main role','주 포지션 일치'),0,' / 5']];
   const value=(g,k)=>k==='fit'?g.filter((p,i)=>p.lane===lanes[i]).length:k==='ratio'?(sum(g,'kills')+sum(g,'assists'))/Math.max(1,sum(g,'deaths')):mean(g,k);
   return `<section class="tm-results"><div class="tm-odds"><b class="blue">${n(pct,1)}%</b><strong>${t('Estimated win chance','예상 승률')}</strong><b class="red">${n(100-pct,1)}%</b></div><div class="tm-track"><div style="width:${pct}%"></div></div><div class="tm-summary">${Math.abs(diff)<2?t('Even','박빙'):team(diff<0)+' '+t('favored','우세')} · ${t('Power gap','평균 파워 차이')} ${n(Math.abs(diff),1)} · ${t('Balance','밸런스')} ${n(100-Math.abs(2*pct-100),1)}/100</div>
   ${metrics.map(([k,title,d,unit=''])=>{const [a,b]=gs.map(g=>value(g,k));return `<div class="tm-stat"><b class="blue">${a==null?'—':n(a,d)+unit}</b><span>${title}</span><b class="red">${b==null?'—':n(b,d)+unit}</b></div>`}).join('')}
   <details><summary>${t('How estimates work','계산 방식')}</summary>${t('Illustrative only. Blue chance = 100 / (1 + exp(−Δ / 20)), where Δ is blue minus red average season power. Balance = 100 minus the win chance gap in percentage points. Under 2 power points is even. Auto-balance minimizes the power gap by swapping same-role opponents. KDA uses pooled totals. Other averages weight each player equally.','참고용 추정치입니다. 블루 예상 승률(%) = 100 / (1 + exp(−Δ / 20)), Δ는 블루와 레드의 시즌 평균 파워 차이입니다. 밸런스는 100에서 두 팀의 승률 차이(%p)를 뺀 값이며 파워 차이 2점 미만은 박빙입니다. 자동 균형은 같은 포지션끼리 교환해 평균 파워 차이를 최소화합니다. KDA는 팀 누적 합계, 나머지 평균은 선수별 동일 가중치로 계산합니다.')}</details></section>`
 }
 function draw(msg=''){
   const gs=groups(slots), count=slots.filter(Boolean).length, last=recent();
   const head=i=>`<div class="tm-head ${i?'red':'blue'}"><b>${team(i)}</b><span>${gs[i].length}/5 · ${t('Avg. power','평균 파워')} ${gs[i].length?n(mean(gs[i],'power'),1):'—'}</span></div>`;
   app.innerHTML=`<section id="tm" translate="no"><h1>${t('Team maker','팀 메이커')}</h1><div class="tm-tools"><button id="tm-last" ${last?'':'disabled'}>${t('Load last match','최근 경기 불러오기')}</button><button id="tm-auto" ${count===10?'':'disabled'}>${t('Auto-balance','자동 균형')}</button><button id="tm-undo" ${undo?'':'disabled'}>${t('Undo','되돌리기')}</button><button id="tm-clear" ${count?'':'disabled'}>${t('Reset','초기화')}</button></div>
   <div class="tm-grid">${head(0)}<b class="tm-vs">VS</b>${head(1)}${lanes.map((_,i)=>slot(i)+`<div class="tm-lane">${lane(i)}<button data-swap="${i}" id="tm-swap-${i}" aria-label="${lane(i)} ${t('swap','교환')}" ${slots[i]||slots[i+5]?'':'disabled'}>⇄</button></div>`+slot(i+5)).join('')}</div>
   <div class="tm-status" role="status">${msg|| (count===10?t('Estimates use season power only.','시즌 파워만 반영한 참고용 예상치입니다.'):t('Fill all 10 slots to compare teams.','10명을 모두 배정하면 두 팀의 예상 승률과 지표를 비교할 수 있어요.'))}</div>${count===10?compare(gs):''}</section>`;
   const root=document.getElementById('tm');
   root.onchange=e=>{const i=e.target.dataset.slot;if(i==null)return;const a=slots.slice();a[i]=e.target.value;commit(a,'','tm-'+i)};
   root.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
     if(b.dataset.swap!=null){const a=slots.slice();swap(a,+b.dataset.swap);commit(a,'',b.id)}
     else if(b.id==='tm-last')commit(last,t('Last valid game loaded. Winners on blue.','최근 유효 경기의 승리 팀을 블루에 배치했어요.'));
     else if(b.id==='tm-clear')commit(blank());
     else if(b.id==='tm-undo'&&undo){const prev=undo;commit(prev);undo=null;draw()}
     else if(b.id==='tm-auto'){const a=balance(slots);if(a===slots)draw(t('Already balanced for these roles.','현재 포지션에서 가장 균형 잡힌 조합이에요.'));else commit(a,t('Balanced without changing roles.','포지션을 유지하면서 팀을 조정했어요.'))}
   };
 }
 route=function(){
   if(location.hash!=='#teams')return baseRoute();
   const powers=new Map(powerRankings().map(p=>[p.name,p.score]));
   roster=new Map(players().filter(p=>Number.isFinite(powers.get(p.name))).map(p=>[p.name,{...p,power:powers.get(p.name)}]));
   slots=slots.map((x,i)=>roster.has(x)&&slots.indexOf(x)===i?x:'');
   if(undo?.some(x=>x&&!roster.has(x)))undo=null;
   document.title='LCC · '+activeSeason.label+' · '+t('Team maker','팀 메이커');
   document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#teams'));
   draw();window.scrollTo(0,0);
 };
 document.getElementById('language-toggle').addEventListener('click',()=>queueMicrotask(()=>{if(location.hash==='#teams')route()}));
})();