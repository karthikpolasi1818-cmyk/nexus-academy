import Link from "next/link";

const links = [
 {href:"/",label:"Academy"},
 {href:"/notes",label:"Knowledge Library"},
 {href:"/learning-v2",label:"Learning Studio"},
 {href:"/exam-prep",label:"Exam Preparation"},
 {href:"/global-exams",label:"Global Exams"},
 {href:"/advanced-exams",label:"Mock Tests"},
 {href:"/ultimate",label:"Student Workspace"},
 {href:"/resources",label:"Practice Platforms"},
 {href:"/university",label:"All Courses & Branches"},
 {href:"/live-labs",label:"Live Labs"}
];

export default function NexusUnifiedNavigation(){
 return (
  <nav className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950 text-white print:hidden">
   <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2 px-4 py-3">
    {links.map(link=>(
     <Link
      key={link.href}
      href={link.href}
      className="rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-cyan-400"
     >
      {link.label}
     </Link>
    ))}
   </div>
  </nav>
 );
}