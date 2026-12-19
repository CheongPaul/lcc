function leagueArt(champ){
 return splash(champ).replace('fetchpriority="high"','loading="lazy" draggable="false"').replace('class="profile-splash"','class="league-art"');
}
function leagueCards(){
 const pool=new Map(players().map(p=>[p.name,p]));
 return powerRankings().map(rank=>{
 const p=pool.get(rank.name);if(!p)return '';
 const main=mainChampion(p.list)?.name,score=rank.score;
 const metrics=[['KDA',kda(p)],['Win rate',percent(p.wr)],['KP',percent(p.kp)],['CS / min',n(p.cs,1)],['DMG / min',n(p.damage)],['Vision / minute',n(p.vision,2)]];
 return `<a class="card collectible" data-grade="${powerTier(score)||''}" href="${link('player',p.name)}">
 <div class="portrait">${leagueArt(main)}<div class="rating">${n(score,1)} ${powerTierBadge(score)}</div>
 <div class="idline">${laneIcon(p.lane)} <span>${esc(p.lane)}</span> · <span>${esc(main)}</span></div></div>
 <div class="bio"><h3>${parts(p.name)}</h3><div class="card-ribbon"><span>${p.games} <span>Games played</span></span><b>◆ ${p.pom||0} POM</b></div>
 <div class="six">${metrics.map(([k,v])=>`<div><b>${v}</b><small>${k}</small></div>`).join('')}</div>
 <div class="card-ribbon"><span>Current solo rank</span><span data-current-rank="${esc(p.name)}">N/A</span></div>
 <div class="card-ribbon"><span>K / D / A</span><b>${p.kills} / ${p.deaths} / ${p.assists}</b></div>
 <div class="card-ribbon"><span>First blood</span> ${percent(p.fb)} <span>Total CC</span> ${n(p.cc)}</div></div></a>`;
 }).join('');
}
function leagueProfile(p){
 const points=playerGamePower(p.name).filter(x=>Number.isFinite(x.current.score));
 if(!points.length)return '';
 const peak=points.reduce((a,b)=>a.current.score>=b.current.score?a:b);
 const byId=new Map(p.list.map(r=>[r.match,r]));
 const allies=new Map(), rivals=new Map();
 for(const r of rankedRecords(rows)){
   const self=byId.get(r.match);if(!self||r.player===p.name||self.win==null||r.win==null)continue;
   const map=self.win===r.win?allies:r.lane===self.lane?rivals:null;if(!map)continue;
   const item=map.get(r.player)||{name:r.player,w:0,g:0};item.g++;item.w+=self.win;map.set(r.player,item);
 }
 const duo=[...allies.values()].filter(x=>x.g>=3).sort((a,b)=>(b.w+3)/(b.g+6)-(a.w+3)/(a.g+6)||b.g-a.g)[0];
 const rival=[...rivals.values()].sort((a,b)=>b.g-a.g||Math.abs(a.w/a.g-.5)-Math.abs(b.w/b.g-.5))[0];
 const partner=(label,x)=>`<div><small>${label}</small>${x?`<a href="${link('player',x.name)}">${esc(x.name.split('#')[0])}</a><span>${x.w}W · ${x.g-x.w}L</span>`:'—'}</div>`;
 const recent=p.list.slice().sort((a,b)=>a.match.localeCompare(b.match)).slice(-5);
 const best=new Map(gamePowerScores(rows).filter(x=>x.record.player===p.name).map(x=>[x.record.match,x.score]));
 const clean=p.list.filter(x=>x.win&&x.deaths===0).length;
 return `<section class="legacy"><div><small>Season peak</small><a href="${link('match',peak.match)}">${n(peak.current.score,1)} ${powerTierBadge(peak.current.score)}</a><span>${esc(matchLabel(peak.match))}</span></div>
 ${partner('Best duo',duo)}${partner('Most frequent lane rival',rival)}
 <div><small>Last 5 · Game power</small><div class="spark">${recent.map(r=>`<a href="${link('match',r.match)}" title="${esc(matchLabel(r.match))} · ${n(best.get(r.match),1)}"><i style="height:${Math.max(2,(best.get(r.match)||0)*.38)}px;background:${r.win?'var(--green)':'#ff8792'}"></i>${r.win?'W':'L'}</a>`).join('')}</div></div></section>
 <div class="trophies"><b>♛ ${p.pom||0} POM</b><b>◆ ${clean} <span>Deathless wins</span></b><b>✦ ${new Set(p.list.filter(r=>r.win).map(r=>r.champion)).size} <span>Champions with wins</span></b></div>`;
}
document.addEventListener('click',e=>{
 const step=e.target.closest('[data-rail]');if(step)document.querySelector('.match-rail')?.scrollBy({left:Number(step.dataset.rail)*310,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 document.addEventListener('pointermove',e=>{
  const card=e.target.closest('.collectible');if(!card||e.pointerType!=='mouse')return;
  const r=card.getBoundingClientRect();card.style.transform='perspective(950px) rotateY('+((e.clientX-r.left)/r.width-.5)*8+'deg) rotateX('+(.5-(e.clientY-r.top)/r.height)*6+'deg)';
 });
 document.addEventListener('pointerout',e=>{const c=e.target.closest('.collectible');if(c&&!c.contains(e.relatedTarget))c.style.transform=''});
 const animate=()=>{document.querySelectorAll('#app>.stats .stat strong:not([data-counted])').forEach(el=>{
 if(!/^[\d,]+$/.test(el.textContent))return;el.dataset.counted='1';el.setAttribute('translate','no');const total=Number(el.textContent.replaceAll(',','')),start=performance.now();
 const node=el.firstChild;if(!node||node.nodeType!==3)return;
 function tick(now){const t=Math.min(1,(now-start)/500);node.nodeValue=n(total*(1-(1-t)**3));if(t<1)requestAnimationFrame(tick)}
 requestAnimationFrame(tick);
 })};
 new MutationObserver(animate).observe(app,{childList:true});animate();
}