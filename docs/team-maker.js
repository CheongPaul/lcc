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
 function roleGames(id,i){
   return (roster.get(id)?.list||[]).filter(r=>r.lane===lanes[i%5]&&!r.void&&!voidMatch(r.match)&&(r.win===0||r.win===1));
 }
 function record(g){
   const wins=sum(g,'win'), games=g.length;
   return {wins,losses:games-wins,games,adjusted:(wins+3)/(games+6)};
 }
 function duel(a,i){
   const left=roleGames(a[i],i),right=roleGames(a[i+5],i);
   const opponents=new Map(right.map(r=>[String(r.match),r.win]));
   return record(left.filter(r=>opponents.get(String(r.match))===1-r.win));
 }
 function estimate(a){
   const power=1/(1+Math.exp(-gap(a)/20));
   let role=0,h2h=0;
   for(let i=0;i<5;i++){
     const blue=record(roleGames(a[i],i)),red=record(roleGames(a[i+5],i));
     role+=(1+blue.adjusted-red.adjusted)/10;
     h2h+=duel(a,i).adjusted/5;
   }
   return 100*(.5*power+.3*role+.2*h2h);
 }
 function roleLabel(id,i){
   const r=record(roleGames(id,i));
   if(!r.games)return t('No role games','해당 포지션 기록 없음');
   return lane(i)+' '+n(100*r.wins/r.games,1)+'% · '+r.wins+t('W ','승 ')+r.losses+t('L','패');
 }
 function matchupLabel(i){
   if(!slots[i]||!slots[i+5])return '';
   const r=duel(slots,i);
   return r.games?`<div class="tm-duel"><span class="tm-blue">${r.wins}</span>–<span class="tm-red">${r.losses}</span></div>`:`<div class="tm-duel">${t('New','첫 대결')}</div>`;
 }
 function swap(a,i){[a[i],a[i+5]]=[a[i+5],a[i]]}
 function balance(a){
   let best=a, cost=Math.abs(estimate(a)-50);
   for(let mask=1;mask<32;mask++){
     const b=a.slice();lanes.forEach((_,i)=>{if(mask&(1<<i))swap(b,i)});
     const delta=Math.abs(estimate(b)-50);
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
   const old=slots;undo=slots.slice();slots=a;
   try{localStorage.setItem(key,JSON.stringify(slots))}catch{}
   draw(msg);
   if(!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches){
     document.querySelectorAll('#tm [data-place]').forEach(el=>{
       const idx=+el.dataset.place,from=old.indexOf(slots[idx]);
       if(!slots[idx]||from<0||from===idx)return;
       const prev=document.querySelector('#tm [data-place="'+from+'"]');if(!prev)return;
       const x=prev.getBoundingClientRect(),y=el.getBoundingClientRect();
       el.animate?.([{transform:'translate('+(x.left-y.left)+'px,'+(x.top-y.top)+'px)',opacity:.45},{transform:'none',opacity:1}],{duration:360,easing:'ease-out'});
     });
   }
   if(focus)document.getElementById(focus)?.focus({preventScroll:true})
 }
 function edge(i){
   const j=i%5;if(!slots[j]||!slots[j+5])return false;
   const a=slots.slice();swap(a,j);
   const swing=estimate(slots)-estimate(a);
   return i<5?swing>.05:swing<-.05;
 }
 function slot(i){
   const p=roster.get(slots[i]),label=team(i>=5)+' '+lane(i);
   const opts=[...roster.values()].filter(x=>x===p||!slots.includes(x.name)).sort((a,b)=>Number(b.lane===lanes[i%5])-Number(a.lane===lanes[i%5])||b.power-a.power);
   return `<div class="tm-slot ${i<5?'blue':'red'} ${p?'filled':''}" data-place="${i}" draggable="${!!p}">${p?leagueArt(mainChampion(p.list)?.name):''}<select id="tm-${i}" aria-label="${label}" data-slot="${i}"><option value="">${p?t('Remove player','선수 빼기'):t('+ Add player','+ 선수 추가')}</option>${opts.map(x=>`<option value="${esc(x.name)}" ${x===p?'selected':''}>${esc(x.name.split('#')[0])}${x===p?'':' · '+x.lane+' · '+n(x.power,1)}</option>`).join('')}</select>${p?`<div class="tm-meta">${powerTierBadge(p.power)} <b>${n(p.power,1)}</b>${edge(i)?`<em>${t("Edge","우세")}</em>`:""} <span>${roleLabel(p.name,i)}</span></div>`:''}</div>`
 }
 function compare(gs){
   const diff=gap(slots),pct=Math.round(estimate(slots)*10)/10;
   const metrics=[['power',t('Avg. power','평균 파워'),1],['wr',t('Season win rate','시즌 승률'),1,'%'],['ratio','KDA',2],['damage',t('Damage/min','분당 피해량'),0],['gold',t('Gold/min','분당 골드'),1],['vision',t('Vision/min','분당 시야'),2],['kp',t('Kill participation','킬 관여율'),1,'%'],['fit',t('Main role','주 포지션 일치'),0,' / 5']];
   const value=(g,k)=>k==='fit'?g.filter((p,i)=>p.lane===lanes[i]).length:k==='ratio'?(sum(g,'kills')+sum(g,'assists'))/Math.max(1,sum(g,'deaths')):mean(g,k);
   return `<section class="tm-results"><div class="tm-odds"><b class="blue">${n(pct,1)}%</b><strong>${t('Estimated win chance','예상 승률')}</strong><b class="red">${n(100-pct,1)}%</b></div><div class="tm-track"><div style="width:${pct}%"></div></div><div class="tm-summary">${Math.abs(pct-50)<2.5?t('Even','박빙'):team(pct<50)+' '+t('favored','우세')} · ${t('Power gap','평균 파워 차이')} ${n(Math.abs(diff),1)} · ${t('Balance','밸런스')} ${n(100-Math.abs(2*pct-100),1)}/100</div>
   ${metrics.map(([k,title,d,unit=''])=>{const [a,b]=gs.map(g=>value(g,k));return `<div class="tm-stat"><b class="blue">${a==null?'—':n(a,d)+unit}</b><span>${title}</span><b class="red">${b==null?'—':n(b,d)+unit}</b></div>`}).join('')}
   <details><summary>${t('How estimates work','계산 방식')}</summary>${t('This heuristic uses season power (50%), assigned-role win rates (30%) and head-to-head records (20%). Power uses 1 / (1 + exp(−average power gap / 20)). The role component is 50% plus half the difference in average role win rates. Head-to-head averages the five blue players’ win rates against their lane opponents. Both record types add three wins and three losses for the estimate only. No games means 50%. Only opposite teams in the same role count, using match outcomes. Terminated matches are excluded. Auto-balance targets 50%. A gap under 5 percentage points is even. Balance is 100 minus the percentage-point gap.','참고용 예상치입니다. 시즌 파워 50%, 배정된 포지션 승률 30%, 같은 포지션 상대 전적 20%를 반영합니다. 파워는 1 / (1 + exp(−평균 파워 차이 / 20)), 포지션은 50%에 양 팀의 포지션 평균 승률 차이의 절반을 더합니다. 상대 전적은 각 라인에서 두 선수가 상대 팀으로 만난 경기의 블루 선수 승률을 다섯 라인에 걸쳐 평균합니다. 무효 경기는 제외하며 경기 승패를 기준으로 합니다. 두 종류의 승률은 예측할 때만 3승 3패를 더해 보정하고 기록이 없으면 50%로 봅니다. 자동 균형은 예상 승률 50%를 목표로 합니다. 양 팀 차이가 5%p 미만이면 박빙이며 밸런스는 100에서 승률 차이(%p)를 뺀 값입니다.')}</details></section>`
 }
 function draw(msg=''){
   const gs=groups(slots), count=slots.filter(Boolean).length, last=recent();
   const head=i=>`<div class="tm-head ${i?'red':'blue'}"><b>${team(i)}</b><span>${gs[i].length}/5 · ${t('Avg. power','평균 파워')} ${gs[i].length?n(mean(gs[i],'power'),1):'—'}</span></div>`;
   app.innerHTML=`<section id="tm" translate="no"><h1>${t('Team maker','팀 메이커')}</h1><div class="tm-tools"><button id="tm-last" ${last?'':'disabled'}>${t('Load last match','최근 경기 불러오기')}</button><button id="tm-auto" ${count===10?'':'disabled'}>${t('Auto-balance','자동 균형')}</button><button id="tm-undo" ${undo?'':'disabled'}>${t('Undo','되돌리기')}</button><button id="tm-clear" ${count?'':'disabled'}>${t('Reset','초기화')}</button></div>
   <p class="tm-guide">${t('Drag to swap. Edge marks the side favored in that slot by the estimate. Center numbers show wins against each other in that role, blue first.','카드를 드래그해 교환하세요. 우세는 해당 포지션의 예상 우위, 가운데 숫자는 두 선수의 맞대결 승수예요.')}</p><div class="tm-grid">${head(0)}<b class="tm-vs">VS</b>${head(1)}${lanes.map((_,i)=>slot(i)+`<div class="tm-lane">${lane(i)}${matchupLabel(i)}<button data-swap="${i}" id="tm-swap-${i}" aria-label="${lane(i)} ${t('swap','교환')}" ${slots[i]||slots[i+5]?'':'disabled'}>⇄</button></div>`+slot(i+5)).join('')}</div>
   <div class="tm-status" role="status">${msg|| (count===10?t('Season power 50% · Role win rate 30% · Head-to-head 20%','시즌 파워 50% · 포지션 승률 30% · 상대 전적 20%'):t('Fill all 10 slots to compare teams.','10명을 모두 배정하면 두 팀의 예상 승률과 지표를 비교할 수 있어요.'))}</div>${count===10?compare(gs):''}</section>`;
   const root=document.getElementById('tm');
   let drag=null;
   root.ondragstart=e=>{const el=e.target.closest('[data-place]');if(!el||!slots[el.dataset.place])return;drag=+el.dataset.place;e.dataTransfer.setData('text/plain',String(drag));e.dataTransfer.effectAllowed='move'};
   root.ondragover=e=>{const el=e.target.closest('[data-place]');if(el&&drag!=null){e.preventDefault();el.classList.add('over')}};
   root.ondragleave=e=>e.target.closest('[data-place]')?.classList.remove('over');
   root.ondragend=()=>{drag=null;root.querySelectorAll('.over').forEach(el=>el.classList.remove('over'))};
   root.ondrop=e=>{e.preventDefault();const el=e.target.closest('[data-place]');if(!el||drag==null)return;el.classList.remove('over');const j=+el.dataset.place;if(j===drag)return;const a=slots.slice();[a[j],a[drag]]=[a[drag],a[j]];commit(a)};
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