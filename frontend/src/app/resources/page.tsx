"use client";

import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {ArrowUpRight,Bookmark,BookOpen,Code2,FlaskConical,Globe2,Search} from "lucide-react";
import {departments,recommended,resources} from "../../lib/resources";

const panel="rounded-2xl border border-slate-700/70 bg-slate-900/85";
const field="w-full rounded-xl bg-slate-950 border border-slate-700 px-4 py-3 text-slate-100 text-sm focus:outline-none focus:border-cyan-400";
const kinds=["All types","Practice","Courses","Labs","Reference","Tools"];
const bookmarkKey="nexus-resource-hub-bookmarks-v1";

export default function ResourceHub(){
 const [department,setDepartment]=useState(""),[course,setCourse]=useState(""),[query,setQuery]=useState(""),[kind,setKind]=useState("All types"),[savedOnly,setSavedOnly]=useState(false);
 const [bookmarks,setBookmarks]=useState<string[]>([]),[ready,setReady]=useState(false),[storageWarning,setStorageWarning]=useState("");
 useEffect(()=>{
  const params=new URLSearchParams(window.location.search);
  const dept=params.get("department")??"";
  if(departments.some(d=>d.department===dept)){setDepartment(dept);setCourse((params.get("course")??"").slice(0,200));}
  try{const v:unknown=JSON.parse(localStorage.getItem(bookmarkKey)??"[]");if(Array.isArray(v))setBookmarks(v.filter((x):x is string=>typeof x==="string"&&resources.some(r=>r.id===x)));}catch{setStorageWarning("Saved resources could not be loaded.");}
  setReady(true);
 },[]);
 useEffect(()=>{if(ready)try{localStorage.setItem(bookmarkKey,JSON.stringify(bookmarks));}catch{setStorageWarning("Browser storage is unavailable; bookmarks cannot be saved.");}},[bookmarks,ready]);
 const subjects=departments.find(d=>d.department===department)?.subjects??[];
 const visible=useMemo(()=>recommended(department,course).filter(r=>(!savedOnly||bookmarks.includes(r.id))&&(kind==="All types"||r.kind===kind)&&(`${r.name} ${r.keywords} ${r.description}`).toLowerCase().includes(query.trim().toLowerCase())),[department,course,query,kind,bookmarks,savedOnly]);
 const totalSubjects=departments.reduce((n,d)=>n+d.subjects.length,0);
 const toggle=(id:string)=>setBookmarks(b=>b.includes(id)?b.filter(v=>v!==id):[...b,id]);
 return <main className="min-h-screen text-slate-100 bg-[#070d19] px-4 md:px-8 py-8">
  <div className="mx-auto max-w-7xl space-y-6">
   <section className={panel+" p-6 md:p-9 bg-gradient-to-br from-[#13233c] to-[#070d19]"}>
    <div className="flex items-center gap-2 text-cyan-300 text-sm"><Globe2 size={18}/> NEXUS ACADEMY / Resources</div>
    <h1 style={{fontSize:"clamp(2rem,4.5vw,3rem)",margin:"12px 0",letterSpacing:"-0.035em"}} className="font-bold">Practice &amp; Learning Platforms</h1>
    <p className="text-slate-300 mt-3 max-w-3xl">Find relevant external courses, coding challenges, virtual labs, official documentation and exam resources for every Academy department.</p>
    <div className="flex flex-wrap gap-3 mt-5"><Link href="/experience/advanced" className="inline-flex gap-2 items-center bg-cyan-300 text-slate-950 font-semibold rounded-lg px-4 py-2"><Code2 size={17}/> Skills Studio</Link><Link href="/" className="rounded-lg border border-slate-600 px-4 py-2">Browse courses</Link></div>
   </section>
   <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{[["External platforms",resources.length],["Departments",departments.length],["Subjects covered",totalSubjects],["Saved links",bookmarks.length]].map(([name,value])=><div className={panel+" p-4"} key={name}><div className="text-sm text-slate-400">{name}</div><div className="text-2xl text-cyan-300 mt-1 font-bold">{value}</div></div>)}</div>
   <section className={panel+" p-4 md:p-5 space-y-4"}>
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
     <label className="text-xs text-slate-400 space-y-1"><span>Department</span><select style={{width:"100%"}} aria-label="Department" className={field} value={department} onChange={e=>{setDepartment(e.target.value);setCourse("");}}><option value="">All departments</option>{departments.map(d=><option key={d.department} value={d.department}>{d.department}</option>)}</select></label>
     <label className="text-xs text-slate-400 space-y-1"><span>Course</span><select style={{width:"100%"}} aria-label="Course" disabled={!department} className={field} value={course} onChange={e=>setCourse(e.target.value)}><option value="">All subjects in department</option>{course&&!subjects.includes(course)&&<option value={course}>{course}</option>}{subjects.map((s,i)=><option key={s+i}>{s}</option>)}</select></label>
     <label className="text-xs text-slate-400 space-y-1"><span>Resource type</span><select style={{width:"100%"}} aria-label="Resource type" className={field} value={kind} onChange={e=>setKind(e.target.value)}>{kinds.map(k=><option key={k}>{k}</option>)}</select></label>
     <label className="text-xs text-slate-400 space-y-1"><span>Search platforms</span><div className="relative"><Search size={17} className="absolute left-3 top-3.5 text-slate-400"/><input aria-label="Search platforms" className={field+" pl-10"} placeholder="LeetCode, SQL, labs..." value={query} onChange={e=>setQuery(e.target.value)}/></div></label>
    </div>
    <div className="flex flex-wrap gap-3 items-center justify-between"><p className="text-sm text-slate-400">{visible.length} matching platforms{course?" · Recommendations for "+course:department?" · "+department:""}</p><div className="flex gap-2"><button className={`rounded-lg px-3 py-2 border text-sm ${savedOnly?"border-cyan-300 text-cyan-300":"border-slate-700"}`} onClick={()=>setSavedOnly(v=>!v)} aria-pressed={savedOnly}>Saved only</button><button className="rounded-lg px-3 py-2 border border-slate-700 text-sm" onClick={()=>{setDepartment("");setCourse("");setKind("All types");setQuery("");setSavedOnly(false);}}>Clear filters</button></div></div>
    {storageWarning&&<p role="alert" className="text-amber-300 text-sm">{storageWarning}</p>}
   </section>
   {visible.length===0?<div className={panel+" p-8 text-slate-300"}>No resources match these filters. Try another search or clear filters.</div>:<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{visible.map(r=><article key={r.id} className={panel+" p-5 flex flex-col gap-3"}>
    <div className="flex justify-between items-start gap-2"><div className="flex items-center gap-3 min-w-0"><div className="p-2.5 bg-cyan-400/10 rounded-xl text-cyan-300">{r.kind==="Practice"?<Code2 size={21}/>:r.kind==="Labs"?<FlaskConical size={21}/>:<BookOpen size={21}/>}</div><h2 style={{fontSize:"1.125rem"}} className="font-semibold leading-tight">{r.name}</h2></div><button title={bookmarks.includes(r.id)?"Remove bookmark":"Save resource"} aria-label={(bookmarks.includes(r.id)?"Remove ":"Save ")+r.name} aria-pressed={bookmarks.includes(r.id)} disabled={!ready} onClick={()=>toggle(r.id)} className="rounded-lg border border-slate-700 p-2 text-cyan-300"><Bookmark size={18} fill={bookmarks.includes(r.id)?"currentColor":"none"}/></button></div>
    <span className="self-start rounded-full border border-slate-700 bg-slate-950 text-xs text-slate-300 px-2 py-1">{r.kind}</span><p className="text-sm text-slate-300 leading-relaxed flex-1">{r.description}</p><div className="text-xs text-slate-400 truncate">{new URL(r.url).hostname}</div><a href={r.url} target="_blank" rel="noopener noreferrer" className="flex justify-between items-center rounded-lg border border-cyan-400/30 text-cyan-300 hover:bg-cyan-400/10 px-3 py-2 text-sm font-semibold">Open platform <ArrowUpRight size={16}/></a>
   </article>)}</div>}
   <footer className="text-xs text-slate-400 border-t border-slate-800 pt-4 pb-20">External resources open on their own websites. Access, accounts, pricing and certification are determined by each provider. Course suggestions are based on discipline and keywords, not official equivalency. Nexus does not import external problem statements, submissions, scores or credentials. Bookmarks are stored in this browser.</footer>
  </div>
 </main>;
}
