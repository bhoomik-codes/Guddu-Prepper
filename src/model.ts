import {z} from 'zod';
const str=z.string().trim().min(1);
const pos=z.number().positive();
const base={id:str,topic:str,prompt:str};
const points=z.array(z.object({text:str,marks:pos})).min(1);
export const Objective=z.object({...base,kind:z.literal('objective'),options:z.array(str).min(2),answer:z.number().int().min(0),explanation:str,distractors:z.array(str).optional(),format:str.optional(),marks:pos.optional()}).refine(q=>q.answer<q.options.length,'Answer out of range');
export const Written=z.object({...base,kind:z.literal('written'),marks:pos,groups:z.array(z.object({label:str,cap:pos,points})).min(1),model:str,evidence:str.optional()}).refine(q=>q.groups.every(g=>g.points.reduce((n,p)=>n+p.marks,0)>=g.cap)&&q.groups.reduce((n,g)=>n+g.cap,0)===q.marks,'Rubric caps do not match marks');
export const Case=z.object({...base,kind:z.literal('case'),passage:str,questions:z.array(z.union([Objective,Written])).min(2)});
export const DateCard=z.object({...base,kind:z.literal('date'),answer:str});
export const Item=z.union([Objective,Written,Case,DateCard]);
export const Topic=z.object({id:str,title:str,scope:z.array(z.enum(['theory','map','periodic','project'])).min(1),lesson:str,recall:z.object({prompt:str,answer:str}),source:z.string().optional()});
export const Chapter=z.object({id:str,title:str,discipline:z.enum(['History','Geography','Political Science','Economics']),source:str,topics:z.array(Topic).min(1),items:z.array(Item)});
export const Point=z.object({x:z.number().finite(),y:z.number().finite()});
export const MapItem=z.object({id:str,chapter:str,name:str,category:str,mode:z.enum(['both','identify','locate']),targets:z.array(Point).min(1),tolerance:pos,note:str.optional(),regions:z.array(z.array(Point).min(3)).optional()});
export const MapPack=z.object({asset:str,width:pos,height:pos,items:z.array(MapItem)});
export type Question=z.infer<typeof Item>; export type ChapterType=z.infer<typeof Chapter>; export type TopicType=z.infer<typeof Topic>; export type WrittenType=z.infer<typeof Written>; export type MapType=z.infer<typeof MapItem>; export type XY=z.infer<typeof Point>;
export const disciplines=Chapter.shape.discipline.options;
export const tags={theory:'Board theory',map:'Board map work',periodic:'Periodic assessment',project:'Project work'};
export function selfScore(q:WrittenType,sel:Record<string,boolean>){return Math.min(q.marks,q.groups.reduce((n,g,i)=>n+Math.min(g.cap,g.points.reduce((p,pt,j)=>p+(sel[i+':'+j]?pt.marks:0),0)),0));}
export function polygon(p:XY,v:XY[]){let inside=false;for(let i=0,j=v.length-1;i<v.length;j=i++){const a=v[i],b=v[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)inside=!inside;}return inside;}
export function mapScore(q:MapType,p:XY){return q.regions?.length?q.regions.some(r=>polygon(p,r)):q.targets.some(t=>Math.hypot(t.x-p.x,t.y-p.y)<=q.tolerance);}
export function nextDue(score:number,confidence:number,streak:number,now=Date.now()){const days=score<0.7?1:confidence<2?2:Math.min(30,2**Math.min(5,Math.max(1,streak)));return now+days*86400000;}
export const curriculumInfo={schemaVersion:1,board:'CBSE',grade:10,subject:'Social Science',code:'087',academicYear:'2026–27',language:'en',syllabus:'https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart1/SocialScience_SecP1X_2026-27.pdf'};
