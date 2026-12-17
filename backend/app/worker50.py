"""Single-job PostgreSQL advisory locks survive process crashes only until disconnect."""
import os,time,logging
from sqlalchemy import text
from app.core.database import engine
from app.api.studio35 import process
logging.basicConfig(level=logging.INFO)
while True:
    try:
        with engine.connect() as lock:
            if not lock.execute(text('SELECT pg_try_advisory_lock(503500)')).scalar():
                time.sleep(3); continue
            try:
                with engine.begin() as c:
                    c.execute(text("UPDATE nexus35_jobs SET state='queued' WHERE state='running'"))
                    job=c.execute(text("SELECT id FROM nexus35_jobs WHERE state='queued' ORDER BY updated LIMIT 1")).scalar()
                    c.execute(text('DELETE FROM nexus40_tokens WHERE expires<=now()'))
                    c.execute(text('DELETE FROM nexus10_sessions WHERE expires<=now()'))
                if job: process(job)
            finally:
                lock.execute(text('SELECT pg_advisory_unlock(503500)'))
        time.sleep(2)
    except Exception:
        logging.exception('Worker iteration failed'); time.sleep(10)
