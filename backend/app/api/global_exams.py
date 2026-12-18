import json, os
from datetime import datetime, timezone, timedelta
from uuid import uuid4, UUID
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field, HttpUrl
from sqlalchemy import text
from app.core.database import engine
from app.services.ai_provider import generate_ai

from app.api.ultimate import user, admin, limit

def local_only():
    if os.getenv('NEXUS_GLOBAL_DISABLED') == '1':
        raise HTTPException(403,'Workspace disabled')
router=APIRouter(prefix='/api/v1/global-exams',dependencies=[Depends(local_only)])
def query(sql, **params):
    with engine.begin() as c:
        r=c.execute(text(sql),params)
        return [dict(x) for x in r.mappings()] if r.returns_rows else []
class Exam(BaseModel):
    code:str=Field(pattern=r'^[A-Z0-9-]{1,80}$'); name:str=Field(min_length=1,max_length=250); country:str=Field(min_length=1,max_length=100); category:str=Field(min_length=1,max_length=100); source:HttpUrl
class Paper(BaseModel):
    code:str; year:int=Field(ge=1900,le=2100); title:str=Field(min_length=1,max_length=250); language:str=Field(min_length=1,max_length=80); source:HttpUrl; pdf:HttpUrl; answer_key:HttpUrl|None=None; reviewed_by:str=Field(min_length=1,max_length=100); confirmed:bool
class Ask(BaseModel):
    question:str=Field(min_length=1,max_length=8000); language:str=Field(default='English',max_length=80)
class MockRequest(Ask):
    count:int=Field(default=5,ge=1,le=10); minutes:int=Field(default=10,ge=1,le=120)
class Question(BaseModel):
    question:str; options:list[str]=Field(min_length=4,max_length=4); answer:int=Field(ge=0,le=3); explanation:str
class Answers(BaseModel):
    answers:dict[int,int]
@router.get('/catalog')
def catalog():return query('SELECT * FROM nexus_global_exams ORDER BY country,name')
@router.put('/catalog')
def save_exam(r:Exam,u=Depends(admin)):
    return query('INSERT INTO nexus_global_exams VALUES (:code,:name,:country,:category,:source) ON CONFLICT(code) DO UPDATE SET name=EXCLUDED.name,country=EXCLUDED.country,category=EXCLUDED.category,source=EXCLUDED.source RETURNING *',**r.model_dump(mode='json'))[0]
@router.get('/papers/{code}')
def papers(code:str):return query('SELECT * FROM nexus_global_papers WHERE code=:code ORDER BY year DESC',code=code)
@router.post('/papers')
def save_paper(r:Paper,u=Depends(admin)):
    if not r.confirmed:raise HTTPException(422,'Manual source review required')
    if any(u and u.scheme!='https' for u in (r.source,r.pdf,r.answer_key)):raise HTTPException(422,'HTTPS required')
    return query('INSERT INTO nexus_global_papers(code,year,title,language,source,pdf,answer_key,reviewed_by) VALUES (:code,:year,:title,:language,:source,:pdf,:answer_key,:reviewed_by) ON CONFLICT(code,year,title,language) DO UPDATE SET source=EXCLUDED.source,pdf=EXCLUDED.pdf,answer_key=EXCLUDED.answer_key,reviewed_by=EXCLUDED.reviewed_by,reviewed_at=now() RETURNING *',**r.model_dump(mode='json',exclude={'confirmed'}))[0]
@router.post('/explain')
async def explain(r:Ask,u=Depends(user)):
    limit('ai:'+str(u['id']),4)
    result=await generate_ai(r.question,system=f'Explain the supplied question in {r.language}. Show reasoning and uncertainty. Do not claim official provenance.',max_tokens=4096)
    return {'content':result['text']}
@router.post('/mock/{code}')
async def mock(code:str,r:MockRequest,u=Depends(user)):
    exams=query('SELECT name FROM nexus_global_exams WHERE code=:code',code=code)
    if not exams:raise HTTPException(404,'Unknown exam')
    limit('ai:'+str(u['id']),4)
    result=await generate_ai(f'Create {r.count} original practice MCQs for {exams[0]["name"]}, topic {r.question}, language {r.language}. JSON object with questions array, each question, options (4 strings), answer (zero-based index), explanation. Never claim historical provenance.',max_tokens=8192,json_mode=True)
    try:
        items=[Question.model_validate(x).model_dump() for x in json.loads(result['text'])['questions']]
        if len(items)!=r.count:raise ValueError()
    except Exception:raise HTTPException(502,'Invalid AI output; retry')
    id=str(uuid4()); deadline=datetime.now(timezone.utc)+timedelta(minutes=r.minutes)
    query('INSERT INTO nexus_cloud_global_mocks(id,owner,code,questions,deadline) VALUES (:id,:u,:code,CAST(:questions AS jsonb),:deadline)',id=id,u=u["id"],code=code,questions=json.dumps(items),deadline=deadline)
    return {'id':id,'deadline':deadline,'questions':[{'question':x['question'],'options':x['options']} for x in items]}
@router.post('/grade/{id}')
def grade(id:UUID,r:Answers,u=Depends(user)):
    with engine.begin() as c:
        a=c.execute(text('SELECT * FROM nexus_cloud_global_mocks WHERE id=:id AND owner=:u FOR UPDATE'),{'id':str(id),'u':u["id"]}).mappings().first()
        if not a:raise HTTPException(404,'Unknown attempt')
        if a['result'] is not None:return a['result']
        expired=datetime.now(timezone.utc)>a['deadline']
        answers={} if expired else r.answers
        result={'score':sum(answers.get(i)==x['answer'] for i,x in enumerate(a['questions'])),'maximum':len(a['questions']),'expired':expired,'review':a['questions']}
        c.execute(text('UPDATE nexus_cloud_global_mocks SET result=CAST(:result AS jsonb) WHERE id=:id'),{'id':str(id),'result':json.dumps(result)})
        return result
