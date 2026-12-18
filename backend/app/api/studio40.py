import os, secrets, smtplib, asyncio, ssl
from email.message import EmailMessage
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from sqlalchemy import text
from app.api.ultimate import db, user, limit, cloud_ai_budget

from app.core.database import engine
router=APIRouter(prefix='/api/v1/studio40')
class Ask(BaseModel):
    question:str=Field(min_length=1,max_length=8000)
@router.post('/stream')
async def stream(p:Ask,u=Depends(user)):
    limit('stream40:'+str(u['id']),3)
    await asyncio.to_thread(cloud_ai_budget)
    from google import genai
    from google.genai import types
    client=genai.Client(api_key=os.environ['GEMINI_API_KEY'],http_options=types.HttpOptions(timeout=120000))
    async def chunks():
        try:
            async for part in await client.aio.models.generate_content_stream(model=os.getenv('GEMINI_MODEL','gemini-3.1-flash-lite'),contents=p.question,config=types.GenerateContentConfig(max_output_tokens=4096)):
                if part.text:yield part.text
        except Exception:yield '\n[AI stream interrupted]'
        finally:await client.aio.aclose()
    return StreamingResponse(chunks(),media_type='text/plain',headers={'Cache-Control':'no-store'})
