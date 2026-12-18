import json
from datetime import datetime, timezone, timedelta
from uuid import uuid4, UUID
from typing import Literal, Any
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field, model_validator
from sqlalchemy import text
from app.core.database import engine
from app.services.ai_provider import generate_ai
from app.api.scoring_v5 import grade
from app.api.ultimate import user, limit
router=APIRouter(prefix='/api/v1/advanced-exams')
def query(sql,**p):
    with engine.begin() as c:
        r=c.execute(text(sql),p)
        return [dict(x) for x in r.mappings()] if r.returns_rows else []
class Question(BaseModel):
    kind:Literal['mcq','msq','nat','descriptive']; question:str=Field(min_length=1,max_length=8000); options:list[str]=Field(default_factory=list,max_length=8); answer:Any; explanation:str; tolerance:float=Field(default=0,ge=0,le=100); marks:float=Field(gt=0,le=20); negative:float=Field(ge=0,le=20)
    @model_validator(mode='after')
    def validate_answer(self):
        if self.negative>self.marks: raise ValueError('Penalty exceeds marks')
        if self.kind=='mcq' and not (len(self.options)>=2 and type(self.answer) is int and 0<=self.answer<len(self.options)): raise ValueError('Invalid MCQ')
        if self.kind=='msq' and not (len(self.options)>=2 and isinstance(self.answer,list) and len(self.answer)>=2 and all(type(i) is int and 0<=i<len(self.options) for i in self.answer) and len(set(self.answer))==len(self.answer)): raise ValueError('Invalid MSQ')
        if self.kind=='nat' and not (type(self.answer) in (int,float) and abs(self.answer)<1e100): raise ValueError('Invalid NAT')
        if self.kind=='descriptive' and not isinstance(self.answer,str): raise ValueError('Invalid rubric')
        return self
class Pattern(BaseModel):
    code:str=Field(pattern=r'^[A-Z0-9-]{1,80}$'); topic:str=Field(min_length=1,max_length=200); language:str=Field(default='English',max_length=80); difficulty:Literal['easy','medium','hard','adaptive']='adaptive'; kinds:list[Literal['mcq','msq','nat','descriptive']]=Field(min_length=1,max_length=20); minutes:int=Field(ge=1,le=180); marks:float=Field(default=2,gt=0,le=20); negative:float=Field(default=0,ge=0,le=20)
class Answer(BaseModel):
    index:int=Field(ge=0,le=19); answer:Any
class Explain(BaseModel):
    index:int=Field(ge=0,le=19); language:str=Field(default='English',max_length=80)
