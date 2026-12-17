from app.main import app
paths=app.openapi()['paths']
for path in ('documents','documents/{id}','ask','records','generate'):
    assert '/api/v1/studio30/'+path in paths
print('Studio30 OpenAPI routes validated')
