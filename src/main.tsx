import React,{useEffect,useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {asset,chapters,mapPack} from './content';
import {curriculumInfo,disciplines,tags,type ChapterType,type Question,type TopicType,type MapType} from './model';
import {bookmark,exportProgress,importProgress,position,readProgress,record,setConfidence} from './progress';
import WrittenDrill,{bank as answerBank} from './WrittenDrill';
import {applyPreferences,readPreferences,persistPreferences,type Preferences} from './preferences';
import MapDrill from './MapDrill';
import './style.css';
type Lesson={kind:'lesson',id:string,topic:TopicType};
type MapDr={kind:'map',id:string,item:MapType};
type Entry=Question|Lesson|MapDr;
const labels:Record<Entry['kind'],string>={lesson:'Micro concepts',objective:'Objective questions',written:'Notebook answers',case:'Case studies',date:'Dates & timelines',map:'Map practice'};
const glyphs:Record<Entry['kind'],string>={lesson:'◫',objective:'✓',written:'✎',case:'▤',date:'◷',map:'⌖'};
const decode=()=>location.hash.replace(/^#\/?/,'').split('/').filter(Boolean).map(decodeURIComponent);
const go=(...parts:string[])=>location.hash='/'+parts.map(encodeURIComponent).join('/');
const href=(...parts:string[])=>'#/'+parts.map(encodeURIComponent).join('/');
function itemList(c:ChapterType,all:boolean):Entry[]{
 const topics=c.topics.filter(t=>all||t.scope.includes('theory')||t.scope.includes('map'));
 const allowed=new Set(topics.filter(t=>all||t.scope.includes('theory')).map(t=>t.id));
 return [...topics.map(t=>({kind:'lesson' as const,id:'lesson:'+t.id,topic:t})),...c.items.filter(i=>allowed.has(i.topic)),...(mapPack?.items.filter(m=>m.chapter===c.title).map(m=>({kind:'map' as const,id:m.id,item:m}))??[])];
}
function App(){
 const [prefs,setPrefs]=useState(readPreferences);
 const [path,setPath]=useState(decode),[all,setAll]=useState(prefs.scope==='all'),[query,setQuery]=useState(''),[discipline,setDisc]=useState<string>('All'),[review,setReview]=useState('due'),[progress,setProgress]=useState<Awaited<ReturnType<typeof readProgress>>>({attempts:[],bookmarks:[],positions:[]}),[status,setStatus]=useState(''),[offline,setOffline]=useState(false);
 const update=()=>readProgress().then(setProgress).catch(()=>setStatus('Progress storage is unavailable in this browser session.'));
 useEffect(()=>{const change=()=>{setPath(decode());window.scrollTo(0,0);};window.addEventListener('hashchange',change);update();if('serviceWorker' in navigator&&import.meta.env.PROD){navigator.serviceWorker.register(new URL('./sw.js',location.href.split('#')[0])).then(()=>navigator.serviceWorker.ready).then(()=>setOffline(true)).catch(()=>{});}return()=>window.removeEventListener('hashchange',change)},[]);
 useEffect(()=>{
   const colors=matchMedia('(prefers-color-scheme: dark)');
   const set=()=>applyPreferences(prefs,colors.matches);
   set(); colors.addEventListener('change',set);
   return()=>colors.removeEventListener('change',set);
 },[prefs]);
 const choosePrefs=(next:Partial<Preferences>)=>{
   const value={...prefs,...next};
   if(next.scope)setAll(next.scope==='all');
   setPrefs(value); persistPreferences(value);
 };
 const attempts=useMemo(()=>new Map(progress.attempts.map(a=>[a.id,a])),[progress.attempts]),marks=useMemo(()=>new Set(progress.bookmarks.map(b=>b.id)),[progress.bookmarks]);
 const c=chapters.find(c=>c.id===path[1]),values=c?itemList(c,all):[],format=path[2] as Entry['kind']|'keywords',list=values.filter(e=>e.kind===format);
 const ids=useMemo(()=>new Map(chapters.flatMap(ch=>itemList(ch,true).map(e=>[e.id,{ch,e}] as const))),[]);
 const step=path[3]?Number(path[3])-1:0,entry=path[0]==='review-item'?ids.get(path[1])?.e:list[step];
 const entryChapter=path[0]==='review-item'?ids.get(path[1])?.ch:c;
 const total=progress.attempts.filter(a=>ids.has(a.id)).length;
 const navigate=(n:number)=>{if(!c)return;void position(c.id+':'+format,n).then(update).catch(()=>{});go('sst',c.id,format,String(n+1));};
 const back=path[0]==='review-item'?href('review'):format&&c?href('sst',c.id):c?href('sst'):href();
 const due=progress.attempts.filter(a=>a.due<=Date.now()&&ids.has(a.id));
 const labelsPath=path[0]==='review'||path[0]==='review-item'?'Review':c?c.discipline:path[0]==='sst'?'Social Science':'';
 function save(id:string,s:number,self=false){void record(id,s,self).then(update).catch(()=>setStatus('Could not save progress.'));}
 const match=(ch:ChapterType)=> (discipline==='All'||ch.discipline===discipline)&&(ch.title+' '+ch.topics.map(t=>t.title).join(' ')).toLowerCase().includes(query.toLowerCase().trim())&&(all||ch.topics.some(t=>t.scope.some(s=>s==='theory'||s==='map')));
 const dockIndex=path[0]==='sst'?1:path[0]==='review'||path[0]==='review-item'?2:path[0]==='settings'?3:0;
 return <><header><div className="header-inner"><a className="wordmark" href={href()}><img src={asset("/icon-192.png")} width="32" height="32" alt=""/> Guddu Prepper</a><StudyDock active={dockIndex} due={due.length}/></div></header>
 <main><div className="route-in" key={path.join('/')} data-route={path[0]??'home'}>{labelsPath&&<div className="breadcrumb"><a href={back}>← Back</a><span>{labelsPath}</span></div>}
 {!path.length&&<><section className="hero"><div className="hero-copy"><p className="eyebrow">MISSION 01 <span>·</span> CLASS 10 SST</p><h1>Study a little.<br/>Remember more.</h1><p>Learn one concept. Try a board-style question. Come back to what you missed.</p><a className="primary" href={href('sst')}>Open Social Science →</a><div className="hero-meta"><span className="status-led"/>CBSE 087 / 2026–27</div></div><div className="orbital" aria-hidden="true"><div className="orbital-grid"/><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="orbit orbit-c"/><svg viewBox="0 0 64 64" fill="none"><path d="M8 15c12-3 18 0 24 6 6-6 12-9 24-6v32c-11-2-17 1-24 7-7-6-13-9-24-7V15Z" stroke="currentColor" strokeWidth="2.5"/><path d="M32 22v30M16 25l10 3m-10 5 10 3m13-8 9-3m-9 11 9-3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg><div className="orbit-dot"/><div className="orbit-label">01 / STUDY SYSTEM</div></div></section><section><h2>Subjects</h2><div className="grid"><a className="card subject" href={href('sst')}><strong>Social Science</strong><span>History · Geography · Political Science · Economics</span></a>{['Mathematics','Science','English'].map(s=><div className="card locked" key={s}><strong>{s}</strong><span>Locked · Coming later</span></div>)}</div></section></>}
 {path[0]==='sst'&&!c&&<><div className="heading"><p className="eyebrow">CLASS 10 · 087</p><h1>Social Science</h1><p>{total} study activities checked on this device</p></div><div className="toolbar"><label className="search"><span className="sr">Search chapters</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search chapters or topics"/></label><div className="chips"><button className={!all?'selected':''} onClick={()=>setAll(false)}>Board prep</button><button className={all?'selected':''} onClick={()=>setAll(true)}>All syllabus</button></div></div><div className="chips scroller">{['All',...disciplines].map(d=><button key={d} className={d===discipline?'selected':''} onClick={()=>setDisc(d)}>{d}</button>)}</div>{disciplines.map(d=>{const cc=chapters.filter(c=>c.discipline===d&&match(c));return cc.length?<section key={d}><h2>{d}</h2><div className="grid chapter-tiles">{cc.map(ch=>{const rows=itemList(ch,all),done=rows.filter(q=>attempts.has(q.id)).length;return <a className="card" key={ch.id} href={href('sst',ch.id)}><strong>{ch.title}</strong><span>{done} / {rows.length} explored</span><progress value={done} max={Math.max(rows.length,1)} /></a>})}</div></section>:null})}{!chapters.some(match)&&<p>No chapters match this search. Try the All syllabus view.</p>}</>}
 {c&&format==='keywords'&&path[0]==='sst'&&<ChapterWords chapter={c}/>}
 {c&&!format&&path[0]==='sst'&&<><div className="heading"><p className="eyebrow">{c.discipline} / {all?'ALL SYLLABUS':'BOARD PREP'}</p><h1>{c.title}</h1><p>Choose a question format or start with a micro concept.</p></div><div className="grid">{answerBank.chapters[c.id]&&<a className="card format answer-terms-card" href={href('sst',c.id,'keywords')}><i aria-hidden="true">#</i><strong>Chapter key terms</strong><span>{answerBank.chapters[c.id].terms.length} NCERT concepts to revise</span></a>}{Object.entries(labels).map(([k,label])=>{const n=values.filter(i=>i.kind===k).length;const p=progress.positions.find(i=>i.id===c.id+':'+k)?.value??0;return n>0?<a className="card format" key={k} href={href('sst',c.id,k,String(Math.min(p+1,n)))}><i>{glyphs[k as Entry['kind']]}</i><strong>{label}</strong><span>{n} available{p?' · Resume '+Math.min(p+1,n):''}</span></a>:null})}</div>{!values.length&&<button className="primary" onClick={()=>setAll(true)}>Show all syllabus</button>}<p className="source"><a href={c.source} target="_blank" rel="noreferrer">NCERT chapter reference ↗</a></p></>}
 {entry&&entryChapter&&<section className="practice"><div className="practice-head"><p className="eyebrow">{labels[entry.kind]} {list.length?'· '+(step+1)+' / '+list.length:''}</p><button aria-pressed={marks.has(entry.id)} onClick={()=>void bookmark(entry.id).then(update)}>{marks.has(entry.id)?'★ Saved':'☆ Bookmark'}</button></div><div className="paper"><Drill key={entry.id} entry={entry} chapter={entryChapter} done={(n,self)=>save(entry.id,n,self)} />{attempts.has(entry.id)&&<div className="chips confidence"><span>How confident?</span>{['Unsure','Okay','Confident'].map((s,i)=><button key={s} className={attempts.get(entry.id)?.confidence===i+1?'selected':''} onClick={()=>void setConfidence(entry.id,i+1).then(update)}>{s}</button>)}</div>}</div>
 {list.length>30&&<QuestionJump key={entry.id} current={step+1} count={list.length} nextUnseen={list.findIndex((q,i)=>i>step&&!attempts.has(q.id))} go={navigate}/>}
 {list.length>0&&<div className="pager"><button disabled={step<=0} onClick={()=>navigate(step-1)}>← Previous</button>{step+1<list.length?<button className="primary" onClick={()=>navigate(step+1)}>{attempts.has(entry.id)?'Next':'Skip'} →</button>:<a className="primary" href={href('review')}>Finish · Review →</a>}</div>}</section>}
 {format&&format!=='keywords'&&c&&!entry&&<a className="card" href={href('sst',c.id)}>Return to chapter formats</a>}
 {path[0]==='review'&&<><h1>Review desk</h1><p>Revisit what you missed, saved, or are due to practise.</p><div className="chips">{['due','missed','saved'].map(k=><button key={k} className={review===k?'selected':''} onClick={()=>setReview(k)}>{k==='due'?'Due now':k==='missed'?'Missed':'Bookmarks'}</button>)}</div><div className="stack">{(review==='due'?due.map(a=>a.id):review==='missed'?progress.attempts.filter(a=>a.score<1).map(a=>a.id):[...marks]).filter(id=>ids.has(id)).map(id=>{const {e,ch}=ids.get(id)!;return <a className="card" key={id} href={href('review-item',id)}><strong>{e.kind==='lesson'?e.topic.title:e.kind==='map'?e.item.name:e.prompt}</strong><span>{ch.title}{attempts.get(id)?.self?' · Self-assessed':''}</span></a>})}</div><p className="source">Reviews appear here as you practise. Bookmark any item to keep it handy.</p></>}
 {path[0]==='settings'&&<section className="settings-screen">
 <div className="heading"><p className="eyebrow">YOUR STUDY SPACE</p><h1>Settings</h1><p>Make Guddu Prepper feel right for you. Preferences stay on this device.</p></div>
 <div className="settings-grid">
  <section className="card settings-card"><div><p className="eyebrow">01 · DISPLAY</p><h2>Appearance</h2></div>
   <SettingOption title="Theme" hint="Pick a colour scheme or follow your device." value={prefs.theme} options={[['dark','Dark'],['light','Light'],['system','System']]} change={theme=>choosePrefs({theme})}/>
   <SettingOption title="UI animations" hint="Controls the sliding dock, page entrances and answer feedback." value={prefs.motion} options={[['system','System'],['on','On'],['off','Off']]} change={motion=>choosePrefs({motion})}/>
  </section>
  <section className="card settings-card"><div><p className="eyebrow">02 · PRACTICE</p><h2>Study defaults</h2></div>
   <SettingOption title="Chapter scope" hint="Board prep shows the board-exam scope. All syllabus also shows project and periodic-assessment material." value={prefs.scope} options={[['board','Board prep'],['all','All syllabus']]} change={scope=>choosePrefs({scope})}/>
   <p className="settings-status"><span aria-hidden="true"/> {offline?'Offline cache ready':'Offline cache not confirmed'}</p>
  </section>
  <section className="card settings-card backup-card"><div><p className="eyebrow">03 · YOUR DATA</p><h2>Progress backup</h2><p>Export before clearing data or switching devices. Import merges your practice history and bookmarks.</p></div>
   <div className="chips"><button onClick={async()=>{try{const url=URL.createObjectURL(new Blob([await exportProgress()],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='guddu-prepper-progress.json';a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);setStatus('Progress export downloaded.');}catch{setStatus('Could not export progress.');}}}>Export progress</button>
   <label className="import-setting">Import and merge progress<input type="file" accept=".json,application/json" onChange={async e=>{const f=e.target.files?.[0];if(!f)return;try{await importProgress(await f.text());await update();setStatus('Progress imported.');}catch{setStatus('Import failed. Choose a Guddu Prepper progress JSON file.');}e.target.value='';}}/></label></div>
  </section>
 </div>
 <div className="settings-links">{mapPack&&<a href={import.meta.env.BASE_URL+mapPack.asset.replace(/^\//,'')} target="_blank" rel="noreferrer">Printable blank map ↗</a>}<a href={curriculumInfo.syllabus} target="_blank" rel="noreferrer">Official syllabus ↗</a></div>
 </section>}
 {status&&<p role="status" className="notice">{status}</p>}
 </div></main><footer>GUDDU PREPPER <span>Independent study companion · CBSE 087</span></footer></>
}
function SettingOption<T extends string>({title,hint,value,options,change}:{title:string,hint:string,value:T,options:readonly (readonly [T,string])[],change:(v:T)=>void}){
 return <label className="setting-option"><span><strong>{title}</strong><small>{hint}</small></span><select value={value} onChange={e=>change(e.target.value as T)}>{options.map(([v,text])=><option key={v} value={v}>{text}</option>)}</select></label>;
}
const dockIcons=[
 <path key="home" d="M3 10.7 12 3l9 7.7M6 9.5V21h12V9.5M10 21v-6h4v6"/>,
 <path key="study" d="M12 6v15M3 5c3.7-.7 6.7-.3 9 1.8C14.3 4.7 17.3 4.3 21 5v14c-3.7-.8-6.7 0-9 2-2.3-2-5.3-2.8-9-2V5Z"/>,
 <path key="review" d="M3 11a9 9 0 1 1 2.5 7.1M3 6v5h5m4-4v5l3 2"/>,
 <path key="settings" d="M10 3h4l.6 2.5 1.8 1 2.4-.7 2 3.5-1.9 1.8v1.9l1.9 1.8-2 3.5-2.4-.7-1.8 1L14 21h-4l-.6-2.5-1.8-1-2.4.7-2-3.5 1.9-1.8v-1.9L3.2 9.3l2-3.5 2.4.7 1.8-1L10 3Zm2 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/>
];
function StudyDock({active,due}:{active:number,due:number}){
 return <nav className="study-dock" aria-label="Main navigation" data-active={active}>
  <span className="dock-slider" aria-hidden="true"/>
  {['Home','Study','Review','Settings'].map((label,i)=><a key={label} href={i===0?href():href(['','sst','review','settings'][i])} aria-current={i===active?'page':undefined} aria-label={i===2&&due>0?'Review · '+due+' due':undefined}>
  <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{dockIcons[i]}</svg>
  <span>{label}</span>{i===2&&due>0?<i className="dock-dot" aria-hidden="true"/>:null}</a>)}
 </nav>;
}
function ChapterWords({chapter}:{chapter:ChapterType}){
 const [query,setQuery]=useState('');
 const info=answerBank.chapters[chapter.id];
 const raw=query.toLowerCase().trim(), terms=info?.terms.filter(t=>(t.term+' '+t.meaning+' '+t.section).toLowerCase().includes(raw))??[];
 return <section className="word-desk"><div className="heading"><p className="eyebrow">{chapter.discipline} · NCERT REVISION</p><h1>{chapter.title}: key terms</h1><p>Learn what each term means and where to find it in the chapter. In an answer, explain the idea rather than just listing terms.</p></div>
 <label className="search"><span className="sr">Search key terms</span><input type="search" placeholder="Find a term or section…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
 <dl className="word-list">{terms.map((t,i)=><div className="card word-card" key={i}><dt>{t.term}</dt><dd>{t.meaning}</dd><dd className="eyebrow">{t.section}</dd></div>)}</dl>{!terms.length&&<p>No matching terms.</p>}
 <aside className="source word-sources"><strong>Sources:</strong> <a href={info?.source??chapter.source} target="_blank" rel="noreferrer">NCERT chapter</a> · <a href="https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/SocialScience-MS.pdf" target="_blank" rel="noreferrer">CBSE marking scheme</a> · <a href="https://www.cbse.gov.in/cbsenew/model-answer/2026/X/Social_Science_087.pdf" target="_blank" rel="noreferrer">CBSE sample candidate answer</a> · <a href="https://cbseacademic.nic.in/web_material/Manuals/SocialScience_10Vol2.pdf" target="_blank" rel="noreferrer">CBSE competency practice guide</a></aside></section>;
}
function QuestionJump({current,count,nextUnseen,go}:{current:number,count:number,nextUnseen:number,go:(index:number)=>void}){
 const [value,setValue]=useState(String(current));
 const n=Number(value), valid=Number.isInteger(n)&&n>=1&&n<=count;
 return <form className="question-jump" onSubmit={e=>{e.preventDefault();if(valid)go(n-1);}}>
 <label htmlFor="question-number">Jump to question</label>
 <input type="number" id="question-number" inputMode="numeric" min={1} max={count} step={1} value={value} onChange={e=>setValue(e.target.value)}/>
 <button type="submit" disabled={!valid||n===current}>Go</button>
 {nextUnseen>current&&<button type="button" onClick={()=>go(nextUnseen)}>Next untried</button>}
 </form>;
}
function Drill({entry,chapter,done}:{entry:Entry,chapter:ChapterType,done:(n:number,self?:boolean)=>void}){
 const [reveal,setReveal]=useState(false);
 if(entry.kind==='map')return <MapDrill item={entry.item} done={done} choices={mapPack?.items??[]}/>;
 if(entry.kind==='lesson')return <div className="stack"><div className="chips">{entry.topic.scope.map(s=><span className="tag" key={s}>{tags[s]}</span>)}</div><h2>{entry.topic.title}</h2><p className="lesson">{entry.topic.lesson}</p><div className="feedback"><p className="eyebrow">Recall check</p><strong>{entry.topic.recall.prompt}</strong>{reveal?<><p>{entry.topic.recall.answer}</p><div className="chips"><button onClick={()=>done(0)}>Missed it</button><button onClick={()=>done(1)}>Got it</button></div></>:<div><button onClick={()=>setReveal(true)}>Reveal answer</button></div>}</div></div>;
 const topic=chapter.topics.find(t=>t.id===entry.topic);
 return <><QuestionCard q={entry} done={done}/>{topic&&<details className="concept"><summary>Revisit the concept: {topic.title}</summary><p className="lesson">{topic.lesson}</p><a href={topic.source??chapter.source} target="_blank" rel="noreferrer">Check the NCERT source ↗</a></details>}</>;
}
function QuestionCard({q,done}:{q:Question,done:(n:number,self?:boolean)=>void}){
 const [choice,choose]=useState<number|null>(null),[reveal,setReveal]=useState(false),[parts,setParts]=useState<Record<string,number>>({});
 if(q.kind==='objective')return <div className="stack"><p className="eyebrow">{q.format??'Objective'}{q.marks?' · '+q.marks+' mark'+(q.marks===1?'':'s'):''}</p><h2>{q.id==='hist-europe-q-image'?'Identify the two national allegories shown, from A to B.':q.prompt}</h2>{q.id==='hist-europe-q-image'&&<img className="question-image" src={asset('/allegories.svg')} alt="Figure A wears a red Liberty cap. Figure B wears an oak-leaf crown."/>}<div className="options">{q.options.map((s,i)=><button key={i} disabled={reveal} className={reveal?(i===q.answer?'correct':i===choice?'wrong':''):i===choice?'selected':''} onClick={()=>choose(i)}><span>{String.fromCharCode(65+i)}</span>{s}</button>)}</div>{!reveal?<button className="primary" disabled={choice===null} onClick={()=>{setReveal(true);done(choice===q.answer?1:0);}}>Check answer</button>:<div className="feedback" role="status"><strong>{choice===q.answer?'Correct':'Correct answer: '+q.options[q.answer]}</strong><p>{q.explanation}</p>{q.distractors?.length?<ul>{q.distractors.map((d,i)=><li key={i}>{d}</li>)}</ul>:null}</div>}</div>;
 if(q.kind==='written')return <WrittenDrill q={q} done={done}/>;
 if(q.kind==='case'){const max=q.questions.reduce((s,v)=>s+(v.marks??1),0),sum=q.questions.reduce((s,v)=>s+(parts[v.id]??0)*(v.marks??1),0);return <div className="stack"><h2>{q.prompt}</h2><div className="passage"><h3>Source</h3><p>{q.passage}</p></div>{q.questions.map((v,i)=><div className="casepart" key={v.id}><b>Part {i+1}</b><QuestionCard q={v} done={n=>setParts(x=>({...x,[v.id]:n}))}/></div>)}<div role="status">{Object.keys(parts).length} / {q.questions.length} checked · {Math.round(sum*100)/100} / {max} marks</div><button className="primary" disabled={Object.keys(parts).length!==q.questions.length} onClick={()=>done(sum/max,q.questions.some(p=>p.kind==='written'))}>Save case result</button></div>;}
 return <div className="stack"><h2>{q.prompt}</h2>{reveal?<><div className="feedback">{q.answer}</div><div className="chips"><button onClick={()=>done(0)}>Missed it</button><button onClick={()=>done(1)}>Got it</button></div></>:<button className="primary" onClick={()=>setReveal(true)}>Reveal answer</button>}</div>;
}
createRoot(document.getElementById('root')!).render(<App/>);
