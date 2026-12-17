import {NextRequest} from 'next/server';
async function proxy(req:NextRequest,{params}:{params:Promise<{path:string[]}>}){
 if(process.env.NODE_ENV==='production')return new Response('Production security review required',{status:403});
 const path=(await params).path.join('/');
 if(!/^(jobs|jobs\/[0-9a-f-]+\/(retry|pdf|learn))$/.test(path))return new Response('Not found',{status:404});
 if(req.method==='POST'&&req.headers.get('origin')!==req.nextUrl.origin)return new Response('Origin rejected',{status:403});
 try{const headers=new Headers({cookie:req.headers.get('cookie')||''});const ct=req.headers.get('content-type');if(ct)headers.set('content-type',ct);const r=await fetch(`${process.env.NEXUS_BACKEND_URL||'http://127.0.0.1:8000'}/api/v1/studio35/${path}`,{method:req.method,headers,body:req.method==='POST'?await req.arrayBuffer():undefined,cache:'no-store',signal:AbortSignal.timeout(180000)});return new Response(r.body,{status:r.status,headers:{'Content-Type':r.headers.get('content-type')||'application/json','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})}catch{return new Response('Backend unavailable or timed out',{status:502})}
}
export {proxy as GET,proxy as POST};
