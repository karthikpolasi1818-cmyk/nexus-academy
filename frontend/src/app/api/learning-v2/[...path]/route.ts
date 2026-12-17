import { NextRequest } from 'next/server';
async function proxy(req:NextRequest,{params}:{params:Promise<{path:string[]}>}) {
 if(process.env.NODE_ENV==='production') return new Response('Local workspace only', {status:403});
 const path=(await params).path.join('/');
 if(!/^(courses(?:\/[0-9a-f-]+(?:\/progress|\/chapters\/\d+\/(?:notes|progress|quiz))?)?|quizzes\/[0-9a-f-]+\/grade)$/.test(path))return new Response('Not found',{status:404});
 try {const r=await fetch(`${process.env.NEXUS_BACKEND_URL||'http://127.0.0.1:8000'}/api/v1/learning-v2/${path}`,{method:req.method,headers:{'Content-Type':'application/json'},body:req.method==='GET'?undefined:await req.text(),cache:'no-store',signal:req.signal});return new Response(r.body,{status:r.status,headers:{'Content-Type':r.headers.get('Content-Type')||'application/json','Cache-Control':'no-store'}});}catch{return new Response('Backend unavailable',{status:502});}
}
export {proxy as GET,proxy as POST,proxy as PUT};
