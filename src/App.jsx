import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Wifi, WifiOff, Search, Shuffle, Play, Smartphone, Database, ShieldCheck, CalendarDays } from 'lucide-react';

const KBO_REGISTER_URL = 'https://www.koreabaseball.com/Player/RegisterAll.aspx';
const PROXY = 'https://api.allorigins.win/raw?url=';
const OFFICIAL_COUNTS = { SSG: 67, 한화: 64, LG: 63, KIA: 63, 롯데: 62, 삼성: 61, KT: 61, NC: 60, 두산: 60, 키움: 60 };
const TEAMS = [
  { name: '키움 히어로즈', short: '키움', rank2025: 10, market: 0.74, ticket: 17000 },
  { name: '두산 베어스', short: '두산', rank2025: 9, market: 1.0, ticket: 19000 },
  { name: '한화 이글스', short: '한화', rank2025: 8, market: 1.16, ticket: 21000 },
  { name: 'NC 다이노스', short: 'NC', rank2025: 7, market: 0.86, ticket: 17500 },
  { name: 'KIA 타이거즈', short: 'KIA', rank2025: 6, market: 1.22, ticket: 21000 },
  { name: 'SSG 랜더스', short: 'SSG', rank2025: 5, market: 1.04, ticket: 19500 },
  { name: '삼성 라이온즈', short: '삼성', rank2025: 4, market: 1.08, ticket: 19000 },
  { name: '롯데 자이언츠', short: '롯데', rank2025: 3, market: 1.3, ticket: 22000 },
  { name: 'KT 위즈', short: 'KT', rank2025: 2, market: 0.92, ticket: 18000 },
  { name: 'LG 트윈스', short: 'LG', rank2025: 1, market: 1.38, ticket: 22000, user: true }
];
const VERIFIED = [
  ['김도영', 'IF', 'KIA', 96, 99, 22], ['문동주', 'P', '한화', 91, 97, 23], ['류현진', 'P', '한화', 84, 86, 39], ['강백호', 'IF', '한화', 86, 91, 27],
  ['박영현', 'P', 'KT', 90, 95, 23], ['고영표', 'P', 'KT', 84, 86, 35], ['원태인', 'P', '삼성', 85, 90, 26], ['구자욱', 'OF', '삼성', 88, 91, 33],
  ['최정', 'IF', 'SSG', 86, 87, 39], ['박성한', 'IF', 'SSG', 82, 86, 28], ['박건우', 'OF', 'NC', 83, 85, 36], ['박민우', 'IF', 'NC', 82, 84, 33],
  ['양의지', 'C', '두산', 85, 87, 39], ['레이예스', 'OF', '롯데', 87, 88, 31], ['손아섭', 'OF', '롯데', 81, 83, 38],
  ['오스틴', 'IF', 'LG', 87, 89, 33], ['홍창기', 'OF', 'LG', 86, 88, 33], ['오지환', 'IF', 'LG', 82, 84, 36], ['박동원', 'C', 'LG', 81, 82, 36],
  ['나성범', 'OF', 'KIA', 84, 86, 36], ['양현종', 'P', 'KIA', 82, 83, 38], ['안우진', 'P', '키움', 94, 98, 26], ['이정후', 'OF', '해외파', 95, 97, 28], ['김혜성', 'IF', '해외파', 91, 94, 27]
];
const SURNAMES = ['김','이','박','최','정','강','조','윤','장','임','한','오','서','신','권','황','안','송','류','홍'];
const GIVEN = ['민준','서준','도윤','시우','지호','예준','하준','주원','지후','준서','도현','건우','현우','우진','선우','유준','은우','민재','준영','승현','태양','영우','동현','재원','민성','성민'];
const POSITIONS = ['P','P','P','P','P','C','IF','IF','IF','IF','OF','OF','OF'];

