import json
from pathlib import Path
from sqlalchemy import select
from app.core.database import SessionLocal
from app.models.learning import Department, Course

def main():
    data = json.loads(Path(__file__).with_name('catalog_data.json').read_text(encoding='utf-8'))
    with SessionLocal() as db:
        departments = {d.name:d for d in db.scalars(select(Department))}
        missing = [x['department'] for x in data if x['department'] not in departments]
        if missing: raise RuntimeError(f'Missing departments: {missing}. Start existing backend first.')
        existing = {(c.department_id,c.title) for c in db.scalars(select(Course))}
        count=0
        for group in data:
            d=departments[group['department']]
            for subject in group['subjects']:
                if (d.id,subject) in existing: continue
                db.add(Course(department_id=d.id,title=subject,description=f'Explore {subject}. Generate a personalized outline or ask the AI Professor to begin.',level='All levels',status='outline',duration_hours=0,published=True))
                existing.add((d.id,subject)); count+=1
        db.commit()
        print(f'Inserted {count} catalog entries; existing entries preserved.')
if __name__=='__main__': main()
