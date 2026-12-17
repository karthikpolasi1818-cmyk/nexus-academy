from app.main import app
paths=app.openapi()['paths']
assert '/api/v1/global-exams/catalog' in paths
assert '/api/v1/global-exams/papers/{code}' in paths
assert '/api/v1/global-exams/mock/{code}' in paths
print('OpenAPI validation passed')
