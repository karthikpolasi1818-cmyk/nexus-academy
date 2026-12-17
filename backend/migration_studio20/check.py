from app.main import app
paths=app.openapi()['paths']
for path in ('records','generate','posts','admin'):
    assert '/api/v1/studio20/'+path in paths
print('Studio routes validated')
