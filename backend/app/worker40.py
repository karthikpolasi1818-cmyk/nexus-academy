# Run one worker only, with the API stopped during abandoned-job recovery.
import time,sys
from app.api.ultimate import db
from app.api.studio35 import process
if '--recover' in sys.argv:
    db("UPDATE nexus35_jobs SET state='queued',updated=now() WHERE state='running'")
while True:
    rows=db("SELECT id FROM nexus35_jobs WHERE state='queued' ORDER BY updated LIMIT 1")
    if rows:process(rows[0]['id'])
    else:time.sleep(2)
