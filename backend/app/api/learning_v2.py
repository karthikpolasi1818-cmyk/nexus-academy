import json, os
from uuid import UUID, uuid4
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from sqlalchemy import text
from app.core.database import engine
from app.services.ai_provider import generate_ai
from google import genai
from google.genai import types

router = APIRouter(prefix='/api/v1/learning-v2')
# Local single-user workspace; never expose publicly without authentication.
class Request(BaseModel):
    subject: str = Field(min_length=1,max_length=250)
    level: str = 'Absolute Beginner'
class Answer(BaseModel):
    answers: list[int]
class Progress(BaseModel):
    completed: bool

def query(sql, **params):
    with engine.begin() as c:
        r=c.execute(text(sql),params)
        return [dict(x) for x in r.mappings()] if r.returns_rows else []

def course(cid):
    rows=query('SELECT * FROM nexus_v2_courses WHERE id=:id',id=str(cid))
    if not rows: raise HTTPException(404,'Course not found')
    return rows[0]

def chapter(cid,i):
    c=course(cid)
    if not 0<=i<len(c['chapters']): raise HTTPException(404,'Chapter not found')
    return c,c['chapters'][i]

@router.get('/courses')
def courses():
    return query('SELECT * FROM nexus_v2_courses ORDER BY created_at DESC')

@router.post('/courses')
async def create(r:Request):
    old=query('SELECT * FROM nexus_v2_courses WHERE subject=:s AND level=:l',s=r.subject.strip(),l=r.level)
    if old:return old[0]
    result=await generate_ai(f'Create 8 to 12 sequential chapter titles for {r.subject}, level {r.level}. Return JSON object with chapters array of strings only.',max_tokens=1500,json_mode=True)
    chapters=json.loads(result['text'])['chapters']
    if not isinstance(chapters,list) or not 1<=len(chapters)<=30 or not all(isinstance(x,str) and 0<len(x)<=250 for x in chapters): raise HTTPException(502,'Invalid curriculum')
    return query('INSERT INTO nexus_v2_courses(id,subject,level,chapters) VALUES (:id,:s,:l,CAST(:ch AS jsonb)) ON CONFLICT(subject,level) DO UPDATE SET subject=EXCLUDED.subject RETURNING *',id=str(uuid4()),s=r.subject.strip(),l=r.level,ch=json.dumps(chapters))[0]

@router.get('/courses/{cid}/progress')
def progress(cid:UUID):
    course(cid)
    return query('SELECT chapter,completed FROM nexus_v2_progress WHERE course_id=:id',id=str(cid))

@router.put('/courses/{cid}/chapters/{i}/progress')
def mark(cid:UUID,i:int,r:Progress):
    chapter(cid,i)
    query('INSERT INTO nexus_v2_progress(course_id,chapter,completed) VALUES (:id,:i,:v) ON CONFLICT(course_id,chapter) DO UPDATE SET completed=EXCLUDED.completed',id=str(cid),i=i,v=r.completed)
    return {'completed':r.completed}

@router.get('/courses/{cid}/chapters/{i}/notes')
def notes(cid:UUID,i:int):
    c,title=chapter(cid,i)
    def events():
        def event(kind,**kw):return json.dumps({'type':kind,**kw})+'\n'
        try:
            cached=query('SELECT content FROM nexus_v2_notes WHERE course_id=:id AND chapter=:i',id=str(cid),i=i)
            if cached:
                yield event('text',text=cached[0]['content']);yield event('done',cached=True);return
            parts=[]; finish=''
            with genai.Client(api_key=os.environ['GEMINI_API_KEY'],http_options=types.HttpOptions(timeout=120000)) as client:
                for chunk in client.models.generate_content_stream(model=os.getenv('GEMINI_MODEL','gemini-3.1-flash-lite'),contents=f'Write detailed Markdown study notes with examples, exercises and summary for {c["subject"]}: {title}, level {c["level"]}.',config=types.GenerateContentConfig(max_output_tokens=4096)):
                    if chunk.candidates and chunk.candidates[0].finish_reason:finish=str(chunk.candidates[0].finish_reason)
                    if chunk.text:parts.append(chunk.text);yield event('text',text=chunk.text)
            content=''.join(parts)
            if not content.strip() or not finish.endswith('STOP'):raise RuntimeError('Incomplete generation')
            query('INSERT INTO nexus_v2_notes(course_id,chapter,content) VALUES (:id,:i,:v) ON CONFLICT DO NOTHING',id=str(cid),i=i,v=content)
            yield event('done',cached=False)
        except Exception:yield event('error',message='Notes generation failed or was incomplete. Retry.')
    return StreamingResponse(events(),media_type='application/x-ndjson',headers={'Cache-Control':'no-store','X-Accel-Buffering':'no'})

@router.post('/courses/{cid}/chapters/{i}/quiz')
async def quiz(cid:UUID,i:int):
    c,title=chapter(cid,i)
    result=await generate_ai(f'Create 5 multiple choice questions on {c["subject"]}: {title}, level {c["level"]}. JSON object questions array, each with question string, options array of four strings, correct integer zero-based, explanation string.',max_tokens=2500,json_mode=True)
    questions=json.loads(result['text'])['questions']
    if not isinstance(questions,list) or len(questions)!=5 or not all(isinstance(q['question'],str) and len(q['options'])==4 and all(isinstance(x,str) for x in q['options']) and type(q['correct']) is int and 0<=q['correct']<4 and isinstance(q['explanation'],str) for q in questions):raise HTTPException(502,'Invalid quiz')
    qid=str(uuid4());query('INSERT INTO nexus_v2_quizzes(id,course_id,chapter,questions) VALUES (:id,:c,:i,CAST(:q AS jsonb))',id=qid,c=str(cid),i=i,q=json.dumps(questions))
    return {'id':qid,'questions':[{'question':q['question'],'options':q['options']} for q in questions]}

@router.post('/quizzes/{qid}/grade')
def grade(qid:UUID,r:Answer):
    rows=query('SELECT questions FROM nexus_v2_quizzes WHERE id=:id',id=str(qid))
    if not rows:raise HTTPException(404,'Quiz not found')
    qs=rows[0]['questions']
    if len(r.answers)!=len(qs) or any(a not in range(4) for a in r.answers):raise HTTPException(422,'Invalid answers')
    results=[{'correct':a==q['correct'],'answer':q['correct'],'explanation':q['explanation']} for a,q in zip(r.answers,qs)]
    return {'score':sum(x['correct'] for x in results),'results':results}