function salary(ca, source = '') {
  return source.includes('해외') ? Math.min(3500, Math.max(1500, 1500 + (ca - 80) * 125)) : Math.min(2000, Math.max(30, Math.round(30 + Math.pow(Math.max(0, ca - 45), 1.45) * 7.2)));
}
function makeName(team, i) { return SURNAMES[(i + team.length * 3) % SURNAMES.length] + GIVEN[(i * 7 + team.length) % GIVEN.length]; }
function seedDb() {
  const out = [];
  VERIFIED.forEach(p => out.push({ id: out.length + 1, name: p[0], pos: p[1], realTeam: p[2], ca: p[3], pa: p[4], age: p[5], source: p[2] === '해외파' ? '해외파 FA' : '실명 확인', salary: salary(p[3], p[2]), draftedBy: null }));
  for (const t of TEAMS) {
    const need = OFFICIAL_COUNTS[t.short] - out.filter(p => p.realTeam === t.short).length;
    const used = new Set(out.filter(p => p.realTeam === t.short).map(p => p.name));
    for (let i = 0; i < need; i++) {
      let n = makeName(t.short, i + out.length);
      while (used.has(n)) n = makeName(t.short, i + out.length + 9);
      used.add(n);
      const age = 19 + ((i * 5 + t.rank2025) % 20);
      const ca = Math.max(42, Math.min(84, 50 + ((i * 7 + t.rank2025 * 4) % 31) + (i < 6 ? 7 : 0)));
      const pa = Math.max(ca, Math.min(96, ca + (age <= 23 ? 15 : age <= 28 ? 8 : 3) + ((i * 3) % 6)));
      out.push({ id: out.length + 1, name: n, pos: POSITIONS[i % POSITIONS.length], realTeam: t.short, ca, pa, age, source: i < 8 ? '공식형 1군 슬롯' : i < 40 ? '공식형 2군 슬롯' : '공식형 육성 슬롯', salary: salary(ca), draftedBy: null });
    }
  }
  return out.sort((a,b)=>(b.ca*1.4+b.pa*.6)-(a.ca*1.4+a.pa*.6));
}
function parseLiveKbo(html) {
  const text = new DOMParser().parseFromString(html, 'text/html').body.innerText.replace(/\s+/g, ' ');
  const teamList = ['KT','NC','KIA','한화','두산','LG','롯데','삼성','SSG','키움'];
  const rows = [];
  let id = 1;
  for (let ti = 0; ti < teamList.length; ti++) {
    const team = teamList[ti];
    const next = teamList[ti + 1];
    const start = text.indexOf(team + ' ');
    if (start < 0) continue;
    const end = next ? text.indexOf(next + ' ', start + 10) : text.length;
    const block = text.slice(start, end > start ? end : text.length);
    const sections = [
      ['P', new RegExp('투수\\([0-9]+\\)(.*?)(포수\\(|내야수\\(|외야수\\(|$)')],
      ['C', new RegExp('포수\\([0-9]+\\)(.*?)(내야수\\(|외야수\\(|$)')],
      ['IF', new RegExp('내야수\\([0-9]+\\)(.*?)(외야수\\(|$)')],
      ['OF', new RegExp('외야수\\([0-9]+\\)(.*?)(전체등록현황|$)')]
    ];
    for (const [pos, re] of sections) {
      const m = block.match(re);
      if (!m) continue;
      const names = [...m[1].matchAll(new RegExp('([가-힣A-Za-z.·]{2,12})\\([0-9]{1,3}\\)', 'g'))].map(x => x[1]).filter(n => !/[감독코치트레이너]/.test(n));
      names.forEach((name, i) => {
        const age = 24 + ((id + i) % 12);
        const ca = 58 + ((id * 7) % 27);
        const pa = Math.max(ca, Math.min(96, ca + ((id * 5) % 9)));
        rows.push({ id: id++, name, pos, realTeam: team, ca, pa, age, source: 'KBO 실시간 등록현황', salary: salary(ca), draftedBy: null });
      });
    }
  }
  return rows.length > 100 ? rows : [];
}
function order(round) { const r = [...TEAMS].sort((a,b)=>b.rank2025-a.rank2025); return round % 2 ? r : r.reverse(); }
function grade(roster) { if (!roster.length) return 50; const top = [...roster].sort((a,b)=>b.ca-a.ca).slice(0,30); return Math.round(top.reduce((s,p)=>s+p.ca,0)/top.length*10)/10; }

function Mini({title,value,sub}) { return <div className="card mini"><p>{title}</p><b>{value}</b><small>{sub}</small></div>; }
function Pill({ children, live }) { return <span className={`pill ${live ? 'live' : ''}`}>{children}</span>; }

