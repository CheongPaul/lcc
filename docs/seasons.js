// The URL is authoritative: separate tabs and shared links never share season state.
const LCC_SEASONS = {
  '26-27': {label:'26/27', year:'2026–27', sheetId:'1rmFSc8JZ4NT_7h14pc6CLkdG0Gi8GcSFLfRbh1nOSmM', snapshot:'data.json', hasCC:true, completeMatches:true, excluded:[], profileOnly:['윤조한#9326']},
  '25-26': {label:'25/26', year:'2025–26', sheetId:'1hke5Q6odlqK-UPdbPWLcFz-_1fVitSQGAuf6Sc_EElI', snapshot:'data-25-26.json', hasCC:false, completeMatches:false, excluded:['내꿈은 코르키#5877','절불이라능#KR1']}
};
const seasonURL = new URL(location.href);
const seasonKey = Object.hasOwn(LCC_SEASONS, seasonURL.searchParams.get('season')) ? seasonURL.searchParams.get('season') : '26-27';
const activeSeason = LCC_SEASONS[seasonKey];
// Administrative match decisions are separate from normal live/snapshot data.
const LCC_VOID_MATCHES = {'26-27': {
  "26121903": {
    "reason": "Player disconnected / left the match",
    "leaver": "waitaminuteboy#KR1",
    "rows": [
      {
        "player": "가 타 카#1997",
        "match": "26121903",
        "seconds": 362,
        "champion": "Vex",
        "lane": "Mid",
        "kills": 1,
        "deaths": 1,
        "assists": 0,
        "damage": 1692,
        "cs": 44,
        "gold": 2179,
        "vision": 3,
        "firstBlood": 0,
        "cc": 3,
        "team": 1,
        "void": true,
        "forfeit": false,
        "win": null
      },
      {
        "player": "Saudade#00001",
        "match": "26121903",
        "seconds": 362,
        "champion": "Ambessa",
        "lane": "Top",
        "kills": 0,
        "deaths": 0,
        "assists": 0,
        "damage": 1934,
        "cs": 34,
        "gold": 1748,
        "vision": 3,
        "firstBlood": 0,
        "cc": 0,
        "team": 1,
        "void": true,
        "forfeit": false,
        "win": null
      },
      {
        "player": "꼬우새연#KR1",
        "match": "26121903",
        "seconds": 362,
        "champion": "Kayn",
        "lane": "Jungle",
        "kills": 0,
        "deaths": 1,
        "assists": 0,
        "damage": 949,
        "cs": 41,
        "gold": 2049,
        "vision": 1,
        "firstBlood": 0,
        "cc": 1,
        "team": 1,
        "void": true,
        "forfeit": false,
        "win": null
      },
      {
        "player": "이거진짜#KRI",
        "match": "26121903",
        "seconds": 362,
        "champion": "Varus",
        "lane": "ADC",
        "kills": 1,
        "deaths": 2,
        "assists": 0,
        "damage": 1574,
        "cs": 35,
        "gold": 2073,
        "vision": 4,
        "firstBlood": 0,
        "cc": 2,
        "team": 1,
        "void": true,
        "forfeit": false,
        "win": null
      },
      {
        "player": "Rainlight#4416",
        "match": "26121903",
        "seconds": 362,
        "champion": "Xerath",
        "lane": "Support",
        "kills": 0,
        "deaths": 1,
        "assists": 1,
        "damage": 1693,
        "cs": 5,
        "gold": 1618,
        "vision": 1,
        "firstBlood": 0,
        "cc": 7,
        "team": 1,
        "void": true,
        "forfeit": false,
        "win": null
      },
      {
        "player": "waitaminuteboy#KR1",
        "match": "26121903",
        "seconds": 362,
        "champion": "Sion",
        "lane": "Top",
        "kills": 0,
        "deaths": 0,
        "assists": 0,
        "damage": 630,
        "cs": 13,
        "gold": 1361,
        "vision": 0,
        "firstBlood": 0,
        "cc": 2,
        "team": 2,
        "void": true,
        "forfeit": true,
        "win": null
      },
      {
        "player": "나임우냐#KR1",
        "match": "26121903",
        "seconds": 362,
        "champion": "Vi",
        "lane": "Jungle",
        "kills": 2,
        "deaths": 0,
        "assists": 0,
        "damage": 1836,
        "cs": 40,
        "gold": 2676,
        "vision": 6,
        "firstBlood": 0,
        "cc": 5,
        "team": 2,
        "void": true,
        "forfeit": false,
        "win": null
      },
      {
        "player": "루카리오파동탄#KR1",
        "match": "26121903",
        "seconds": 362,
        "champion": "Smolder",
        "lane": "Mid",
        "kills": 0,
        "deaths": 1,
        "assists": 0,
        "damage": 504,
        "cs": 37,
        "gold": 1806,
        "vision": 0,
        "firstBlood": 0,
        "cc": 0,
        "team": 2,
        "void": true,
        "forfeit": false,
        "win": null
      },
      {
        "player": "절불이라능#뎁마뎁마",
        "match": "26121903",
        "seconds": 362,
        "champion": "Kai'Sa",
        "lane": "ADC",
        "kills": 3,
        "deaths": 1,
        "assists": 0,
        "damage": 2467,
        "cs": 45,
        "gold": 3003,
        "vision": 0,
        "firstBlood": 1,
        "cc": 0,
        "team": 2,
        "void": true,
        "forfeit": false,
        "win": null
      },
      {
        "player": "여행자27#KR1",
        "match": "26121903",
        "seconds": 362,
        "champion": "Blitzcrank",
        "lane": "Support",
        "kills": 0,
        "deaths": 0,
        "assists": 4,
        "damage": 1005,
        "cs": 9,
        "gold": 2069,
        "vision": 1,
        "firstBlood": 0,
        "cc": 7,
        "team": 2,
        "void": true,
        "forfeit": false,
        "win": null
      }
    ]
  }
}};
const voidMatches = () => LCC_VOID_MATCHES[seasonKey] || {};
const voidMatch = id => voidMatches()[String(id)];
const voidRecords = () => Object.values(voidMatches()).flatMap(m=>m.rows);
const forfeits = name => voidRecords().filter(r=>r.forfeit&&r.player===name);

