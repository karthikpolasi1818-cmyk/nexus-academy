from app.main import app
paths=app.openapi()['paths']
for p in ['register','login','logout','me','items','items/{id}','coach','run','admin','health']:
    assert '/api/v1/ultimate/'+p in paths,p
assert '/api/v1/advanced-exams/start' in paths
print('OpenAPI passed')
