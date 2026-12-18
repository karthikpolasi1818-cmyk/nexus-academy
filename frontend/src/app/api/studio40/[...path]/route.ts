import {NextRequest} from 'next/server';
async function proxy(req:NextRequest,{params}:{params:Promise<{path:string[]}>}){
 if(process.env.NODE_ENV==='production'&&!process.env.NEXUS_BACKEND_URL)return new Response('Backend URL is not configured',{status:503});
 const expectedOrigin=process.env.NODE_ENV==='production'?'https://'+req.headers.get('host'):req.nextUrl.origin;
 if(req.method!=='GET' && req.headers.get('origin')!==expectedOrigin)return new Response('Origin rejected',{status:403});
 const path=(await params).path.join('/');
 if(req.method!=='POST'||path!=='stream')return new Response('Not found',{status:404});
 try{const r=await fetch((process.env.NEXUS_BACKEND_URL||'http://127.0.0.1:8000')+'/api/v1/studio40/'+path,{method:req.method,headers:{cookie:req.cookies.get('nexus10') ? 'nexus10='+req.cookies.get('nexus10')!.value : '','Content-Type':'application/json'},body:req.method==='POST'?await req.text():undefined,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(180000)});return new Response(r.body,{status:r.status,headers:{'Content-Type':r.headers.get('content-type')||'application/json','Cache-Control':'no-store'}})}catch{return new Response('Backend unavailable',{status:502})}
}
export {proxy as GET,proxy as POST};
