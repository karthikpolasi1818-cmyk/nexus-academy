import json, os, random
from datetime import datetime, timezone, timedelta
from uuid import uuid4, UUID
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from sqlalchemy import text
from app.core.database import engine
from app.services.ai_provider import generate_ai
from app.api.ultimate import user, limit
router=APIRouter(prefix='/api/v1/exam-prep')
def q(sql,**p):
    with engine.begin() as c:
        r=c.execute(text(sql),p)
        return [dict(x) for x in r.mappings()] if r.returns_rows else []
def exam(code,u):
    rows=q('SELECT e.code,e.name,e.category,e.source,COALESCE(s.syllabus,e.syllabus) AS syllabus FROM nexus_exam_catalog e LEFT JOIN nexus_cloud_exam_syllabus s ON s.code=e.code AND s.owner=:u WHERE e.code=:c',c=code,u=u['id'])
    if not rows: raise HTTPException(404,'Unknown exam')
    return rows[0]
class Catalog(BaseModel):
    code:str=Field(pattern=r'^[A-Z0-9-]{1,60}$'); name:str=Field(min_length=1,max_length=200); category:str; source:str=Field(pattern=r'^https://'); syllabus:list[str]=Field(default_factory=list,max_length=200)
class Study(BaseModel):
    topic:str=Field(min_length=1,max_length=250); days:int=Field(default=30,ge=1,le=365); hours:int=Field(default=3,ge=1,le=16)
class Mock(BaseModel):
    topic:str=Field(min_length=1,max_length=250); count:int=Field(default=5,ge=1,le=20); minutes:int=Field(default=10,ge=1,le=180); correct:float=Field(default=1,gt=0,le=100); penalty:float=Field(default=0,ge=0,le=100)
class Answers(BaseModel):
    answers:dict[str,int]=Field(default_factory=dict)
class Notice(BaseModel):
    title:str=Field(min_length=1,max_length=250); source:str=Field(pattern=r'^https://'); due_at:datetime
class Question(BaseModel):
    question:str=Field(min_length=5,max_length=3000); options:list[str]=Field(min_length=4,max_length=4); answer:int=Field(ge=0,le=3); explanation:str
@router.get('/catalog')
def catalog(u=Depends(user)):
    return q("SELECT e.code,e.name,e.category,e.source,COALESCE(s.syllabus,e.syllabus) AS syllabus FROM nexus_exam_catalog e LEFT JOIN nexus_cloud_exam_syllabus s ON s.code=e.code AND s.owner=:u ORDER BY e.category,e.name",u=u['id'])
@router.put('/catalog')
def save_catalog(r:Catalog,u=Depends(user)):
    if not q('SELECT code FROM nexus_exam_catalog WHERE code=:c',c=r.code):
        if u['role']!='admin':raise HTTPException(403,'Only administrators may add exam authorities')
        q('INSERT INTO nexus_exam_catalog(code,name,category,source,syllabus) VALUES (:c,:n,:g,:s,CAST(:y AS jsonb)) ON CONFLICT DO NOTHING',c=r.code,n=r.name,g=r.category,s=r.source,y='[]')
    q('INSERT INTO nexus_cloud_exam_syllabus(owner,code,syllabus) VALUES (:u,:c,CAST(:y AS jsonb)) ON CONFLICT(owner,code) DO UPDATE SET syllabus=EXCLUDED.syllabus',u=u['id'],c=r.code,y=json.dumps(r.syllabus))
    return exam(r.code,u)
@router.post('/{code}/notes')
async def notes(code:str,r:Study,u=Depends(user)):
    e=exam(code,u); old=q('SELECT content FROM nexus_cloud_exam_notes WHERE owner=:u AND code=:c AND topic=:t',u=u["id"],c=code,t=r.topic)
    if old:return old[0]
    limit('ai:'+str(u['id']),4)
    result=await generate_ai(f'Write original study notes for {e["name"]}, topic {r.topic}. Include concepts, examples, practice and revision. Do not claim official syllabus or past questions.',max_tokens=4096)
    return q('INSERT INTO nexus_cloud_exam_notes(owner,code,topic,content) VALUES (:u,:c,:t,:v) ON CONFLICT(owner,code,topic) DO UPDATE SET content=EXCLUDED.content RETURNING content',u=u["id"],c=code,t=r.topic,v=result['text'])[0]
@router.post('/{code}/plan')
async def plan(code:str,r:Study,u=Depends(user)):
    e=exam(code,u); limit("ai:"+str(u["id"]),4); result=await generate_ai(f'Create a practical {r.days}-day study plan, {r.hours} hours/day, for {e["name"]}, focus {r.topic}. Use these user-entered syllabus topics if available: {e["syllabus"]}. Label assumptions; no official dates.',max_tokens=4096)
    return q('INSERT INTO nexus_cloud_exam_plans(owner,code,content) VALUES (:u,:c,:v) RETURNING *',u=u["id"],c=code,v=result['text'])[0]
