import {useRef,useState,type PointerEvent} from 'react';
import {asset,mapPack} from './content';
import {mapScore,type MapType,type XY} from './model';
const clean=(x:string)=>x.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
export default function MapDrill({item,done,choices}:{item:MapType,done:(score:number)=>void,choices:MapType[]}){
 const m=mapPack!;
 const [mode,setMode]=useState<'identify'|'locate'|'text'>(item.mode==='identify'?'identify':'locate'),[pin,setPin]=useState<XY>(),[guess,setGuess]=useState(''),[checked,setChecked]=useState<boolean|null>(null),[view,setView]=useState({x:0,y:0,z:1});
 const svg=useRef<SVGSVGElement>(null),points=useRef(new Map<number,XY>()),started=useRef<XY|null>(null),moved=useRef(false);
 const update=(f:(v:typeof view)=>typeof view)=>setView(v=>{const t=f(v);const z=Math.max(1,Math.min(7,t.z));return {z,x:Math.max(0,Math.min(m.width-m.width/z,t.x)),y:Math.max(0,Math.min(m.height-m.height/z,t.y))}});
 const zoom=(factor:number)=>update(v=>{const z=Math.max(1,Math.min(7,v.z*factor));return {z,x:v.x+m.width/v.z/2-m.width/z/2,y:v.y+m.height/v.z/2-m.height/z/2}});
 function down(e:PointerEvent<SVGSVGElement>){e.currentTarget.setPointerCapture(e.pointerId);if(!points.current.size){started.current={x:e.clientX,y:e.clientY};moved.current=false;}else moved.current=true;points.current.set(e.pointerId,{x:e.clientX,y:e.clientY});}
 function move(e:PointerEvent<SVGSVGElement>){const prev=points.current.get(e.pointerId);if(!prev)return;const p={x:e.clientX,y:e.clientY};const other=[...points.current].find(([id])=>id!==e.pointerId)?.[1];points.current.set(e.pointerId,p);if(other){const oldD=Math.hypot(other.x-prev.x,other.y-prev.y),newD=Math.hypot(other.x-p.x,other.y-p.y);if(oldD>5)zoom(newD/oldD);return;}if(started.current&&Math.hypot(p.x-started.current.x,p.y-started.current.y)>5)moved.current=true;if(moved.current){const r=e.currentTarget.getBoundingClientRect();update(v=>({...v,x:v.x-(p.x-prev.x)*m.width/r.width/v.z,y:v.y-(p.y-prev.y)*m.height/r.height/v.z}));}}
 function up(e:PointerEvent<SVGSVGElement>){points.current.delete(e.pointerId);if(e.type==='pointercancel'||moved.current||mode!=='locate'||checked!==null||!svg.current)return;const matrix=svg.current.getScreenCTM();if(!matrix)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());if(p.x>=0&&p.x<=m.width&&p.y>=0&&p.y<=m.height)setPin({x:p.x,y:p.y});}
 const alternatives=[item,...choices.filter(x=>x.id!==item.id&&x.name!==item.name).sort((a,b)=>Number(b.category===item.category)-Number(a.category===item.category)).slice(0,3)].filter((x,i,a)=>a.findIndex(y=>y.name===x.name)===i).sort((a,b)=>a.name.localeCompare(b.name));
 const change=(v:typeof mode)=>{setMode(v);setPin(undefined);setGuess('');setChecked(null);setView({x:0,y:0,z:1});};
 const radius=Math.max(m.width,m.height)*0.009/view.z;
 return <div className="stack">
   <div className="chips"><button onClick={()=>change('locate')} disabled={item.mode==='identify'} className={mode==='locate'?'selected':''}>Locate</button><button onClick={()=>change('identify')} disabled={item.mode==='locate'} className={mode==='identify'?'selected':''}>Identify</button><button onClick={()=>change('text')} className={mode==='text'?'selected':''}>Text practice</button></div>
   <h2>{mode==='locate'?('Locate: '+item.name):mode==='identify'?'Name the marked feature':'Recall a syllabus feature'}</h2>
   {mode==='text'&&<><p>Which {item.category.toLowerCase()} is listed for this drill? Use the clue, then reveal the answer.</p><p>{item.note||('Chapter: '+item.chapter+'. Think of an example and name it before revealing.')}</p></>}
   {mode!=='text'&&<><div className="map-tools"><button onClick={()=>zoom(1/1.4)} aria-label="Zoom out">−</button><button onClick={()=>zoom(1.4)} aria-label="Zoom in">+</button><button onClick={()=>setView({x:0,y:0,z:1})}>Reset</button><a href={asset(m.asset)} target="_blank" rel="noreferrer">Blank map</a></div><svg ref={svg} className="map" role="img" aria-label={mode==='locate'?'India map for pin placement':'India map with a marked feature'} style={{aspectRatio:m.width+'/'+m.height}} viewBox={`${view.x} ${view.y} ${m.width/view.z} ${m.height/view.z}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
    <image href={asset(m.asset)} width={m.width} height={m.height} />
    {checked!==null&&item.regions?.map((poly,i)=><polygon key={i} points={poly.map(p=>p.x+','+p.y).join(' ')} fill="#18a36555" stroke="#087643"/>)}
    {(checked!==null?item.targets:mode==='identify'?item.targets.slice(0,1):[]).map((p,i)=><circle key={i} cx={p.x} cy={p.y} r={radius} fill="#168354" stroke="white" strokeWidth={radius/4}/>)}
    {pin&&<circle cx={pin.x} cy={pin.y} r={radius} fill="#a54832" stroke="white" strokeWidth={radius/4}/>}
    </svg></>}
   {mode==='identify'&&<div className="options">{alternatives.map(a=><button key={a.id} className={guess===a.name?'selected':''} disabled={checked!==null} onClick={()=>setGuess(a.name)}>{a.name}</button>)}</div>}
   {checked===null?<button className="primary" disabled={mode==='locate'?!pin:mode==='identify'?!guess:false} onClick={()=>{if(mode==='text'){setChecked(true);return;}const ok=mode==='locate'?mapScore(item,pin!):clean(guess)===clean(item.name);setChecked(ok);done(ok?1:0);}}>{mode==='text'?'Reveal answer':'Check answer'}</button>:<div className="feedback" role="status"><strong>{mode==='text'?item.name:checked?'Correct · '+item.name:'Review · '+item.name}</strong>{item.note&&<p>{item.note}</p>}{mode==='text'&&<div className="chips"><button onClick={()=>done(0)}>Missed it</button><button onClick={()=>done(1)}>Got it</button></div>}</div>}
 </div>
}