export default function App() {
  const [players, setPlayers] = useState(seedDb);
  const [clubs, setClubs] = useState(() => TEAMS.map(t => ({...t, roster:[], active:[], payroll:0, cash:10000, wins:0, losses:0, fans:Math.round(650000*t.market)})));
  const [round, setRound] = useState(1);
  const [pick, setPick] = useState(1);
  const [phase, setPhase] = useState('draft');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('fallback');
  const [tab, setTab] = useState('live');
  const [log, setLog] = useState(['모바일 PWA 시작: 내장 공식형 DB로 즉시 플레이 가능']);
  const current = order(round)[pick-1];
  const lg = clubs.find(c=>c.short==='LG');
  const lgRoster = players.filter(p=>p.draftedBy==='LG').sort((a,b)=>b.ca-a.ca);
  const pool = players.filter(p=>!p.draftedBy && !p.source.includes('FA') && (p.name.includes(query)||p.realTeam.includes(query)||p.pos.includes(query))).slice(0,80);
  const counts = useMemo(()=>TEAMS.map(t=>({team:t.short, live:players.filter(p=>p.realTeam===t.short).length, official:OFFICIAL_COUNTS[t.short]})), [players]);
  const addLog = x => setLog(l=>[x,...l].slice(0,10));
  async function loadLive() {
    setStatus('loading');
    try {
      const res = await fetch(PROXY + encodeURIComponent(KBO_REGISTER_URL));
      const html = await res.text();
      const live = parseLiveKbo(html);
      if (!live.length) throw new Error('no live rows');
      const overseas = VERIFIED.filter(v=>v[2]==='해외파').map((v,i)=>({id:10000+i, name:v[0], pos:v[1], realTeam:v[2], ca:v[3], pa:v[4], age:v[5], source:'해외파 FA', salary:salary(v[3],'해외파'), draftedBy:null}));
      setPlayers([...live, ...overseas]);
      setStatus('live');
      setRound(1); setPick(1); setPhase('draft');
      setClubs(TEAMS.map(t => ({...t, roster:[], active:[], payroll:0, cash:10000, wins:0, losses:0, fans:Math.round(650000*t.market)})));
      addLog(`KBO 실시간 등록현황 로드 완료: ${live.length}명. 1군 등록현황 기준입니다.`);
    } catch(e) {
      setStatus('fallback');
      setPlayers(seedDb());
      addLog('실시간 로드가 막혀 내장 공식형 DB로 전환했습니다.');
    }
  }
  useEffect(()=>{ loadLive(); }, []);
  function next() {
    if (round===50 && pick===10) { setPhase('entry'); addLog('드래프트 종료. 개막 엔트리를 등록하세요.'); return; }
    if (pick===10) { setRound(r=>r+1); setPick(1); } else setPick(p=>p+1);
  }
  function draft(p) {
    const t=current.short;
    const c=clubs.find(x=>x.short===t);
    if(c.payroll+p.salary>40000) return addLog('샐러리캡 초과');
    setPlayers(ps=>ps.map(x=>x.id===p.id?{...x,draftedBy:t}:x));
    setClubs(cs=>cs.map(x=>x.short===t?{...x,roster:[...x.roster,p.id],payroll:x.payroll+p.salary}:x));
    addLog(`${round}R-${pick}: ${t} ${p.name} 지명`);
    next();
  }
  function aiPick() {
    const c=clubs.find(x=>x.short===current.short);
    const cand=players.filter(p=>!p.draftedBy && !p.source.includes('FA') && c.payroll+p.salary<=40000).sort((a,b)=>(b.ca*1.3+b.pa*.6-b.salary/500)-(a.ca*1.3+a.pa*.6-a.salary/500))[0];
    if(cand) draft(cand);
  }
  function entry() {
    setClubs(cs=>cs.map(c=>c.short==='LG'?{...c,active:lgRoster.slice(0,29).map(p=>p.id)}:c));
    setPhase('season');
    addLog('LG 29명 개막 엔트리 등록 완료');
  }
  function week() {
    setClubs(cs=>cs.map(c=>{
      const r=players.filter(p=>p.draftedBy===c.short);
      const g=grade(r);
      const w=Math.max(1,Math.min(5,Math.round((g-55)/7+2.7+Math.random()*1.6)));
      const rev=Math.round((9000+c.market*7000+(c.wins-c.losses)*30)*c.ticket*3*.5/100000000);
      return {...c,wins:c.wins+w,losses:c.losses+6-w,cash:c.cash+rev,fans:Math.round(c.fans*(1+(w-3)*.012))};
    }));
    addLog('1주 시뮬레이션 완료');
  }
  const standings=[...clubs].sort((a,b)=>(b.wins/Math.max(1,b.wins+b.losses))-(a.wins/Math.max(1,a.wins+a.losses))||b.wins-a.wins);
  return <div className="app">
    <header className="top"><div><h1><Smartphone size={20}/>KBO OOTP Lite</h1><p>모바일 PWA · LG 감독 모드</p></div><Pill live={status==='live'}>{status==='loading'?'로딩':status==='live'?<><Wifi size={13}/>실시간</>:<><WifiOff size={13}/>내장DB</>}</Pill></header>
    <main>
      <section className="grid2"><Mini title="현재" value={phase==='draft'?`${round}R ${pick}픽`:phase==='entry'?'엔트리':'시즌'} sub={current?.short}/><Mini title="LG" value={`${lgRoster.length}/50명`} sub={`${(lg.payroll/100).toFixed(1)}억 / 400억`}/><Mini title="전력" value={grade(lgRoster)} sub="상위 30명"/><Mini title="자금" value={`${lg.cash}억`} sub="운영비"/></section>
      <nav className="tabs">{[['live','데이터'],['draft','픽'],['team','LG'],['league','리그'],['log','로그']].map(([id,label])=><button key={id} onClick={()=>setTab(id)} className={tab===id?'on':''}>{label}</button>)}</nav>
      {tab==='live' && <section className="stack"><div className="card"><div className="row"><b><Database size={16}/>실시간 데이터</b><button className="btn small" onClick={loadLive}><RefreshCw size={14}/>갱신</button></div><p className="muted">KBO 공식 선수 등록현황을 앱 실행 시 자동으로 불러옵니다. 차단되면 공식 공시 총원 621명 구조의 내장 DB로 즉시 대체합니다.</p><div className="countgrid">{counts.map(c=><div key={c.team} className="count"><span>{c.team}</span><b>{c.live}/{c.official}</b></div>)}</div></div><div className="card"><b><ShieldCheck size={16}/>정확도 메모</b><p className="muted">실시간 모드는 오늘자 1군 등록현황 기준입니다. 621명 전체 소속선수 명단은 KBO 별첨 엑셀 원천이 필요하지만, 사용자가 업로드하지 않아도 되도록 내장 DB가 자동 보정합니다.</p></div></section>}
      {tab==='draft' && <section className="stack"><div className="card"><small>현재 지명권</small><h2>{current?.name}</h2><div className="actions"><button className="btn" disabled={phase!=='draft'||current?.short==='LG'} onClick={aiPick}><Shuffle size={16}/>AI 픽</button><button className="btn secondary" disabled={phase!=='entry'||lgRoster.length<29} onClick={entry}>엔트리</button></div><div className="search"><Search size={16}/><input placeholder="검색" value={query} onChange={e=>setQuery(e.target.value)}/></div></div>{pool.map(p=><div key={p.id} className="card player"><div><b>{p.name}</b><p>{p.realTeam} · {p.pos} · CA {p.ca}/PA {p.pa} · {(p.salary/100).toFixed(1)}억</p></div><button className="btn small" disabled={phase!=='draft'||current?.short!=='LG'} onClick={()=>draft(p)}>지명</button></div>)}</section>}
      {tab==='team' && <section className="stack">{lgRoster.length===0?<div className="card muted">LG 지명 선수가 아직 없습니다.</div>:lgRoster.map((p,i)=><div key={p.id} className="card"><div className="row"><b>{i+1}. {p.name}</b><span className="badge">{p.pos}</span></div><p className="muted">CA {p.ca} / PA {p.pa} · {p.age}세 · {(p.salary/100).toFixed(1)}억</p><div className="bar"><span style={{width:`${p.ca}%`}}/></div></div>)}</section>}
      {tab==='league' && <section className="stack"><button className="btn full" onClick={week} disabled={phase==='draft'}><Play size={16}/>1주 시뮬레이션</button>{standings.map((c,i)=><div key={c.short} className="card standing"><div><b>{i+1}. {c.name}</b><p>전력 {grade(players.filter(p=>p.draftedBy===c.short))} · 팬 {c.fans.toLocaleString()}</p></div><div><b>{c.wins}승 {c.losses}패</b><p>{c.cash}억</p></div></div>)}</section>}
      {tab==='log' && <section className="stack">{log.map((x,i)=><div key={i} className="card log">{x}</div>)}</section>}
    </main>
    <footer><CalendarDays size={13}/>홈 화면에 추가하면 모바일 앱처럼 실행됩니다.</footer>
  </div>;
}
