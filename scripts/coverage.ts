import {readFileSync,existsSync,writeFileSync} from 'node:fs';
import {z} from 'zod';
import {Chapter,MapPack,disciplines,type Question} from '../src/model';
const read=(f:string)=>JSON.parse(readFileSync(f,'utf8'));
const chapters=['history','geography','civics','economics'].flatMap(k=>z.array(Chapter).parse(read('data/'+k+'.json')));
const map=MapPack.parse(read('data/map.json'));
const ids=new Set<string>(), issues:string[]=[],types:Record<string,number>={};
const id=(s:string)=>{if(ids.has(s))issues.push('Duplicate ID: '+s);ids.add(s);};
const row=['| Discipline | Chapter | Theory topics | Other topics¹ | Objective | Notebook | Case | Date | Map | Board practice² | All practice² | Requested target | Gap |','|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|'];
const priority=new Set(['hist-europe','hist-india','geo-agriculture','geo-manufacturing','civics-federal','civics-parties','econ-sectors','econ-money']);
const questionStems=new Map<string,string>();
const normalStem=(s:string)=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const gaps:string[]=[];
let boardPractice=0,allPractice=0,chaptersAtTarget=0;

for(const d of disciplines){const expected={History:5,Geography:7,'Political Science':5,Economics:5}[d];if(chapters.filter(c=>c.discipline===d).length!==expected)issues.push(d+': expected '+expected+' chapters');}
for(const c of chapters){
 id(c.id);const topicIDs=new Set(c.topics.map(t=>t.id));c.topics.forEach(t=>id(t.id));const count:Record<string,number>={};const theory=c.topics.filter(t=>t.scope.includes('theory')).length;
 const inspect=(q:Question,nested=false)=>{id(q.id);if(!topicIDs.has(q.topic))issues.push('Broken topic: '+q.id);if(!nested){count[q.kind]=(count[q.kind]??0)+1;types[q.kind]=(types[q.kind]??0)+1;}if(q.kind==='case'){if(q.questions.reduce((s,x)=>s+(x.marks??1),0)!==4)issues.push('Case is not 4 marks: '+q.id);q.questions.forEach(p=>inspect(p,true));}};c.items.forEach(q=>inspect(q));
 if(theory&&(!count.objective||!count.written))issues.push('Missing board formats: '+c.title);
 const maps=map.items.filter(m=>m.chapter===c.title).length;
 const practice=c.items.filter(q=>q.kind!=='date');
 for(const q of practice){
  const key=c.id+':'+normalStem(q.kind==='case' ? q.passage+' '+q.prompt : q.prompt);
  const first=questionStems.get(key);
  if(first)issues.push('Duplicate question stem: '+first+' / '+q.id);
  questionStems.set(key,q.id);
  const objective=q.kind==='objective'?[q]:q.kind==='case'?q.questions.filter(x=>x.kind==='objective'):[];
  for(const o of objective)if(new Set(o.options.map(normalStem)).size!==o.options.length)issues.push('Duplicate option: '+o.id);
 }
 const board=practice.filter(q=>c.topics.find(t=>t.id===q.topic)?.scope.includes('theory')).length+maps;
 const all=practice.length+maps,target=priority.has(c.id)?200:150,gap=Math.max(0,target-all);
 if(gap)gaps.push(c.title+': '+gap+' short of '+target);
 else chaptersAtTarget++;
 boardPractice+=board;allPractice+=all;
 row.push('| '+[c.discipline,c.title,theory,c.topics.length-theory,count.objective??0,count.written??0,count.case??0,count.date??0,maps,board,all,target,gap].join(' | ')+' |');
}
for(const m of map.items){id(m.id);if(!chapters.some(c=>c.title===m.chapter))issues.push('Map chapter not found: '+m.id+' / '+m.chapter);if(m.targets.some(p=>p.x<0||p.x>map.width||p.y<0||p.y>map.height))issues.push('Map target outside view: '+m.id);}
if(!existsSync('public/'+map.asset.replace(/^\//,'')))issues.push('Missing map asset');
if(map.items.length<73)issues.push('Map inventory has fewer than 73 named places');
for(const d of disciplines)if(!chapters.some(c=>c.discipline===d&&c.items.some(q=>q.kind==='case')))issues.push('Missing case study: '+d);
const topics=chapters.flatMap(c=>c.topics);
const summary={chapters:chapters.length,topics:topics.length,theoryTopics:topics.filter(t=>t.scope.includes('theory')).length,...types,map:map.items.length,boardPractice,allPractice,chaptersAtTarget};
const header=['# Guddu Prepper coverage report','','CBSE 087 · Class 10 · 2026–27 · English','',Object.entries(summary).map(([k,v])=>k+': '+v).join(' · '),'','## Chapter counts',''];
const details=['','¹ Other includes map-only, periodic, and project topics not tagged as theory. Each inventory topic has a lesson and a recall check. ² Practice counts are top-level objective, notebook, and case items plus one item per map target inventory record. Micro lessons, their recall cards, standalone date cards, and individual case subparts are excluded. Board practice keeps only board theory items and official board map drills or their representative practice. Targets are editorial (priority chapter breadth or multi-skill value), not guaranteed marks. Gaps are shown honestly.','','## Traceability and review','Each topic records scope and inherits its chapter’s NCERT link unless specified separately. The discipline files also link every item to its topic by stable ID. The bundled practice is independently authored, not official CBSE questions. See [the PRD](PRD.md) for syllabus, sample-paper or blueprint provenance and [map notes](MAP.md) for coordinates, rights and regional coverage.','','## Validation findings',...(issues.length?issues.map(s=>'- '+s):['No duplicate IDs, broken topic/chapter references, missing question keys, unmatched rubric caps or incorrect case mark totals found by the automated checks.']),''];
writeFileSync('docs/COVERAGE.md',[...header,...row,...details].join('\n'));
console.log(summary);
if(gaps.length){
 console.warn('Question bank target gaps:\n'+gaps.join('\n'));
 if(process.argv.includes('--enforce-targets'))process.exitCode=1;
}
if(issues.length){console.error(issues.join('\n'));process.exitCode=1;}
