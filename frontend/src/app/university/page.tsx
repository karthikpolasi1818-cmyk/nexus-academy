"use client";
import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {branches,choiceOrder,evaluate,keyFor,levels,planFor,tasksFor,type Level} from "../../lib/university";
import {recommended,resourceHref} from "../../lib/resources";
type RecordData={done:number[],evidence:string,answer:number|null,checked:boolean,daysDone:number[],days:number,hours:number};
const initial:RecordData={done:[],evidence:"",answer:null,checked:false,daysDone:[],days:7,hours:2};
const storageKey="nexus-university-practice-v1";
const panel="rounded-2xl border border-slate-700 bg-[#101828] p-5 md:p-6";
const field="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100";
const link="inline-flex items-center rounded-lg border border-cyan-400/30 px-3 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-400/10";
function validRecord(v:unknown):v is RecordData{
 if(!v||typeof v!=="object")return false;
 const x=v as RecordData;
 return Array.isArray(x.done)&&x.done.every(Number.isInteger)&&typeof x.evidence==="string"&&x.evidence.length<=10000&&[null,0,1,2].includes(x.answer)&&typeof x.checked==="boolean"&&Array.isArray(x.daysDone)&&x.daysDone.every(Number.isInteger)&&Number.isInteger(x.days)&&x.days>=3&&x.days<=90&&Number.isFinite(x.hours)&&x.hours>=0.5&&x.hours<=8;
}
export default function University(){
 const [name,setName]=useState(branches[0].name),[subject,setSubject]=useState(branches[0].subjects[0]),[custom,setCustom]=useState(""),[level,setLevel]=useState<Level>("Foundation"),[search,setSearch]=useState("");
 const [records,setRecords]=useState<Record<string,RecordData>>({}),[ready,setReady]=useState(false),[warning,setWarning]=useState("");
 const [view,setView]=useState<"Practice"|"Plan"|"Resources">("Practice");
 useEffect(()=>{
  const p=new URLSearchParams(window.location.search),s=p.get("course"),d=p.get("department");
  const b=branches.find(x=>x.name===d)||branches.find(x=>s&&x.subjects.includes(s));
  if(b){setName(b.name);setSubject(b.subjects.includes(s??"")?s!:b.subjects[0]);if(s&&!b.subjects.includes(s))setCustom(s.slice(0,120));}
  try{const raw:unknown=JSON.parse(localStorage.getItem(storageKey)??"{}");if(raw&&typeof raw==="object"){const entries=Object.entries(raw).filter(([k,v])=>k.length<400&&validRecord(v));setRecords(Object.fromEntries(entries));}}catch{setWarning("Your saved records could not be loaded.");}setReady(true);
 },[]);
 useEffect(()=>{if(ready)try{localStorage.setItem(storageKey,JSON.stringify(records));}catch{setWarning("Browser storage is unavailable or full. Export your evidence before leaving.");}},[records,ready]);
 const branch=branches.find(b=>b.name===name)??branches[0],topic=custom.trim()||subject,key=keyFor(name,topic,level),record=records[key]??initial;
 const update=(part:Partial<RecordData>)=>setRecords(old=>({...old,[key]:{...(old[key]??initial),...part}}));
 const tasks=tasksFor(branch,topic,level),plan=planFor(topic,record.days,record.hours),resources=recommended(branch.department,topic),order=choiceOrder(branch.name);
 const matches=useMemo(()=>branches.filter(b=>[b.name,b.title,...b.subjects].join(" ").toLowerCase().includes(search.trim().toLowerCase())),[search]);
 const completed=tasks.filter((_,i)=>record.done.includes(i)).length;
 const savedCount=Object.values(records).filter(r=>r.checked&&evaluate(r.answer??-1)).length;
 function toggleTask(i:number){update({done:record.done.includes(i)?record.done.filter(x=>x!==i):[...record.done,i]});}
 function exportEvidence(){
  const data={branch:name,subject:topic,level,case:branch.case,project:tasks.map((task,i)=>({task,selfReportedComplete:record.done.includes(i)})),evidence:record.evidence,knowledgeCheck:record.checked?{answer:record.answer===null?null:branch.choices[record.answer],correct:evaluate(record.answer??-1)}:null,studyPlan:plan.map(day=>({...day,selfReportedComplete:record.daysDone.includes(day.day)})),disclaimer:"Self-reported learning portfolio. Not an accredited certificate or professional qualification."};
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="nexus-learning-portfolio.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 return <main className="min-h-screen bg-[#080d18] px-4 py-8 text-slate-100 md:px-8">
 <div className="mx-auto max-w-7xl space-y-5">
 <section className={panel+" bg-gradient-to-br from-[#15334b] via-[#101828] to-[#101828]"}>
 <p className="text-xs font-semibold tracking-widest text-cyan-300">NEXUS ACADEMY / LEARNING &amp; PRACTICE</p>
 <h1 style={{fontSize:"clamp(2rem,4.5vw,3.5rem)",margin:"12px 0"}}>Learn by doing. In every discipline.</h1>
 <p className="max-w-3xl text-slate-300">Choose a branch and course, complete a practical case, create project evidence and build your study plan. No account required for this workspace.</p>
 <div className="mt-5 flex flex-wrap gap-2"><Link className={link} href={"/live-labs?"+new URLSearchParams({branch:name,course:topic})}>Live Labs</Link><Link className={link} href="/resources">Practice platforms</Link><Link className={link} href="/experience/advanced">Skills Studio</Link><Link className={link} href="/">Course explorer & AI professor</Link></div>
 </section>
 <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
 {[[branches.length,"Discipline workspaces"],[branches.reduce((n,b)=>n+b.subjects.length,0),"Subject entries"],[completed+"/"+tasks.length,"Current project tasks"],[savedCount,"Saved passed knowledge checks"]].map(([n,l])=><div key={l} className={panel}><p className="text-sm text-slate-400">{l}</p><p className="mt-2 text-2xl font-bold text-cyan-300">{n}</p></div>)}
 </div>
 {warning&&<p role="alert" className="text-amber-300">{warning}</p>}
 <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
 <aside className={panel+" self-start"}>
 <h2 style={{fontSize:"1.25rem"}}>Disciplines</h2>
 <input className={field+" mt-3"} placeholder="Search any branch or subject" aria-label="Search subjects" value={search} onChange={e=>setSearch(e.target.value)}/>
 <p className="my-2 text-xs text-slate-400">{matches.length} matches</p>
 <div className="max-h-[65vh] overflow-auto space-y-2">{matches.map(b=><button key={b.name} aria-pressed={name===b.name} className={"w-full text-left "+(name===b.name?"border-cyan-300 text-cyan-300":"")} onClick={()=>{setName(b.name);setSubject(b.subjects[0]);setCustom("");setView("Practice");}}>{b.name}</button>)}</div>
 </aside>
 <div className="space-y-5">
 <section className={panel}>
 <div className="text-xs font-semibold uppercase tracking-widest text-cyan-300">{branch.name}</div>
 <div className="mt-4 grid gap-3 md:grid-cols-2">
 <label>Course<select style={{width:"100%"}} className={field} value={subject} onChange={e=>{setSubject(e.target.value);setCustom("");}}>{branch.subjects.map((s,i)=><option key={i} value={s}>{s}</option>)}</select></label>
 <label>Custom topic (optional)<input className={field} maxLength={120} placeholder="Enter a topic within this branch" value={custom} onChange={e=>setCustom(e.target.value)}/></label>
 </div>
 <div className="mt-4 flex flex-wrap gap-2">{levels.map(l=><button key={l} aria-pressed={level===l} onClick={()=>setLevel(l)} className={level===l?"border-cyan-300 text-cyan-300":""}>{l}</button>)}</div>
 <div className="mt-4 flex flex-wrap gap-2">{(["Practice","Plan","Resources"] as const).map(v=><button key={v} aria-pressed={view===v} onClick={()=>setView(v)} className={v===view?"border-cyan-300 text-cyan-300":""}>{v}</button>)}</div>
 </section>
 {view==="Practice"&&<>
 <section className={panel}>
 <div className="text-xs text-slate-400">BRANCH CASE STUDY · EDUCATIONAL SCENARIO</div>
 <h2 className="mt-2">{branch.title}</h2><p className="mt-3">{branch.case}</p>
 <h3 className="mt-5">Knowledge check</h3>
 <div className="space-y-2">{order.map(i=><button key={i} disabled={record.checked||!ready} aria-pressed={record.answer===i} className={"w-full text-left "+(record.answer===i?"border-cyan-300 text-cyan-300":"")} onClick={()=>update({answer:i})}>{branch.choices[i]}</button>)}</div>
 <div className="mt-3 flex flex-wrap gap-2"><button disabled={record.answer===null||record.checked||!ready} onClick={()=>update({checked:true})}>Check answer</button><button disabled={!ready} onClick={()=>update({checked:false,answer:null})}>Retry</button></div>
 {record.checked&&<div role="status" className={"mt-4 rounded-xl border p-3 "+(evaluate(record.answer??-1)?"border-emerald-700":"border-amber-700")}><strong>{evaluate(record.answer??-1)?"Correct":"Review this concept"}</strong><p>{branch.explanation}</p></div>}
 </section>
 <section className={panel}><h2>Project evidence</h2><p className="text-sm text-slate-400">Apply this branch case to {topic}. Checklist completion is self-reported, not an automatically graded lab.</p>
 <div className="my-4 h-2 overflow-hidden rounded-full bg-slate-700"><div className="h-full bg-cyan-400" style={{width:(100*completed/tasks.length)+"%"}}/></div>
 <div className="space-y-3">{tasks.map((task,i)=><label key={i} className="flex items-start gap-3 rounded-lg border border-slate-700 p-3 text-sm text-slate-200"><input style={{width:"auto",marginTop:4}} type="checkbox" disabled={!ready} checked={record.done.includes(i)} onChange={()=>toggleTask(i)}/>{task}</label>)}</div>
 <label className="mt-4">Your method, findings and evidence (no private or sensitive information)<textarea maxLength={10000} rows={6} className={field} disabled={!ready} value={record.evidence} onChange={e=>update({evidence:e.target.value})} placeholder="Describe your work, results, limitations and what you would improve."/></label><button disabled={!ready} onClick={exportEvidence}>Export learning portfolio</button>
 </section></>}
 {view==="Plan"&&<section className={panel}><h2>Personal study plan</h2><p className="text-sm text-slate-400">A reusable activity schedule for {topic}, not a complete subject-specific curriculum.</p>
 <div className="mt-4 grid gap-3 md:grid-cols-2"><label>Days<select style={{width:"100%"}} className={field} value={record.days} onChange={e=>update({days:Number(e.target.value),daysDone:[]})}>{[3,7,14,30,60,90].map(d=><option key={d}>{d}</option>)}</select></label><label>Hours per day<select style={{width:"100%"}} className={field} value={record.hours} onChange={e=>update({hours:Number(e.target.value)})}>{[0.5,1,2,3,4,6,8].map(h=><option key={h}>{h}</option>)}</select></label></div>
 <p className="my-4 text-cyan-300">{record.daysDone.filter(d=>d>0&&d<=plan.length).length}/{plan.length} days completed · {record.days*record.hours} planned hours</p>
 <div className="space-y-2">{plan.map(d=><label key={d.day} className="flex gap-3 rounded-lg border border-slate-700 p-3"><input style={{width:"auto"}} type="checkbox" disabled={!ready} checked={record.daysDone.includes(d.day)} onChange={()=>update({daysDone:record.daysDone.includes(d.day)?record.daysDone.filter(x=>x!==d.day):[...record.daysDone,d.day]})}/><span><strong>Day {d.day} · {d.hours}h</strong><span className="block text-slate-300">{d.task}</span></span></label>)}</div>
 </section>}
 {view==="Resources"&&<section className={panel}><h2>Practice resources for {topic}</h2><div className="mt-4 grid gap-3 md:grid-cols-2">{resources.map(r=><a key={r.id} className="block rounded-xl border border-slate-700 p-4 hover:border-cyan-300" href={r.url} target="_blank" rel="noopener noreferrer"><strong className="text-cyan-300">{r.name} ↗</strong><p className="text-sm text-slate-300">{r.description}</p></a>)}</div><Link className={link+" mt-4"} href={resourceHref(branch.department,topic)}>Browse full resource hub</Link></section>}
 <section className={panel}><h2 style={{fontSize:"1.25rem"}}>Continue learning</h2><div className="mt-3 flex flex-wrap gap-2"><Link href={"/notes?subject="+encodeURIComponent(topic)} className={link}>Knowledge Library</Link><Link href="/learning-v2" className={link}>Learning Studio</Link><Link href="/exam-prep" className={link}>Exam Prep</Link><Link href="/global-exams" className={link}>Global exams</Link><Link href="/ultimate" className={link}>Student workspace</Link><Link href="/studio35" className={link}>Document intelligence</Link></div><p className="mt-3 text-xs text-slate-400">Existing modules retain their own authentication, availability and backend requirements. External resources may require accounts or fees.</p></section>
 </div></div>
 <p className="pb-20 text-xs text-slate-400">Progress is stored in this browser only. Cases are educational and fictional; they are not professional licenses, official examinations or clinical/engineering instructions. Specialist labs link to existing or external tools; they are not embedded simulators.</p>
 </div></main>;
}
