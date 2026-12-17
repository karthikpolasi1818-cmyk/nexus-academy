from pathlib import Path
from sqlalchemy import text
from app.core.database import engine
import json
p=Path(__file__).parent
with engine.begin() as c:
    for stmt in (p/'migration.sql').read_text().split(';'):
        if stmt.strip():c.execute(text(stmt))
    for row in json.loads((p/'catalog.json').read_text()):
        c.execute(text('INSERT INTO nexus_exam_catalog(code,name,category,source) VALUES (:code,:name,:category,:source) ON CONFLICT DO NOTHING'),row)
print('Exam schema and catalog ready')
