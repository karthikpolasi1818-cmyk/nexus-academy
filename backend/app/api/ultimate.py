import os,time,uuid,secrets,subprocess,logging
from fastapi import APIRouter,HTTPException,Request,Depends,Response
from pydantic import BaseModel,Field
from sqlalchemy import text
from app.core.database import engine
from app.api.security_v10 import password_hash,verify,token_hash
from app.services.ai_provider import generate_ai
router=APIRouter(prefix='/api/v1/ultimate',tags=['ultimate'])
log=logging.getLogger('nexus10')
def db(sql,**params):
    with engine.begin() as c:
        r=c.execute(text(sql),params)
        return [dict(x) for x in r.mappings()] if r.returns_rows else []
def limit(key,n=30):
    bucket=int(time.time())//60
    r=db('INSERT INTO nexus10_limits(key,bucket,count) VALUES(:k,:b,1) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN nexus10_limits.bucket=excluded.bucket THEN nexus10_limits.count+1 ELSE 1 END,bucket=excluded.bucket RETURNING count',k=key,b=bucket)
    if r[0]['count']>n:raise HTTPException(429,'Rate limit exceeded')
def cloud_ai_budget():
    if not os.getenv('VERCEL'):return
    # Shared daily budget protects free-tier credentials from account farming.
    day=int(time.time())//86400
    rows=db('INSERT INTO nexus10_limits(key,bucket,count) VALUES(:k,:b,1) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN nexus10_limits.bucket=excluded.bucket THEN nexus10_limits.count+1 ELSE 1 END,bucket=excluded.bucket RETURNING count',k='cloud-ai-daily',b=day)
    if rows[0]['count']>int(os.getenv('NEXUS_AI_DAILY_LIMIT','100')):raise HTTPException(429,'Daily AI limit reached; try tomorrow')
def user(req:Request):
    token=req.cookies.get('nexus10','')
    rows=db('SELECT u.id,u.email,u.role FROM nexus10_users u JOIN nexus10_sessions s ON u.id=s.user_id WHERE s.token=:t AND s.expires>now()',t=token_hash(token))
    if not rows:raise HTTPException(401,'Sign in required')
    limit(str(rows[0]['id']))
    return rows[0]
def admin(u=Depends(user)):
    if u['role']!='admin':raise HTTPException(403,'Admin required')
    return u
class Credentials(BaseModel):
    email:str=Field(min_length=3,max_length=254)
    password:str=Field(min_length=12,max_length=128)
@router.post('/register')
def register(p:Credentials,req:Request):
    limit('register:'+str(req.client.host),5)
    email=p.email.strip().lower()
    if '@' not in email:raise HTTPException(400,'Invalid email')
    rows=db('INSERT INTO nexus10_users(id,email,password) VALUES(:id,:e,:p) ON CONFLICT(email) DO NOTHING RETURNING id',id=uuid.uuid4(),e=email,p=password_hash(p.password))
    if not rows:raise HTTPException(409,'Account already exists')
    return {'registered':True}
@router.post('/login')
def login(p:Credentials,req:Request,response:Response):
    limit('login:'+str(req.client.host),10)
    rows=db('SELECT * FROM nexus10_users WHERE email=:e',e=p.email.strip().lower())
    if not rows or not verify(p.password,rows[0]['password']):raise HTTPException(401,'Invalid credentials')
    token=secrets.token_urlsafe(32)
    db("INSERT INTO nexus10_sessions VALUES(:t,:u,now()+interval '12 hours')",t=token_hash(token),u=rows[0]['id'])
    response.set_cookie('nexus10',token,httponly=True,samesite='strict',secure=bool(os.getenv('VERCEL')) or os.getenv('NEXUS_COOKIE_SECURE')=='1',max_age=43200,path='/')
    return {'email':rows[0]['email'],'role':rows[0]['role']}
@router.post('/logout')
def logout(req:Request,response:Response):
    db('DELETE FROM nexus10_sessions WHERE token=:t',t=token_hash(req.cookies.get('nexus10','')));response.delete_cookie('nexus10');return {'ok':True}
@router.get('/me')
def me(u=Depends(user)):return u
class Item(BaseModel):
    kind:str=Field(pattern='^(project|lab|resume|interview|career|note)$')
    title:str=Field(min_length=1,max_length=200)
    content:str=Field(max_length=20000)
@router.get('/items')
def items(u=Depends(user)):return db('SELECT * FROM nexus10_items WHERE user_id=:u ORDER BY created_at DESC LIMIT 200',u=u['id'])
@router.post('/items')
def save(p:Item,u=Depends(user)):
    return db('INSERT INTO nexus10_items(id,user_id,kind,title,content) VALUES(:i,:u,:k,:t,:c) RETURNING id',i=uuid.uuid4(),u=u['id'],k=p.kind,t=p.title,c=p.content)[0]
@router.delete('/items/{id}')
def remove(id:uuid.UUID,u=Depends(user)):
    db('DELETE FROM nexus10_items WHERE id=:i AND user_id=:u',i=id,u=u['id']);return {'ok':True}
@router.post('/coach')
async def coach(p:Item,u=Depends(user)):
    limit('ai:'+str(u['id']),4)
    r=await generate_ai(prompt=p.title+'\n'+p.content,system='Educational assistant. For '+p.kind+' provide practical guidance; do not invent credentials or guarantee jobs.',max_tokens=2048)
    return {'text':r['text']}
class Code(BaseModel):
    source:str=Field(max_length=8000)
@router.post('/run')
def run(p:Code,u=Depends(user)):
    if os.getenv('VERCEL') or os.getenv('NEXUS_LOCAL_SANDBOX')!='1':raise HTTPException(503,'Local sandbox disabled')
    limit('run:'+str(u['id']),3)
    name='nexus10-'+uuid.uuid4().hex
    args=['docker','run','--name',name,'--rm','-i','--pull=never','--network=none','--read-only','--cap-drop=ALL','--security-opt=no-new-privileges','--memory=96m','--cpus=.5','--pids-limit=16','--user=65534:65534','--log-driver=none','python:3.12-alpine','python','-I','-B','-c','import sys; exec(sys.stdin.read())']
    try:
        # Output is bounded inside the container by the wrapper.
        wrapper='import resource\nresource.setrlimit(resource.RLIMIT_FSIZE,(65536,65536))\nimport sys\nclass B:\n def __init__(self): self.n=0\n def write(self,s):\n  self.n+=len(s)\n  if self.n>8192: raise SystemExit("Output limit")\n  return sys.__stdout__.write(s)\n def flush(self): sys.__stdout__.flush()\nsys.stdout=B()\nsys.stderr=B()\n'+p.source
        r=subprocess.run(args,input=wrapper,text=True,capture_output=True,timeout=8)
        return {'output':(r.stdout+r.stderr)[:8192],'exit_code':r.returncode}
    except subprocess.TimeoutExpired:raise HTTPException(408,'Execution timed out')
    finally:subprocess.run(['docker','rm','-f',name],capture_output=True,timeout=5)
@router.get('/admin')
def stats(u=Depends(admin)):
    return db('SELECT (SELECT count(*) FROM nexus10_users) AS users,(SELECT count(*) FROM nexus10_items) AS items,(SELECT count(*) FROM nexus10_sessions WHERE expires>now()) AS active_sessions')[0]
@router.get('/health')
def health():db('SELECT 1');return {'status':'ok'}