// Apply before styles paint so archive links never flash the current season theme.
document.documentElement.dataset.season = seasonKey;
seasonURL.searchParams.set('season',seasonKey);
history.replaceState(null,'',seasonURL);
const LCC_PLAYER_ALIASES = {
  'YORU':'YORU#요루장인',
  'Hip to be Square#Fore':'가 타 카#1997',
  'ŚANDIPEN#평 화':'이거진짜#KRI',
  '제육볶아온나#테토남':'마잘토브#MAZAL',
  '더불어만진당구속#멸공멸공':'마잘토브#MAZAL'
};
const canonicalPlayer = name => name === '윤조한' ? '윤조한#9326' : LCC_PLAYER_ALIASES[name] || name;
const previousPlayerNames = name => Object.keys(LCC_PLAYER_ALIASES).filter(old => LCC_PLAYER_ALIASES[old] === name);
// Guests retain scoreboards and personal history, but never enter season aggregates.
const isProfileOnly = name => (activeSeason.profileOnly || []).includes(canonicalPlayer(name));
const rankedRecords = records => records.filter(r => !isProfileOnly(r.player));
function normalizeSeasonData(value) {
  if(value.season !== activeSeason.year) throw new Error('Season data mismatch');
  return {...value, ratings:Object.fromEntries(Object.entries(value.ratings || {}).filter(([name])=>!activeSeason.excluded.includes(name)).map(([name,rank])=>[canonicalPlayer(name),rank])), rows:value.rows.filter(row=>!voidMatch(row.match)&&!activeSeason.excluded.includes(row.player)).map(row=>({...row,player:canonicalPlayer(row.player),cc:activeSeason.hasCC?row.cc:null}))};
}
function updateSeasonContext() {
  const [page='overview', raw=''] = location.hash.slice(1).split('/');
  let name; try {name=decodeURIComponent(raw)} catch {name=raw}
  const pages={overview:'Overview',players:'Players',leaderboard:'Leaderboard',matches:'Match history',champions:'Champions',about:'League data',player:'Player',champion:'Champion',match:'Match'};
  document.title=`LCC · Season ${activeSeason.label} · ${pages[page] || 'Overview'}${name?' · '+canonicalPlayer(name):''}`;
  document.documentElement.dataset.season=seasonKey;
  const select=document.getElementById('season-select');
  if(select)select.value=seasonKey;
  const badge=document.getElementById('season-context');
  if(badge)badge.textContent=`Season ${activeSeason.label}`;
}
document.addEventListener('DOMContentLoaded',()=>{
  document.getElementById('season-select').addEventListener('change',event=>{
    const url=new URL(location.href);url.searchParams.set('season',event.target.value);
    // A match in one season is not the same match in another season.
    if(url.hash.startsWith('#match/'))url.hash='#matches';
    location.assign(url.href);
  });
  if(!activeSeason.completeMatches){const note=document.getElementById('season-data-note');note.hidden=false;note.textContent='25/26 archive: excluded players are omitted. Partial scoreboards contain recorded players only. Missing stats show N/A; averages and first-blood rates use recorded values only.';}
  document.getElementById('sidebar-season').textContent=`SEASON ${activeSeason.year}`;
  updateSeasonContext();
});
addEventListener('hashchange',updateSeasonContext);
