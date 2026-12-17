from app.main import app
paths=app.openapi()['paths']
for path in ['catalog','start','answer/{id}','finish/{id}','analytics','bank','explain/{id}']:
    assert '/api/v1/advanced-exams/'+path in paths,path
assert '/api/v1/global-exams/catalog' in paths
print('OpenAPI validation passed')
