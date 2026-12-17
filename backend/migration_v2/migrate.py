from pathlib import Path
from sqlalchemy import text
from app.core.database import engine
with engine.begin() as c:
    for statement in Path(__file__).with_name('migration.sql').read_text().split(';'):
        if statement.strip(): c.execute(text(statement))
print('Additive migration complete')
