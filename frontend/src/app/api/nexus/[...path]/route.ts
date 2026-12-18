import {NextRequest} from 'next/server';

export const maxDuration=300;
async function proxy(req:NextRequest,{params}:{params:Promise<{path:string[]}>}){
 if(process.env.NODE_ENV==='production'&&!process.env.NEXUS_BACKEND_URL)return new Response('Backend URL is not configured',{status:503});
 const expectedOrigin=process.env.NODE_ENV==='production'?'https://'+req.headers.get('host'):req.nextUrl.origin;
 if(req.method!=='GET' && req.headers.get('origin')!==expectedOrigin)return new Response('Origin rejected',{status:403});
 const path=(await params).path.join('/');
 const allowed=req.method==='GET'?['departments','courses']:['ai/tutor','generator/course','notes/generate'];
 const notesReadAllowed =
    req.method === "GET" &&
    (path === "notes" || /^notes\/\d+$/.test(path));

 const notesWriteAllowed =
    req.method === "POST" && path === "notes/generate";

 if(!allowed.includes(path) && !notesReadAllowed && !notesWriteAllowed)return Response.json({detail:'Not found'},{status:404});
 if(req.method==='POST'&&process.env.NODE_ENV==='production'&&process.env.NEXUS_ENABLE_PUBLIC_AI!=='true')return Response.json({detail:'AI is disabled by the production administrator'},{status:503});
 const base=process.env.NEXUS_BACKEND_URL||'http://127.0.0.1:8000';
 try{const r=await fetch(`${base.replace(/\/$/,'')}/api/v1/${path}${req.nextUrl.search}`,{method:req.method,headers:{'Content-Type':'application/json',cookie:req.cookies.get('nexus10') ? 'nexus10='+req.cookies.get('nexus10')!.value : ''},body:req.method==='POST'?await req.text():undefined,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(650000)});return new Response(await r.text(),{status:r.status,headers:{'Content-Type':'application/json','Cache-Control':'private, no-store'}})}catch{return Response.json({detail:'Backend unavailable or timed out'},{status:502})}
}
export {proxy as GET,proxy as POST};


