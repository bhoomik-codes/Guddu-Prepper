import type {WrittenType} from './model';

export type ReviewQuestion={groups:string[][][][],steps:string[]};
export type ReviewBank={chapters:Record<string,{terms:{term:string,meaning:string,section:string}[],source:string}>,questions:Record<string,ReviewQuestion>};
export type MatchKind='likely'|'look'|'unclear';

export function normalize(s:string){
 return s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/['’]/g,'').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
}
const common=new Set('the and that this these those they their there which when what where for with was were are from into have has had being been can could may would should must only also such some than then more most very about each both one two any its not under over same other every between through because'.split(' '));
const negate=/\b(?:not|no|never|neither|cannot|cant|dont|doesnt|didnt|isnt|arent|wasnt|werent|wont|without|false)\b/;
const contains=(part:string,phrase:string)=>(' '+part+' ').includes(' '+phrase+' ');
const anchors=(s:string)=>[...new Set(normalize(s).split(' ').filter(w=>w&&(w.length>=3||/^\d+$/.test(w))&&!common.has(w)))];
const joined=(s:string)=>s.trim().split(/(?<!\d)[.!?](?!\d)|[;\n]|\b(?:but|however|whereas)\b/iu).map(normalize).filter(Boolean);

export function checkAnswer(q:WrittenType,input:string,data?:ReviewQuestion):MatchKind[][]{
 const clauses=joined(input.slice(0,6000));
 return q.groups.map((g,i)=>g.points.map((p,j)=>{
  const full=normalize(p.text);
  const custom=data?.groups[i]?.[j]?.map(path=>path.map(normalize).filter(Boolean)).filter(path=>path.length)??[];
  let ruledOut=false;
  for(const part of clauses){
   if(p.text.length>10&&contains(part,full)){
    if(!negate.test(full)&&negate.test(part))ruledOut=true;
    else return 'likely';
   }
   if(custom.some(path=>path.every(phrase=>contains(part,phrase)))){
    if(negate.test(part))ruledOut=true;
    else if(part.split(' ').length>=4 || /^\d+(?: \d+)*$/.test(part) || q.marks===1) return 'likely';
   }
  }
  if(ruledOut) return 'unclear';
  // An uncurated rubric can flag overlap for manual review, never award a match.
  const keys=anchors(p.text);
  if(keys.length>=2&&clauses.some(part=>keys.filter(w=>contains(part,w)).length>=Math.max(2, Math.ceil(keys.length*.66)))) return 'unclear';
  return 'look';
 }));
}
