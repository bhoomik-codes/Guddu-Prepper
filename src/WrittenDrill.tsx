import {useState} from 'react';
import {selfScore,type WrittenType} from './model';
import {checkAnswer,type ReviewBank,type MatchKind} from './answer-check';
import blueprint from '../data/blueprint.json';

const files=import.meta.glob('../data/answer-review.json',{eager:true,import:'default'});
export const bank=(files['../data/answer-review.json']??{chapters:{},questions:{}}) as ReviewBank;
const verdicts={likely:'Likely included',look:'Check this point',unclear:'Compare your wording'} as const;
const styleTip=(q:WrittenType)=>{
 if(/compare|distinguish|difference/i.test(q.prompt))return 'Compare the two sides on the same criteria. Pair each difference rather than listing unrelated facts.';
 if(/explain|why|how|reason/i.test(q.prompt))return 'Give the point, then show how it answers the question. Use the case detail or a relevant example to support it.';
 if(/state|name|identify|mention/i.test(q.prompt))return 'Answer the exact command first. Give distinct points and add only the detail the question asks for.';
 return 'Address each part of the question separately. State the idea in your own words, then add a reason or example where relevant.';
};

export default function WrittenDrill({q,done}:{q:WrittenType,done:(n:number,self?:boolean)=>void}){
 const [draft,setDraft]=useState(''),[review,setReview]=useState<MatchKind[][]|null>(null),[reveal,setReveal]=useState(false),[ticks,setTicks]=useState<Record<string,boolean>>({}),[saved,setSaved]=useState(false);
 const words=blueprint.notebookWords[String(q.marks) as keyof typeof blueprint.notebookWords];
 const nWords=draft.trim().split(/\s+/).filter(Boolean).length;
 const entry=bank.questions[q.id];
 const likely=review?.flat().filter(v=>v==='likely').length??0;
 const candidates=q.groups.reduce((n,g)=>n+g.points.length,0),score=selfScore(q,ticks);
 return <div className="stack written-drill">
  <p className="eyebrow">{q.marks} {q.marks===1?'mark':'marks'} {words?'· up to '+words+' words':''}</p>
  <h2>{q.prompt}</h2>
  <form className="answer-pad" onSubmit={e=>{e.preventDefault();if(draft.trim())setReview(checkAnswer(q,draft,entry));}}>
   <label><strong>Type your answer</strong><textarea rows={4} maxLength={6000} value={draft} onChange={e=>{setDraft(e.target.value);setReview(null);}} placeholder="Write in your own words…"/></label>
   <div className="answer-tools"><span>{nWords} {nWords===1?'word':'words'}{words?' · '+words+' suggested maximum':''}</span><button type="submit" className="primary" disabled={!draft.trim()}>Check key points</button></div>
   <small>Checked on this device. Your answer text isn’t saved or uploaded.</small>
  </form>
  {review&&<div className="feedback answer-report appear-in" role="status">
   <strong>{likely} of {candidates} possible points spotted</strong>
   <p>This is a practice check, not CBSE marks. The points can include alternatives, and paraphrases may be missed.</p>
   {q.groups.map((g,i)=><div key={i}><h3>{g.label} <small>· max {g.cap}</small></h3><ul>{g.points.map((p,j)=><li key={j}><span className={'answer-state '+review[i][j]}>{verdicts[review[i][j]]}</span><span>{p.text}</span></li>)}</ul></div>)}
  </div>}
  <button type="button" className="answer-show" aria-expanded={reveal} onClick={()=>setReveal(r=>!r)}>{reveal?'Hide solution':'View solution & marking points'}</button>
  {reveal&&<>
   <div className="feedback answer-solution appear-in">
    <h3>Model answer</h3><p className="answer-model">{q.model}</p>
    <h3>How to build the answer</h3><p>{styleTip(q)}</p>
    {entry?.steps?.length>0?<ol>{entry.steps.map((step,i)=><li key={i}>{step}</li>)}</ol>:null}
    {q.evidence&&<p><b>Evidence:</b> {q.evidence}</p>}
   </div>
   <div className="rubric">{q.groups.map((g,i)=><fieldset key={i}><legend>{g.label} · max {g.cap}</legend>{g.points.map((p,j)=><label key={j}><input type="checkbox" checked={!!ticks[i+':'+j]} onChange={e=>{setSaved(false);setTicks(t=>({...t,[i+':'+j]:e.target.checked}));}}/><span>{p.text} <small>({p.marks})</small></span></label>)}</fieldset>)}</div>
   <p><strong>{score} / {q.marks} · Self-assessed</strong> · Credit equivalent wording. Only count alternatives up to the group limit.</p>
   <button className="primary" onClick={()=>{done(score/q.marks,true);setSaved(true);}}>{saved?'Self-check saved':'Save self-check score'}</button>
  </>}
 </div>;
}
