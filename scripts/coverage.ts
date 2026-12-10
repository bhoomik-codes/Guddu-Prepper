import {readFileSync,existsSync,writeFileSync} from 'node:fs';
import {z} from 'zod';
import {Chapter,MapPack,disciplines,type Question} from '../src/model';
const read=(f:string)=>JSON.parse(readFileSync(f,'utf8'));
const chapters=['history','geography','civics','economics'].flatMap(k=>z.array(Chapter).parse(read('data/'+k+'.json')));
const map=MapPack.parse(read('data/map.json'));
const ids=new Set<string>(), issues:string[]=[],types:Record<string,number>={};
const id=(s:string)=>{if(ids.has(s))issues.push('Duplicate ID: '+s);ids.add(s);};
const row=['| Discipline | Chapter | Theory topics | Other topics¹ | Objective | Notebook | Case | Date | Map |','|---|---|---:|---:|---:|---:|---:|---:|---:|'];
for(const d of disciplines){const expected={History:5,Geography:7,'Political Science':5,Economics:5}[d];if(chapters.filter(c=>c.discipline===d).length!==expected)issues.push(d+': expected '+expected+' chapters');}
for(const c of chapters){
 id(c.id);const topicIDs=new Set(c.topics.map(t=>t.id));c.topics.forEach(t=>id(t.id));const count:Record<string,number>={};const theory=c.topics.filter(t=>t.scope.includes('theory')).length;
 const inspect=(q:Question,nested=false)=>{id(q.id);if(!topicIDs.has(q.topic))issues.push('Broken topic: '+q.id);if(!nested){count[q.kind]=(count[q.kind]??0)+1;types[q.kind]=(types[q.kind]??0)+1;}if(q.kind==='case'){if(q.questions.reduce((s,x)=>s+(x.marks??1),0)!==4)issues.push('Case is not 4 marks: '+q.id);q.questions.forEach(p=>inspect(p,true));}};c.items.forEach(q=>inspect(q));
 if(theory&&(!count.objective||!count.written))issues.push('Missing board formats: '+c.title);
 const maps=map.items.filter(m=>m.chapter===c.title).length;
 row.push('| '+[c.discipline,c.title,theory,c.topics.length-theory,count.objective??0,count.written??0,count.case??0,count.date??0,maps].join(' | ')+' |');
}
for(const m of map.items){id(m.id);if(!chapters.some(c=>c.title===m.chapter))issues.push('Map chapter not found: '+m.id+' / '+m.chapter);if(m.targets.some(p=>p.x<0||p.x>map.width||p.y<0||p.y>map.height))issues.push('Map target outside view: '+m.id);}
if(!existsSync('public/'+map.asset.replace(/^\//,'')))issues.push('Missing map asset');
if(map.items.length<73)issues.push('Map inventory has fewer than 73 named places');
for(const d of disciplines)if(!chapters.some(c=>c.discipline===d&&c.items.some(q=>q.kind==='case')))issues.push('Missing case study: '+d);
const topics=chapters.flatMap(c=>c.topics);
const summary={chapters:chapters.length,topics:topics.length,theoryTopics:topics.filter(t=>t.scope.includes('theory')).length,...types,map:map.items.length};
const header=['# Guddu Prepper coverage report','','CBSE 087 · Class 10 · 2026–27 · English','',Object.entries(summary).map(([k,v])=>k+': '+v).join(' · '),'','## Chapter counts',''];
const details=['','¹ Other includes map-only, periodic, and project topics not tagged as theory. Each inventory topic has a lesson and a recall check. Case subquestions are not double-counted in the table.','','## Traceability and review','Each topic records scope and inherits its chapter’s NCERT link unless specified separately. The discipline files also link every item to its topic by stable ID. The bundled practice is independently authored, not official CBSE questions. See [the PRD](PRD.md) for syllabus, sample-paper or blueprint provenance and [map notes](MAP.md) for coordinates, rights and regional coverage.','','## Validation findings',...(issues.length?issues.map(s=>'- '+s):['No duplicate IDs, broken topic/chapter references, missing question keys, unmatched rubric caps or incorrect case mark totals found by the automated checks.']),''];
writeFileSync('docs/COVERAGE.md',[...header,...row,...details].join('\n'));
console.log(summary);
if(issues.length){console.error(issues.join('\n'));process.exitCode=1;}
