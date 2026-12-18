import data from "./university-cases.json";
export const branches=data;
export type Branch=typeof branches[number];
export type Level="Foundation"|"Applied"|"Advanced";
export const levels:Level[]=["Foundation","Applied","Advanced"];
export function keyFor(branch:string,subject:string,level:Level){return JSON.stringify([branch,subject,level]);}
export function tasksFor(branch:Branch,topic:string,level:Level):string[]{
 const extra=level==="Foundation"?["Explain the key concept in your own words."]:level==="Applied"?["Change one assumption in the case and compare the outcome.","Record a reproducible method and evidence."]:["State assumptions and constraints; compare two alternative approaches.","Test an edge case or counterexample and explain failure modes.","Write an evidence-based review and improvement proposal."];
 return [...branch.steps, `Connect the case to ${topic}; explain where it applies and where it does not.`,...extra];
}
export function planFor(topic:string,days:number,hours:number){
 if(!Number.isInteger(days)||days<3||days>90||!Number.isFinite(hours)||hours<0.5||hours>8)throw Error("Choose 3–90 days and 0.5–8 hours per day.");
 const activities=["Study core concepts and summarize one example","Practice with a relevant resource and log results","Apply a concept to the project or a safe simulation","Review mistakes and test understanding","Refine project evidence and explain design decisions"];
 return Array.from({length:days},(_,i)=>({day:i+1,hours,topic,task:i===days-1?"Review, demonstrate your project and export evidence":activities[i%activities.length]}));
}
export function choiceOrder(name:string){const offset=Array.from(name).reduce((a,c)=>a+c.charCodeAt(0),0)%3;return [offset,(offset+1)%3,(offset+2)%3];}
export function evaluate(choice:number){return choice===0;}
