import catalog from "./resource-catalog.json";
export type Resource=typeof catalog.resources[number];
export const resources=catalog.resources;
export const departments=catalog.departments;
const general=["nptel","mit","swayam","coursera","edx","openlearn"];
const words=(s:string)=>s.toLowerCase().match(/[a-z0-9+#.]+/g)??[];
export function recommended(department:string,course:string):Resource[]{
 const d=departments.find(x=>x.department===department);
 if(!d)return resources;
 const ids=new Set([...d.resourceIds,...general]);
 const tags=words(course).filter(x=>x.length>2||["c","r","go","ai","ml","c#","c++"].includes(x));
 return resources.filter(r=>ids.has(r.id)).sort((a,b)=>{
  const score=(r:Resource)=>{const keys=new Set(words(r.keywords+" "+r.name));return (d.resourceIds.includes(r.id)?10:0)+tags.filter(t=>keys.has(t)).length*4;};
  return score(b)-score(a);
 });
}
export function resourceHref(department:string,course:string){
 const resolved=department||departments.find(d=>d.subjects.includes(course))?.department||"";
 return "/resources?"+new URLSearchParams({department:resolved,course}).toString();
}
