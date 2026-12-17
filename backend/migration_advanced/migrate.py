from pathlib import Path
from sqlalchemy import text
from app.core.database import engine
with engine.begin() as c:
    c.execute(text('SELECT 1 FROM nexus_global_exams LIMIT 1'))
    for s in Path(__file__).with_name('migration.sql').read_text().split(';'):
        if s.strip():c.execute(text(s))
