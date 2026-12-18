import {NextRequest} from 'next/server';
async function proxy(req:NextRequest,{params}:{params:Promise<{path:string[]}>}){
 if(process.env.NODE_ENV==='production'&&!process.env.NEXUS_BACKEND_URL)return new Response('Backend URL is not configured',{status:503});
 const expectedOrigin=process.env.NODE_ENV==='production'?'https://'+req.headers.get('host'):req.nextUrl.origin;
 if(req.method!=='GET' && req.headers.get('origin')!==expectedOrigin)return new Response('Origin rejected',{status:403});
 const path=(await params).path.join('/');
 if(!/^(records|generate|documents|documents\/[0-9a-f-]+|ask)$/.test(path))return new Response('Not found',{status:404});
 try{const r=await fetch(`${process.env.NEXUS_BACKEND_URL||'http://127.0.0.1:8000'}/api/v1/studio30/${path}`,{method:req.method,headers:{'Content-Type':'application/json',cookie:req.cookies.get('nexus10') ? 'nexus10='+req.cookies.get('nexus10')!.value : ''},body:req.method==='GET'||req.method==='DELETE'?undefined:await req.text(),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(1800000)});const h=new Headers({'Content-Type':'application/json','Cache-Control':'private, no-store'});const cookie=r.headers.get('set-cookie');if(cookie)h.set('set-cookie',cookie);return new Response(r.body,{status:r.status,headers:h})}catch{return new Response('Backend unavailable',{status:502})}
}
export {proxy as GET,proxy as POST,proxy as DELETE};
