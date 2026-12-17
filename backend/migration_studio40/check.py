from app.main import app
for p in ('status','stream','verification','recovery','confirm'):
    assert '/api/v1/studio40/'+p in app.openapi()['paths']
print('OpenAPI routes verified')
