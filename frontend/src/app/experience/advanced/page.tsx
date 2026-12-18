"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import FoundationStudio from "./FoundationStudio";
import {challenges,tracks,difficulties,type Challenge} from "./challenges";
import {runCode,type RunResult} from "./runner";
type Entry={id:string;score:number;date:string;seconds:number};
type RecordSet={history:Entry[];drafts:Record<string,string>;evidence:Record<string,string>;checks:Record<string,number[]>};
const KEY="nexus-skills-pro-v1";
const empty:RecordSet={history:[],drafts:{},evidence:{},checks:{}};
const panel="rounded-2xl border border-slate-700/80 bg-slate-900/85 p-5";
const btn="rounded-lg border border-slate-600 px-3 py-2 text-sm font-medium hover:border-cyan-300 disabled:opacity-40";
const primary="rounded-lg bg-cyan-300 text-slate-950 font-semibold px-4 py-2 hover:bg-cyan-200 disabled:opacity-40";
const field="rounded-lg border border-slate-600 bg-slate-950 p-3 text-slate-100 w-full";
const diffColor:Record<string,string>={Foundation:"text-emerald-300",Intermediate:"text-cyan-300",Advanced:"text-amber-300",Expert:"text-fuchsia-300"};
function sanitize(raw:unknown):RecordSet{
 if(!raw||typeof raw!=="object")return empty;
 const r=raw as Partial<RecordSet>;
 const ids=new Set(challenges.map(c=>c.id));
 const strings=(x:unknown)=>x&&typeof x==="object"&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).filter(([k,v])=>ids.has(k)&&typeof v==="string").map(([k,v])=>[k,(v as string).slice(0,16000)])):{};
 return {history:Array.isArray(r.history)?r.history.filter(x=>x&&ids.has(x.id)&&Number.isFinite(x.score)&&x.score>=0&&x.score<=100&&Number.isFinite(x.seconds)&&x.seconds>=0&&typeof x.date==="string").slice(-1000):[],drafts:strings(r.drafts),evidence:strings(r.evidence),checks:r.checks&&typeof r.checks==="object"?Object.fromEntries(Object.entries(r.checks).filter(([k,v])=>ids.has(k)&&Array.isArray(v)).map(([k,v])=>[k,[...new Set(v.filter(n=>Number.isInteger(n)&&n>=0&&n<10))]])):{}};
}
export default function SkillsStudio(){
 const [mode,setMode]=useState<"pro"|"foundation">("pro");
 return mode==="foundation"?<><div className="mx-auto max-w-7xl p-4"><button className={primary} onClick={()=>setMode("pro")}>← Software engineering challenges</button></div><FoundationStudio/></>:<ProStudio foundation={()=>setMode("foundation")}/>;
}
function ProStudio({foundation}:{foundation:()=>void}){
 const [records,setRecords]=useState<RecordSet>(empty),[ready,setReady]=useState(false),[storageError,setStorageError]=useState("");
 const [track,setTrack]=useState("All tracks"),[difficulty,setDifficulty]=useState("All levels"),[kind,setKind]=useState("All challenge types"),[search,setSearch]=useState("");
 const [active,setActive]=useState(challenges[0].id),[choice,setChoice]=useState<number|null>(null),[revealed,setRevealed]=useState(false),[hint,setHint]=useState(false);
 const [result,setResult]=useState<RunResult|null>(null),[busy,setBusy]=useState(false),[start,setStart]=useState<number|null>(null),[elapsed,setElapsed]=useState(0);
 const generation=useRef(0);
 const c=challenges.find(x=>x.id===active)||challenges[0];
 const draft=records.drafts[c.id]??(c.kind==="coding"?c.starter:"");
 const evidence=records.evidence[c.id]??"";
 const checks=records.checks[c.id]??[];
 const best=useMemo(()=>{const m=new Map<string,number>();for(const h of records.history)m.set(h.id,Math.max(m.get(h.id)??0,h.score));return m;},[records.history]);
 const graded=challenges.filter(x=>x.kind!=="project");
 const passed=graded.filter(x=>best.get(x.id)===100).length;
 const avg=records.history.length?Math.round(records.history.reduce((n,x)=>n+x.score,0)/records.history.length):null;
 const projectsDone=challenges.filter(x=>x.kind==="project"&&(records.checks[x.id]?.length??0)===x.deliverables.length&&Boolean(records.evidence[x.id]?.trim())).length;
 const filtered=challenges.filter(x=>(track==="All tracks"||x.track===track)&&(difficulty==="All levels"||x.difficulty===difficulty)&&(kind==="All challenge types"||x.kind===kind)&&(`${x.title} ${x.track} ${x.brief}`).toLowerCase().includes(search.toLowerCase()));
 const recommendation=filtered.filter(x=>x.kind!=="project"&&best.get(x.id)!==100).sort((a,b)=>difficulties.indexOf(a.difficulty)-difficulties.indexOf(b.difficulty))[0];
 useEffect(()=>{try{const raw=localStorage.getItem(KEY);if(raw)setRecords(sanitize(JSON.parse(raw)));}catch{setStorageError("Could not load browser progress.");}finally{setReady(true);}},[]);
 useEffect(()=>{if(ready)try{localStorage.setItem(KEY,JSON.stringify(records));}catch{setStorageError("Browser storage unavailable. Export your portfolio before leaving.");}},[ready,records]);
 useEffect(()=>{if(start===null)return;const t=setInterval(()=>setElapsed(Math.floor((Date.now()-start)/1000)),500);return()=>clearInterval(t);},[start]);
 useEffect(()=>()=>{generation.current+=1;},[]);
 function select(next:Challenge){generation.current+=1;setActive(next.id);setChoice(null);setRevealed(false);setHint(false);setResult(null);setBusy(false);setStart(null);setElapsed(0);}
 function updateDraft(v:string){setRecords(r=>({...r,drafts:{...r.drafts,[c.id]:v}}));setResult(null);}
 function begin(){setStart(Date.now());setElapsed(0);}
 function register(score:number,started:number|null=start){setRecords(r=>({...r,history:[...r.history,{id:c.id,score,date:new Date().toISOString(),seconds:started?Math.max(0,Math.floor((Date.now()-started)/1000)):elapsed}].slice(-1000)}));}
 async function execute(){if(c.kind!=="coding"||busy)return;const job=++generation.current;const started=start??Date.now();if(start===null)setStart(started);setBusy(true);setResult(null);try{const r=await runCode(draft,c.tests);if(job!==generation.current)return;setResult(r);register(r.error?0:Math.round(100*r.cases.filter(x=>x.passed).length/c.tests.length),started);setStart(null);setElapsed(Math.floor((Date.now()-started)/1000));}catch{if(job===generation.current)setResult({cases:[],error:"Browser runner could not start. Please retry."});}finally{if(job===generation.current)setBusy(false);}}
 function submitDecision(){if(c.kind!=="scenario"||choice===null||revealed)return;setRevealed(true);register(choice===c.answer?100:0);setStart(null);}
 function download(){const report={format:"Nexus Skills Studio practice portfolio",exportedAt:new Date().toISOString(),history:records.history,projects:records.evidence,checklists:records.checks,code:records.drafts,notice:"Self-directed browser practice; client-side grades and project checklists are not certified."};const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="nexus-skills-portfolio.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 return <main className="min-h-screen bg-[#070d19] text-slate-100 px-4 py-8 md:px-8">
 <div className="max-w-[1500px] mx-auto space-y-5">
 <header className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-900 via-[#12263c] to-slate-950 p-6 md:p-9">
 <div className="flex flex-wrap justify-between gap-4 items-start"><div><p className="text-xs uppercase tracking-[.23em] text-cyan-300 font-semibold">Nexus Academy / Practice</p><h1 className="text-3xl md:text-5xl font-bold tracking-tight mt-2">Skills Studio</h1><p className="text-slate-300 mt-3 max-w-3xl">Solve code, diagnose production failures and build evidence of your engineering skills. Practice from fundamentals through expert-level system design.</p></div><div className="flex gap-2 flex-wrap"><a href="/experience" className={btn}>Overview</a><button className={btn} onClick={foundation}>40 foundational labs</button><button className={primary} onClick={download}>Export portfolio</button></div></div>
 </header>
 <section className="grid grid-cols-2 md:grid-cols-4 gap-3">{[["Engineering challenges",challenges.length],["Graded challenges passed",passed+"/"+graded.length],["Mean attempt score",avg===null?"—":avg+"%"],["Projects self-reviewed",projectsDone]].map(([k,v])=><div key={k} className={panel}><p className="text-sm text-slate-400">{k}</p><p className="text-2xl md:text-3xl font-semibold text-cyan-300 mt-1">{v}</p></div>)}</section>
 {storageError&&<p role="alert" className="text-amber-300">{storageError}</p>}
 <section className="grid gap-4 lg:grid-cols-[330px_minmax(0,1fr)]">
 <aside className={panel+" min-w-0"}><h2 className="font-semibold text-lg mb-3">Challenge catalogue</h2><div className="space-y-2"><input className={field} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search challenges" aria-label="Search challenges"/>
 <select aria-label="Track" className={field} value={track} onChange={e=>setTrack(e.target.value)}>{["All tracks",...tracks].map(x=><option key={x}>{x}</option>)}</select>
 <div className="grid grid-cols-2 gap-2"><select aria-label="Difficulty" className={field} value={difficulty} onChange={e=>setDifficulty(e.target.value)}>{["All levels",...difficulties].map(x=><option key={x}>{x}</option>)}</select><select aria-label="Challenge type" className={field} value={kind} onChange={e=>setKind(e.target.value)}>{["All challenge types","coding","scenario","project"].map(x=><option key={x} value={x}>{x==="All challenge types"?"All types":x}</option>)}</select></div></div>
 <p className="mt-3 text-xs text-slate-400">{filtered.length} matching challenges</p>{recommendation&&<button className={primary+" w-full mt-3"} onClick={()=>select(recommendation)} disabled={busy}>Next recommended drill</button>}
 <div className="mt-3 max-h-[710px] overflow-y-auto space-y-2 pr-1">{filtered.map(x=><button key={x.id} className={"w-full text-left rounded-xl p-3 border transition "+(x.id===active?"border-cyan-300 bg-cyan-400/10":"border-slate-700 hover:border-slate-400")} onClick={()=>select(x)} disabled={busy}><span className="flex justify-between gap-2 text-xs text-slate-400"><span>{x.track}</span><span className={diffColor[x.difficulty]}>{x.difficulty}</span></span><span className="block font-semibold mt-1">{x.title}</span><span className="flex justify-between text-xs text-slate-400 mt-1"><span>{x.kind} · ~{x.minutes}m</span><span>{best.has(x.id)?(best.get(x.id)===100?"Passed":best.get(x.id)+"%"):""}</span></span></button>)}{!filtered.length&&<p className="text-slate-400 text-sm">No challenges match these filters.</p>}</div>
 </aside>
 <div className="min-w-0 space-y-4">
 <section className={panel}><div className="flex justify-between items-start flex-wrap gap-3"><div><p className="text-xs tracking-widest uppercase text-cyan-300">{c.track} · {c.kind}</p><h2 className="text-2xl font-bold mt-1">{c.title}</h2></div><span className={diffColor[c.difficulty]+" rounded-full border border-slate-600 bg-slate-950 px-3 py-1 text-sm"}>{c.difficulty} · ~{c.minutes} min</span></div><p className="mt-4 leading-relaxed text-slate-200">{c.brief}</p>
 <div className="flex items-center gap-3 flex-wrap mt-4"><button className={btn} disabled={start!==null||busy} onClick={begin}>{start?"Timer running":"Start practice timer"}</button><span className="font-mono text-cyan-300">{Math.floor(elapsed/60)}:{String(elapsed%60).padStart(2,"0")}</span><button className={btn} onClick={()=>setHint(v=>!v)}>{hint?"Hide hint":"Show hint"}</button></div>{hint&&<p className="mt-3 rounded-lg bg-slate-950 p-3 text-sm text-slate-300">{c.hint}</p>}
 </section>
 {c.kind==="coding"&&<section className={panel+" space-y-4"}><div className="flex items-center justify-between gap-2 flex-wrap"><h3 className="font-semibold text-lg">JavaScript code editor</h3><span className="text-xs text-slate-400">Implement solve(input) · {c.tests.length} test cases</span></div>
 <textarea spellCheck={false} aria-label="JavaScript solution" className={field+" font-mono text-sm leading-6 min-h-[260px] resize-y"} maxLength={16000} value={draft} onChange={e=>updateDraft(e.target.value)} disabled={busy}/>
 <div className="flex gap-2 flex-wrap"><button className={primary} disabled={busy||!ready} onClick={execute}>{busy?"Running tests…":"Run tests & grade"}</button><button className={btn} disabled={busy} onClick={()=>updateDraft(c.starter)}>Reset starter</button></div>
 <details className="rounded-lg bg-slate-950 p-3"><summary className="cursor-pointer font-medium">Example input and expected output</summary><div className="mt-3 grid sm:grid-cols-2 gap-3"><pre className="overflow-auto whitespace-pre-wrap break-all text-xs">{JSON.stringify(c.tests[0].input,null,2)}</pre><pre className="overflow-auto whitespace-pre-wrap break-all text-xs text-cyan-300">{JSON.stringify(c.tests[0].expected,null,2)}</pre></div></details>
 {result&&<div aria-live="polite" className="space-y-2"><p className="font-semibold">Test results: {result.cases.filter(t=>t.passed).length}/{c.tests.length}</p>{result.error&&<p role="alert" className="text-red-300">{result.error}</p>}{result.cases.map((t,i)=><div key={i} className="rounded-lg border border-slate-700 bg-slate-950 p-3"><div className="flex justify-between gap-2"><span>{t.name}</span><span className={t.passed?"text-emerald-300":"text-red-300"}>{t.passed?"PASS":"FAIL"}</span></div>{!t.passed&&<p className="mt-2 text-sm whitespace-pre-wrap break-all text-slate-300">{t.error||`Expected: ${t.expected}\nActual: ${t.actual}`}</p>}</div>)}{result.cases.length===c.tests.length&&result.cases.every(x=>x.passed)&&<p className="text-emerald-300">{c.explanation}</p>}</div>}
 <p className="text-xs text-slate-400">Browser-only runner, 3-second execution budget; no server code execution. Tests and grades are inspectable client-side. Do not enter secrets or untrusted third-party code.</p></section>}
 {c.kind==="scenario"&&<section className={panel+" space-y-3"}><h3 className="font-semibold text-lg">Incident evidence</h3><pre className="bg-slate-950 border border-slate-700 rounded-lg p-4 whitespace-pre-wrap break-words text-sm font-mono">{c.artifact}</pre><h3 className="font-semibold">Choose the best corrective action</h3>{c.options.map((o,i)=><button key={i} disabled={revealed} onClick={()=>setChoice(i)} className={"w-full text-left border rounded-lg p-3 "+(revealed&&i===c.answer?"border-emerald-400 bg-emerald-900/30":choice===i?"border-cyan-300 bg-cyan-900/30":"border-slate-700")}>{String.fromCharCode(65+i)}. {o}</button>)}<button className={primary} disabled={choice===null||revealed||!ready} onClick={submitDecision}>Submit decision</button>{revealed&&<div role="status" className="rounded-lg bg-slate-950 p-4"><p className={choice===c.answer?"text-emerald-300":"text-amber-300"}>{choice===c.answer?"Correct decision":"Review your decision"}</p><p className="mt-2">{c.explanation}</p><button className={btn+" mt-3"} onClick={()=>{setRevealed(false);setChoice(null);}}>Retry scenario</button></div>}</section>}
 {c.kind==="project"&&<section className={panel+" space-y-4"}><h3 className="font-semibold text-lg">Project deliverables</h3><p className="text-slate-400 text-sm">Self-review checklist, not automatically graded. Build locally and record what you actually tested.</p>{c.deliverables.map((x,i)=><label key={i} className="flex gap-3 items-start rounded-lg border border-slate-700 p-3"><input type="checkbox" className="mt-1 accent-cyan-300" checked={checks.includes(i)} onChange={e=>setRecords(r=>({...r,checks:{...r.checks,[c.id]:e.target.checked?[...checks,i]:checks.filter(v=>v!==i)}}))}/><span>{x}</span></label>)}<label className="block">Evidence, commands, tests and repository URL<textarea className={field+" mt-2 min-h-36"} maxLength={16000} value={evidence} onChange={e=>setRecords(r=>({...r,evidence:{...r.evidence,[c.id]:e.target.value}}))} placeholder="Record actual implementation, test results and limitations."/></label><p className="text-cyan-300">{checks.length}/{c.deliverables.length} deliverables self-reviewed</p><p className="text-sm text-slate-300">{c.explanation}</p></section>}
 <section className={panel}><h3 className="font-semibold">Track mastery</h3><div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">{tracks.map(t=>{const group=graded.filter(x=>x.track===t);if(!group.length)return null;const n=group.filter(x=>best.get(x.id)===100).length;return <div key={t}><p className="text-xs text-slate-300 flex justify-between gap-1"><span>{t}</span><span>{n}/{group.length}</span></p><div className="h-2 mt-1 rounded bg-slate-700"><div className="h-2 rounded bg-cyan-300" style={{width:n/group.length*100+"%"}}/></div></div>;})}</div><p className="text-xs text-slate-400 mt-4">Progress and drafts are saved on this browser, independently of account data. Export to keep a portable record.</p></section>
 </div></section>
 </div></main>;
}
