"""Additive schema and catalog installation serialized by transaction lock."""
import json
from pathlib import Path
from sqlalchemy import text
from app.core.database import Base, engine
from app.models import learning, notes
from app.services.seed import DEPARTMENTS
import re
def initialize():
    directory=Path(__file__).parent
    with engine.begin() as c:
        c.execute(text('SELECT pg_advisory_xact_lock(712039221)'))
        c.execute(text('CREATE TABLE IF NOT EXISTS nexus_cloud_schema_versions (version text PRIMARY KEY, applied_at timestamptz DEFAULT now())'))
        if c.execute(text("SELECT 1 FROM nexus_cloud_schema_versions WHERE version='cloud-repair-1'")).scalar():
            return
        Base.metadata.create_all(bind=c)
        for sql in (directory/'cloud_schema.sql').read_text(encoding='utf-8').split(';'):
            if sql.strip():c.exec_driver_sql(sql)
        dep_data=[dict(name=name,slug=re.sub(r'[^a-z0-9]+','-',name.lower()).strip('-'),description=f'Explore learning opportunities in {name}.') for name in DEPARTMENTS]
        c.execute(text("INSERT INTO departments(name,slug,description) SELECT name,slug,description FROM jsonb_to_recordset(CAST(:rows AS jsonb)) AS d(name text,slug text,description text) ON CONFLICT DO NOTHING"),dict(rows=json.dumps(dep_data)))
        data=json.loads((directory/'catalog_data.json').read_text(encoding='utf-8-sig'))
        names=set(c.execute(text('SELECT name FROM departments')).scalars())
        if set(g['department'] for g in data)-names:
            raise RuntimeError('Course catalog department mismatch')
        subjects=[dict(department=g['department'],title=t,description=f'Explore {t}. Generate a personalized outline or ask the AI Professor to begin.') for g in data for t in g['subjects']]
        c.execute(text("""INSERT INTO courses(department_id,title,description,level,status,duration_hours,published)
            SELECT DISTINCT d.id,s.title,s.description,'All levels','outline',0,true
            FROM jsonb_to_recordset(CAST(:rows AS jsonb)) AS s(department text,title text,description text)
            JOIN departments d ON d.name=s.department
            WHERE NOT EXISTS(SELECT 1 FROM courses c WHERE c.department_id=d.id AND c.title=s.title)"""),dict(rows=json.dumps(subjects)))
        exams=(directory/'cloud_exam_catalog.json').read_text(encoding='utf-8')
        c.execute(text("INSERT INTO nexus_global_exams(code,name,country,category,source) SELECT code,name,country,category,source FROM jsonb_to_recordset(CAST(:rows AS jsonb)) AS e(code text,name text,country text,category text,source text) ON CONFLICT DO NOTHING"),dict(rows=exams))
        c.execute(text("INSERT INTO nexus_exam_catalog(code,name,category,source,syllabus) SELECT code,name,category,source,'[]' FROM jsonb_to_recordset(CAST(:rows AS jsonb)) AS e(code text,name text,country text,category text,source text) ON CONFLICT DO NOTHING"),dict(rows=exams))
        c.execute(text("INSERT INTO nexus_cloud_schema_versions(version) VALUES('cloud-repair-1')"))
