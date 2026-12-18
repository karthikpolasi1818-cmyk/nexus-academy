import {pythonWorker,typeScriptWorker} from "./polyglot";
import type {Language} from "./languages";
import type {TestCase} from "./challenges";
export type CaseResult={name:string;passed:boolean;actual:string;expected:string;error?:string};
export type RunResult={cases:CaseResult[];error?:string};
// Only sent to a worker in an opaque-origin iframe. No server or same-origin eval.
// Keep this function self-contained so its source can be used by the sandbox.
export function workerProgram(){
  const normalize=(value:unknown):unknown=>{
    if(Array.isArray(value))return value.map(normalize);
    if(value&&typeof value==="object")return Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[k,normalize(v)]));
    return value;
  };
  const serialize=(value:unknown)=>{const s=JSON.stringify(normalize(value));return s===undefined?"undefined":s;};
  const preview=(value:unknown)=>serialize(value).slice(0,600);
  self.onmessage=async (ev:MessageEvent<{source:string;tests:TestCase[]}>)=>{
    try{
      const {source,tests}=ev.data;
      const fn=new Function('"use strict";\n'+source+'\nif(typeof solve!=="function") throw new Error("Define solve(input).");\nreturn solve;')() as (x:unknown)=>unknown;
      const cases:CaseResult[]=[];
      for(const t of tests){
        try{const actual=await fn(structuredClone(t.input));const a=serialize(actual),b=serialize(t.expected);
          cases.push({name:t.name,passed:a===b,actual:preview(actual),expected:preview(t.expected)});
        }catch(e){cases.push({name:t.name,passed:false,actual:"",expected:preview(t.expected),error:String(e).slice(0,400)});}
      }
      self.postMessage({cases});
    }catch(e){self.postMessage({cases:[],error:String(e).slice(0,400)});}
  };
}

export function runCode(source:string,tests:TestCase[],language:Language="javascript"):Promise<RunResult>{
  return new Promise(resolve=>{
    if(!["javascript","python","typescript"].includes(language)){resolve({cases:[],error:"This language supports editing and download only."});return;}
    if(source.length>16000){resolve({cases:[],error:"Code exceeds 16,000 characters."});return;}
    const frame=document.createElement("iframe");
    frame.sandbox.add("allow-scripts");
    frame.style.display="none";
    frame.setAttribute("aria-hidden","true");
    frame.title="Isolated practice code runner";
    const nonce=crypto.randomUUID();
    const workerSource=language==="python"?pythonWorker:language==="typescript"?typeScriptWorker:"("+workerProgram.toString()+")()";
    const external=language!=="javascript";
    const policy=external?"script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' https://cdn.jsdelivr.net; worker-src blob:; connect-src https://cdn.jsdelivr.net;":"script-src 'unsafe-inline' 'unsafe-eval'; worker-src blob:; connect-src 'none';";
    let settled=false;
    const finish=(result:RunResult)=>{if(settled)return;settled=true;window.clearTimeout(timer);window.removeEventListener("message",onMessage);frame.remove();resolve(result);};
    const onMessage=(e:MessageEvent)=>{if(e.source!==frame.contentWindow||e.origin!=="null"||e.data?.nonce!==nonce)return;
      if(e.data.type==="ready"){frame.contentWindow?.postMessage({type:"run",nonce,workerSource,source,tests,language},"*");return;}
      if(e.data.type!=="result")return;
      const r=e.data.result;
      if(!r||!Array.isArray(r.cases)){finish({cases:[],error:"Invalid sandbox response"});return;}
      const cases:CaseResult[]=r.cases.slice(0,tests.length).map((x:CaseResult,i:number)=>({name:tests[i].name,passed:x?.passed===true,actual:String(x?.actual??"").slice(0,600),expected:String(x?.expected??"").slice(0,600),error:x?.error?String(x.error).slice(0,400):undefined}));
      finish({cases,error:r.error?String(r.error).slice(0,400):undefined});
    };
    const timer=window.setTimeout(()=>finish({cases:[],error:"Runner timed out or browser blocked the sandbox. Check for an infinite loop or try another browser."}),external?50000:6500);
    window.addEventListener("message",onMessage);
    // Static code only: user program and cases arrive via postMessage, never interpolated into HTML.
    frame.srcdoc=`<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; ${policy} base-uri 'none'; form-action 'none';"></head><body><script>
    (()=>{const nonce=${JSON.stringify(nonce)};let active=false;
    const send=(result)=>parent.postMessage({type:"result",nonce,result},"*");
    addEventListener("message",e=>{if(e.source!==parent||e.data?.type!=="run"||e.data.nonce!==nonce||active)return;active=true;
      let worker,url,timer; const end=result=>{clearTimeout(timer);if(worker)worker.terminate();if(url)URL.revokeObjectURL(url);send(result)};
      try{url=URL.createObjectURL(new Blob([e.data.workerSource],{type:"application/javascript"}));worker=new Worker(url,{type:e.data.language==="python"?"module":"classic"});
      const timedOut=()=>end({cases:[],error:"Execution timed out. Check for infinite loops or a blocked runtime download."});
      const external=e.data.language!=="javascript";
      timer=setTimeout(timedOut,external?40000:3000);
      worker.onmessage=e=>{if(e.data?.type==="runtime-ready"){clearTimeout(timer);timer=setTimeout(timedOut,3000);}else end(e.data);};worker.onerror=()=>end({cases:[],error:"Worker could not run the code."});
      worker.postMessage({source:e.data.source,tests:e.data.tests});
      }catch(error){end({cases:[],error:String(error)})}
    });parent.postMessage({type:"ready",nonce},"*");})();
    <\/script></body></html>`;
    document.body.appendChild(frame);
  });
}
