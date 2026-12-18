"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { labs, levels, scenario, grade, format, stats, type Attempt, type Level } from "./engine";

const KEY = "nexus-practice-studio-v1";
const panel = "rounded-2xl border border-slate-700/70 bg-slate-900/80 p-5";
const btn = "rounded-xl border border-slate-600 px-4 py-2 text-sm font-semibold transition hover:border-cyan-400 disabled:opacity-40";
const primary = "rounded-xl bg-cyan-300 px-4 py-2 font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:opacity-40";
const field = "w-full rounded-xl border border-slate-600 bg-slate-950 px-3 py-2 text-slate-100";
const timeLimit:Record<Level,number> = { Foundation:180, Applied:120, Advanced:90 };
type Evidence = Record<string,string>;

export default function PracticeStudio() {
  const [query,setQuery] = useState("");
  const [course,setCourse] = useState("");
  const [selected,setSelected] = useState(labs[0].id);
  const [level,setLevel] = useState<Level>("Foundation");
  const [variant,setVariant] = useState(0);
  const [answer,setAnswer] = useState("");
  const [hint,setHint] = useState(false);
  const [result,setResult] = useState<"correct"|"incorrect"|"timeout"|null>(null);
  const [seconds,setSeconds] = useState(0);
  const [running,setRunning] = useState(false);
  const [attempts,setAttempts] = useState<Attempt[]>([]);
  const [evidence,setEvidence] = useState<Evidence>({});
  const [ready,setReady] = useState(false);
  const [storageError,setStorageError] = useState("");
  const completed = useRef(false);
  const started = useRef(0);
  const lab = labs.find(l=>l.id===selected) || labs[0];
  const [a,b] = scenario(lab,level,variant);
  const expected = lab.solve(a,b);
  const [simA,setSimA] = useState(a);
  const [simB,setSimB] = useState(b);
  const simulated = lab.solve(simA,simB);
  const evidenceKey = lab.id+":"+course.trim().toLowerCase();
  const totals=stats(attempts);
  const filtered=useMemo(()=>labs.filter(l=>(l.department+" "+l.title+" "+l.brief).toLowerCase().includes(query.trim().toLowerCase())),[query]);
  const recent=attempts.filter(x=>x.lab===lab.id);
  const lastTwo=recent.slice(-2);
  const recommended:Level=lastTwo.length===2 && lastTwo.every(x=>x.correct) ? levels[Math.min(2,levels.indexOf(level)+1)] : lastTwo.length===2 && lastTwo.every(x=>!x.correct) ? levels[Math.max(0,levels.indexOf(level)-1)] : level;
  useEffect(()=>{
    try {
      const raw=localStorage.getItem(KEY);
      if(raw){
        const v=JSON.parse(raw);
        if(Array.isArray(v.attempts))setAttempts(v.attempts.filter((x:Attempt)=>x&&typeof x.id==="string"&&typeof x.correct==="boolean"&&labs.some(l=>l.id===x.lab)).slice(-500));
        if(v.evidence && typeof v.evidence==="object" && !Array.isArray(v.evidence))setEvidence(Object.fromEntries(Object.entries(v.evidence).filter(([,s])=>typeof s==="string")) as Evidence);
      }
    } catch {setStorageError("Saved practice data could not be read.");}
    setReady(true);
  },[]);
  useEffect(()=>{
    if(!ready)return;
    try{localStorage.setItem(KEY,JSON.stringify({attempts,evidence}));}
    catch{setStorageError("Browser storage unavailable. Export your work before leaving.");}
  },[ready,attempts,evidence]);
  useEffect(()=>{setSimA(a);setSimB(b);},[a,b]);
  useEffect(()=>{
    if(!running)return;
    const timer=window.setInterval(()=>{
      const elapsed=Math.floor((Date.now()-started.current)/1000);
      setSeconds(elapsed);
      if(elapsed>=timeLimit[level]&&!completed.current){
        completed.current=true;
        setRunning(false);setResult("timeout");
        setAttempts(old=>[...old,{id:crypto.randomUUID(),lab:lab.id,level,correct:false,seconds:timeLimit[level],date:new Date().toISOString()}].slice(-500));
      }
    },250);
    return ()=>window.clearInterval(timer);
  },[running,level,lab.id]);

  function reset(nextId=selected,nextLevel=level,nextVariant=variant) {
    completed.current=false;setRunning(false);setSeconds(0);setAnswer("");setHint(false);setResult(null);
    setSelected(nextId);setLevel(nextLevel);setVariant(nextVariant);
  }
  function start(){
    reset();started.current=Date.now();setRunning(true);
  }
  function submit(){
    if(!running||completed.current||!answer.trim())return;
    const elapsed=Math.floor((Date.now()-started.current)/1000);
    completed.current=true;setRunning(false);
    const expired=elapsed>=timeLimit[level];
    const correct=!expired&&grade(expected,answer);
    setResult(expired?"timeout":correct?"correct":"incorrect");
    setAttempts(old=>[...old,{id:crypto.randomUUID(),lab:lab.id,level,correct,seconds:Math.min(elapsed,timeLimit[level]),date:new Date().toISOString()}].slice(-500));
  }
  function exportWork(){
    const report={format:"NEXUS Practice evidence",exportedAt:new Date().toISOString(),course,attempts,evidence,statistics:totals,disclaimer:"Browser-local, self-entered evidence; not an accredited certificate."};
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"}));
    const link=document.createElement("a");link.href=url;link.download="nexus-practice-portfolio.json";link.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  const remaining=Math.max(0,timeLimit[level]-seconds);
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100 md:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div><div className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">Nexus Academy / Practice</div>
          <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">Skills Studio</h1>
          <p className="mt-3 max-w-2xl text-slate-400">Work through practical scenarios, test your calculations and build evidence of your skills.</p></div>
          <div className="flex flex-wrap gap-2"><a className={btn} href="/experience">Experience overview</a><a className={btn} href="/">Academy home</a><button className={primary} onClick={exportWork}>Export portfolio</button></div>
        </header>
        <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[["Practice labs",labs.length],["Attempts",totals.attempts],["Accuracy",totals.accuracy+"%"],["Labs passed",totals.completed]].map(([label,value])=><div className={panel} key={label}><div className="text-sm text-slate-400">{label}</div><div className="mt-2 text-3xl font-semibold text-cyan-300">{value}</div></div>)}
        </section>
        {storageError&&<p role="alert" className="text-amber-300">{storageError}</p>}
        <div className="grid gap-5 lg:grid-cols-[290px_minmax(0,1fr)]">
          <aside className={panel}>
            <h2 className="mb-4 text-lg font-semibold">Lab catalogue</h2>
            <input aria-label="Search laboratories" className={field} placeholder="Search department or skill" value={query} onChange={e=>setQuery(e.target.value)}/>
            <div className="mt-4 max-h-[720px] space-y-2 overflow-y-auto pr-1">
              {filtered.map(l=><button key={l.id} type="button" onClick={()=>{if(!running)reset(l.id,level,0);}} disabled={running} className={"w-full rounded-xl border p-3 text-left transition "+(l.id===selected?"border-cyan-400 bg-cyan-400/10":"border-slate-700 hover:border-slate-400")+" disabled:opacity-60"}><span className="block text-xs text-slate-400">{l.department}</span><span className="font-medium">{l.title}</span>{attempts.some(x=>x.lab===l.id&&x.correct)&&<span className="block text-xs text-emerald-300">Passed</span>}</button>)}
              {!filtered.length&&<p className="text-sm text-slate-400">No matching labs.</p>}
            </div>
          </aside>
          <div className="min-w-0 space-y-5">
            <section className={panel}>
              <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs uppercase tracking-widest text-cyan-300">{lab.department}</p><h2 className="mt-2 text-2xl font-semibold">{lab.title}</h2></div><span className="rounded-full bg-slate-800 px-3 py-1 text-sm">{level}</span></div>
              <label className="mt-5 block text-sm text-slate-300">Your course (optional)<input className={field+" mt-2"} value={course} maxLength={120} onChange={e=>setCourse(e.target.value)} placeholder="e.g. Digital electronics"/></label>
              <p className="mt-4 text-slate-300">{lab.brief}</p>
              <div className="mt-5 flex flex-wrap gap-2">{levels.map(l=><button key={l} className={btn+(l===level?" border-cyan-300 text-cyan-300":"")} disabled={running} onClick={()=>reset(selected,l,variant)}>{l}</button>)}<button className={btn} disabled={running} onClick={()=>reset(selected,recommended,variant+1)}>Next adaptive drill ({recommended})</button></div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">{[[lab.labels[0],a],[lab.labels[1],b]].map(([label,val])=><div className="rounded-xl bg-slate-950 p-4" key={label}><p className="text-sm text-slate-400">{label}</p><p className="mt-2 text-xl font-semibold">{val}</p></div>)}</div>
              <div className="mt-5 flex flex-wrap items-center gap-3"><span className="font-mono text-cyan-300" aria-live="polite">{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,"0")}</span>
              {!running&&!result&&<button className={primary} onClick={start}>Start timed challenge</button>}
              {running&&<button className={btn} onClick={()=>reset()}>Cancel attempt</button>}
              {result&&<button className={btn} onClick={()=>reset(selected,level,variant+1)}>Try another scenario</button>}</div>
              <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={e=>{e.preventDefault();submit();}}><label className="min-w-[150px] flex-1 text-sm text-slate-300">Your answer ({lab.unit})<input className={field+" mt-2"} inputMode="decimal" disabled={!running} value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Numeric answer"/></label><button className={primary} disabled={!running||!answer.trim()} type="submit">Submit answer</button></form>
              {running&&level!=="Advanced"&&<button className="mt-3 text-sm text-cyan-300 underline" onClick={()=>setHint(v=>!v)}>{hint?"Hide hint":"Show hint"}</button>}
              {hint&&running&&<p className="mt-2 text-sm text-slate-300">{lab.hint}</p>}
              {result&&<div role="status" className={"mt-5 rounded-xl border p-4 "+(result==="correct"?"border-emerald-500/40 bg-emerald-950":"border-amber-500/40 bg-amber-950")}><h3 className="font-semibold">{result==="correct"?"Correct":result==="timeout"?"Time expired":"Not quite"}</h3><p className="mt-2">{lab.formula} = {format(expected)} {lab.unit}</p><p className="mt-1 text-sm text-slate-300">{lab.hint}</p></div>}
            </section>
            <section className={panel}>
              <h2 className="text-lg font-semibold">Interactive experiment</h2>
              <p className="mt-1 text-sm text-slate-400">Change inputs to observe the mathematical model. Available outside timed challenges.</p>
              {!running?<><div className="mt-4 grid gap-4 sm:grid-cols-2">{[[lab.labels[0],simA,setSimA,a],[lab.labels[1],simB,setSimB,b]].map((item,i)=>{const [label,value,update,base]=item as [string,number,(n:number)=>void,number];return <label key={i} className="text-sm text-slate-300">{label}: {format(value)}<input aria-label={label} className="mt-3 w-full accent-cyan-300" type="range" min={Math.max(0.01,base/2)} max={base*2} step={Math.max(0.01,base/100)} value={value} onChange={e=>update(Number(e.target.value))}/></label>;})}</div>
              <div className="mt-4 rounded-xl bg-slate-950 p-4"><p className="text-sm text-slate-400">Calculated output (ideal model; arbitrary inputs may not be realistic)</p><p className="mt-1 text-2xl font-semibold text-cyan-300">{Number.isFinite(simulated)?format(simulated):"Undefined"} {lab.unit}</p><p className="mt-2 text-sm">{lab.formula}</p></div></>:<p className="mt-4 text-sm text-slate-400">Finish or cancel the challenge to use the simulator.</p>}
            </section>
            <section className={panel}>
              <h2 className="text-lg font-semibold">Project evidence</h2><p className="mt-2 text-slate-300">{lab.deliverable}</p>
              <label className="mt-4 block text-sm text-slate-300">Record your method, observations, results and limitations<textarea className={field+" mt-2 min-h-32"} maxLength={12000} value={evidence[evidenceKey]||""} onChange={e=>setEvidence(old=>({...old,[evidenceKey]:e.target.value}))} placeholder="What did you build or investigate? What evidence supports your result?"/></label>
              <p className="mt-2 text-xs text-slate-400">Saved on this browser. Export before clearing storage. Project evidence is self-reported, not automatically graded.</p>
            </section>
            <section className={panel}><h2 className="text-lg font-semibold">Recent attempts — {lab.title}</h2>{recent.length?<div className="mt-3 divide-y divide-slate-700">{recent.slice(-8).reverse().map(x=><div key={x.id} className="flex justify-between gap-2 py-2 text-sm"><span>{x.level} · {x.seconds}s</span><span className={x.correct?"text-emerald-300":"text-amber-300"}>{x.correct?"Passed":"Review needed"}</span></div>)}</div>:<p className="mt-2 text-sm text-slate-400">No attempts yet.</p>}</section>
          </div>
        </div>
        <footer className="text-xs text-slate-500">Original educational scenarios. Not professional medical, engineering, legal or financial advice. No arbitrary code execution, remote laboratory equipment or accredited certification.</footer>
      </div>
    </main>
  );
}