@router.get('/{code}/plans')
def plans(code:str,u=Depends(user)):return q('SELECT * FROM nexus_cloud_exam_plans WHERE owner=:u AND code=:c ORDER BY id DESC',u=u["id"],c=code)
@router.post('/{code}/mock')
async def mock(code:str,r:Mock,u=Depends(user)):
    e=exam(code,u)
    if r.penalty>r.correct:raise HTTPException(422,'Penalty exceeds marks')
    limit('ai:'+str(u['id']),4)
    result=await generate_ai(f'Generate exactly {r.count} original practice MCQs for {e["name"]}, topic {r.topic}. Never claim these are previous-year questions. JSON object questions array, each with question, options (four strings), answer (zero-based index), explanation.',max_tokens=8192,json_mode=True)
    try:
        items=[Question.model_validate(x).model_dump() for x in json.loads(result['text'])['questions']]
        if len(items)!=r.count:raise ValueError()
    except Exception:raise HTTPException(502,'Invalid generated questions; retry')
    ids=[]
    for item in items:
        ids.append(q('INSERT INTO nexus_cloud_exam_questions(owner,code,topic,body) VALUES (:u,:c,:t,CAST(:b AS jsonb)) RETURNING id',u=u["id"],c=code,t=r.topic,b=json.dumps(item))[0]['id'])
    mid=str(uuid4()); end=datetime.now(timezone.utc)+timedelta(minutes=r.minutes)
    q('INSERT INTO nexus_cloud_exam_attempts(id,owner,code,question_ids,deadline,correct,penalty) VALUES (:i,:u,:c,CAST(:j AS jsonb),:d,:m,:p)',i=mid,u=u["id"],c=code,j=json.dumps(ids),d=end,m=r.correct,p=r.penalty)
    return {'id':mid,'deadline':end,'questions':[{'id':i,'question':x['question'],'options':x['options']} for i,x in zip(ids,items)]}
@router.post('/attempt/{mid}/grade')
def grade(mid:UUID,r:Answers,u=Depends(user)):
    with engine.begin() as c:
        a=c.execute(text('SELECT * FROM nexus_cloud_exam_attempts WHERE id=:i AND owner=:u FOR UPDATE'),{'i':str(mid),'u':u["id"]}).mappings().first()
        if not a:raise HTTPException(404,'Attempt not found')
        if a['result'] is not None:return a['result']
        expired=datetime.now(timezone.utc)>a['deadline']+timedelta(seconds=5)
        answers={} if expired else r.answers
        rows=c.execute(text('SELECT id,body FROM nexus_cloud_exam_questions WHERE id = ANY(:ids) AND owner=:u'),{'ids':a['question_ids'],'u':u["id"]}).mappings().all()
        correct=wrong=0; review=[]
        for row in rows:
            b=row['body']; selected=answers.get(str(row['id']))
            if selected is not None and selected not in range(4):raise HTTPException(422,'Invalid option')
            correct+=selected==b['answer']; wrong+=selected is not None and selected!=b['answer']; review.append(dict(b,id=row['id'],selected=selected))
        result={'score':correct*a['correct']-wrong*a['penalty'],'maximum':len(rows)*a['correct'],'correct':correct,'wrong':wrong,'unanswered':len(rows)-correct-wrong,'expired':expired,'review':review}
        c.execute(text('UPDATE nexus_cloud_exam_attempts SET result=CAST(:r AS jsonb) WHERE id=:i'),{'r':json.dumps(result),'i':str(mid)})
        return result
@router.get('/{code}/analytics')
def analytics(code:str,u=Depends(user)):return q('SELECT id,created_at,result FROM nexus_cloud_exam_attempts WHERE owner=:u AND code=:c AND result IS NOT NULL ORDER BY created_at DESC LIMIT 100',u=u["id"],c=code)
@router.get('/{code}/notices')
def notices(code:str,u=Depends(user)):return q('SELECT * FROM nexus_cloud_exam_notices WHERE owner=:u AND code=:c ORDER BY due_at',u=u["id"],c=code)
@router.post('/{code}/notices')
def notice(code:str,r:Notice,u=Depends(user)):
    exam(code,u); return q('INSERT INTO nexus_cloud_exam_notices(owner,code,title,source,due_at) VALUES (:u,:c,:t,:s,:d) RETURNING *',u=u["id"],c=code,t=r.title,s=r.source,d=r.due_at)[0]
