// Trusted worker implementations. Learner code is sent as data via postMessage.
// No server-side execution. Input/output are JSON values.
export const pythonHarness = String.raw`
import json as _json
import io as _io
import contextlib as _contextlib
_ns = {"__name__": "__practice__"}
_capture = _io.StringIO()
with _contextlib.redirect_stdout(_capture), _contextlib.redirect_stderr(_capture):
    exec(compile(_source, "<solution>", "exec"), _ns)
    if not callable(_ns.get("solve")):
        raise ValueError("Define solve(input).")
    _results = []
    for _case in _json.loads(_tests):
        try:
            _value = _ns["solve"](_case["input"])
            _actual = _json.dumps(_value, allow_nan=False)
            _results.append({"name": _case["name"], "value": _json.loads(_actual)})
        except BaseException as _err:
            _results.append({"name": _case["name"], "error": (str(_err) or type(_err).__name__)[:400]})
_json.dumps(_results, allow_nan=False)
`;
const normalizeSource = String.raw`
function norm(x) {
 if(Array.isArray(x))return x.map(norm);
 if(x!==null&&typeof x==="object")return Object.fromEntries(Object.keys(x).sort().map(k=>[k,norm(x[k])]));
 return x;
}
function repr(x){let s=JSON.stringify(norm(x));return s===undefined?"undefined":s;}
function match(actual,expected){return repr(actual)===repr(expected);}
function preview(x){return repr(x).slice(0,600);}
`;
export const pythonWorker = `
import {loadPyodide} from "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.mjs";
${normalizeSource}
self.onmessage=async({data:{source,tests}})=>{
 try{
  const py=await loadPyodide({indexURL:"https://cdn.jsdelivr.net/pyodide/v0.27.7/full/",stdout:()=>{},stderr:()=>{}});
  self.postMessage({type:"runtime-ready"});
  py.globals.set("_source",source);
  py.globals.set("_tests",JSON.stringify(tests));
  const items=JSON.parse(py.runPython(${JSON.stringify(pythonHarness)}));
  self.postMessage({cases:tests.map((t,i)=>{const r=items[i];return {name:t.name,passed:!("error" in r)&&match(r.value,t.expected),actual:"error" in r?"":preview(r.value),expected:preview(t.expected),error:r.error}})});
 }catch(e){self.postMessage({cases:[],error:String(e).slice(0,400)});}
};
`;
export const typeScriptWorker = `
${normalizeSource}
self.onmessage=async({data:{source,tests}})=>{
 try{
  importScripts("https://cdn.jsdelivr.net/npm/typescript@5.9.3/lib/typescript.js");
  const compiler=self.ts;
  if(!compiler)throw new Error("TypeScript compiler did not load.");
  self.postMessage({type:"runtime-ready"});
  const result=compiler.transpileModule(source,{compilerOptions:{target:compiler.ScriptTarget.ES2020,module:compiler.ModuleKind.None},reportDiagnostics:true});
  const errors=(result.diagnostics||[]).filter(d=>d.category===compiler.DiagnosticCategory.Error);
  if(errors.length)throw new Error(errors.map(d=>compiler.flattenDiagnosticMessageText(d.messageText," ")).join("; "));
  const fn=new Function('"use strict";\\n'+result.outputText+'\\nif(typeof solve!=="function")throw new Error("Define solve(input).");\\nreturn solve;')();
  const cases=[];
  for(const t of tests){try{const x=await fn(structuredClone(t.input));cases.push({name:t.name,passed:match(x,t.expected),actual:preview(x),expected:preview(t.expected)});}catch(e){cases.push({name:t.name,passed:false,actual:"",expected:preview(t.expected),error:String(e).slice(0,400)});}}
  self.postMessage({cases});
 }catch(e){self.postMessage({cases:[],error:String(e).slice(0,400)});}
};
`;
