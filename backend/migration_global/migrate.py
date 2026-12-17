from pathlib import Path
import json
from sqlalchemy import text
from app.core.database import engine
p=Path(__file__).parent
with engine.begin() as c:
    for s in (p/'migration.sql').read_text().split(';'):
        if s.strip():c.execute(text(s))
    for row in json.loads((p/'catalog.json').read_text()):
        c.execute(text('INSERT INTO nexus_global_exams(code,name,country,category,source) VALUES (:code,:name,:country,:category,:source) ON CONFLICT DO NOTHING'),row)