def public(q):return {k:v for k,v in q.items() if k not in ('answer','explanation','tolerance')}
@router.get('/catalog')
def catalog():return query('SELECT * FROM nexus_global_exams ORDER BY country,name')
@router.get('/bank')
def bank(code:str,u=Depends(user)):return query("SELECT id,code,topic,difficulty,payload - 'answer' - 'explanation' - 'tolerance' AS payload FROM nexus_cloud_v5_questions WHERE owner=:u AND code=:code ORDER BY created_at DESC LIMIT 100",u=u['id'],code=code)
@router.get('/analytics')
def analytics(code:str,u=Depends(user)):return query('SELECT id,created_at,result FROM nexus_cloud_v5_attempts WHERE owner=:u AND code=:code AND result IS NOT NULL ORDER BY created_at DESC LIMIT 100',u=u["id"],code=code)
@router.post('/start')
async def start(p:Pattern,u=Depends(user)):
    if p.negative>p.marks:raise HTTPException(422,'Penalty exceeds marks')
    exams=query('SELECT name FROM nexus_global_exams WHERE code=:code',code=p.code)
    if not exams:raise HTTPException(404,'Unknown exam')
    difficulty=p.difficulty
    if difficulty=='adaptive':
        past=analytics(p.code,u); ratios=[r['result']['score']/r['result']['maximum'] for r in past if r['result']['maximum']>0]; avg=sum(ratios)/len(ratios) if ratios else .5; difficulty='hard' if avg>=.8 else 'easy' if avg<.4 else 'medium'
    prompt=f'Create original practice questions for {exams[0]["name"]}, topic {p.topic}, language {p.language}, difficulty {difficulty}. Exactly these kinds in order: {p.kinds}. JSON object questions array; each kind, question, options, answer (MCQ zero-based integer, MSQ array of indices, NAT number, descriptive rubric string), explanation, tolerance (NAT absolute tolerance). Never claim official provenance.'
    limit("ai:"+str(u["id"]),4)
    try:
        raw=await generate_ai(prompt,max_tokens=8192,json_mode=True)
        items=[Question.model_validate({**q,'marks':p.marks,'negative':p.negative if q.get('kind')=='mcq' else 0}).model_dump() for q in json.loads(raw['text'])['questions']]
        if [q['kind'] for q in items]!=p.kinds:raise ValueError('Wrong pattern')
    except Exception:raise HTTPException(502,'AI output invalid or unavailable; retry')
    id=str(uuid4()); deadline=datetime.now(timezone.utc)+timedelta(minutes=p.minutes)
    with engine.begin() as c:
        for q in items:c.execute(text('INSERT INTO nexus_cloud_v5_questions(id,owner,code,topic,difficulty,payload) VALUES (:id,:u,:code,:topic,:difficulty,CAST(:payload AS jsonb))'),dict(id=str(uuid4()),u=u["id"],code=p.code,topic=p.topic,difficulty=difficulty,payload=json.dumps(q)))
        c.execute(text('INSERT INTO nexus_cloud_v5_attempts(id,owner,code,questions,deadline) VALUES (:id,:u,:code,CAST(:questions AS jsonb),:deadline)'),dict(id=id,u=u["id"],code=p.code,questions=json.dumps(items),deadline=deadline))
    return dict(id=id,deadline=deadline,questions=[public(q) for q in items],difficulty=difficulty)
def locked(c,id,u):
    a=c.execute(text('SELECT * FROM nexus_cloud_v5_attempts WHERE id=:id AND owner=:u FOR UPDATE'),{'id':str(id),'u':u["id"]}).mappings().first()
    if not a:raise HTTPException(404,'Unknown attempt')
    return a
@router.put('/answer/{id}')
def save(id:UUID,p:Answer,u=Depends(user)):
    with engine.begin() as c:
        a=locked(c,id,u)
        if a['result'] is not None or datetime.now(timezone.utc)>=a['deadline']:raise HTTPException(409,'Attempt closed')
        if p.index>=len(a['questions']) or len(json.dumps(p.answer))>12000:raise HTTPException(422,'Invalid answer')
        answers=dict(a['answers']);answers[str(p.index)]=p.answer
        c.execute(text('UPDATE nexus_cloud_v5_attempts SET answers=CAST(:a AS jsonb) WHERE id=:id'),dict(a=json.dumps(answers),id=str(id)))
    return {'saved':True}
@router.post('/finish/{id}')
def finish(id:UUID,u=Depends(user)):
    with engine.begin() as c:
        a=locked(c,id,u)
        if a['result'] is not None:return a['result']
        review=[]
        for i,q in enumerate(a['questions']):
            answer=a['answers'].get(str(i)); score,status=grade(q,answer);review.append(dict(**q,response=answer,score=score,status=status))
        result=dict(score=sum(q['score'] for q in review),maximum=sum(q['marks'] for q in review if q['kind']!='descriptive'),pending=sum(q['status']=='pending_review' for q in review),review=review)
        c.execute(text('UPDATE nexus_cloud_v5_attempts SET result=CAST(:r AS jsonb) WHERE id=:id'),dict(r=json.dumps(result),id=str(id)))
        return result
@router.post('/explain/{id}')
async def explain(id:UUID,p:Explain,u=Depends(user)):
    rows=query('SELECT result FROM nexus_cloud_v5_attempts WHERE id=:id AND owner=:u',id=str(id),u=u["id"])
    if not rows or rows[0]['result'] is None:raise HTTPException(409,'Finish attempt first')
    review=rows[0]['result']['review']
    if p.index>=len(review):raise HTTPException(422,'Invalid index')
    limit("ai:"+str(u["id"]),4)
    r=await generate_ai(json.dumps(review[p.index]),system=f'Explain this original practice question in {p.language}. For descriptive answers provide provisional rubric feedback, not official marks.',max_tokens=2048)
    return {'content':r['text']}
