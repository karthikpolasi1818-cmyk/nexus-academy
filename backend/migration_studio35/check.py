from app.main import app
paths=app.openapi()['paths']
for path in ['/jobs','/jobs/{id}/retry','/jobs/{id}/pdf','/jobs/{id}/learn']:
    assert '/api/v1/studio35'+path in paths
print('Studio35 OpenAPI routes verified')
