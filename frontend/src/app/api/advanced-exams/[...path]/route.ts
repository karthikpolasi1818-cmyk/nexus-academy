import {NextRequest} from 'next/server';
async function proxy(req:NextRequest,{params}:{params:Promise<{path:string[]}>}) {
 if(process.env.NODE_ENV==='production')return new Response('Local workspace only',{status:403});
 const path=(await params).path.join('/');
 if(!/^(catalog|bank|analytics|start|answer\/[0-9a-f-]+|finish\/[0-9a-f-]+|explain\/[0-9a-f-]+)$/.test(path))return new Response('Not found',{status:404});
 try{const r=await fetch(`${(process.env.NEXUS_BACKEND_URL||'http://127.0.0.1:8000').replace(/\/$/,'')}/api/v1/advanced-exams/${path}${req.nextUrl.search}`,{method:req.method,headers:{'Content-Type':'application/json'},body:req.method==='GET'?undefined:await req.text(),cache:'no-store',signal:req.signal});return new Response(r.body,{status:r.status,headers:{'Content-Type':r.headers.get('Content-Type')||'application/json'}})}catch{return new Response('Backend unavailable',{status:502})}
}
export {proxy as GET,proxy as POST,proxy as PUT};
