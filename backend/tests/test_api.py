import io

from conftest import FakeClassifier, make_image
from trashform import create_app
from trashform.services.advisor import Advisor


def upload(client, data=None, filename='item.png', **form):
    payload = {'image': (data or make_image(), filename), **form}
    return client.post('/api/predict', data=payload, content_type='multipart/form-data')


def test_health_reports_services(client):
    body = client.get('/api/health').get_json()
    assert body['status'] == 'ok'
    assert body['model_loaded'] is True
    assert body['claude_enabled'] is False


def test_materials_lists_every_class(client):
    slugs = {m['slug'] for m in client.get('/api/materials').get_json()}
    assert slugs == {'battery', 'biological', 'cardboard', 'clothes', 'glass',
                     'metal', 'paper', 'plastic', 'shoes', 'trash'}


def test_predict_returns_full_result(client):
    res = upload(client, location='Seattle')
    assert res.status_code == 200
    body = res.get_json()
    assert body['material']['slug'] == 'plastic'
    assert body['material']['category'] == 'recyclable'
    assert body['confidence'] == 0.9
    assert body['alternatives'][0]['slug'] == 'plastic'
    assert body['location']['label'] == 'Seattle, Washington'
    assert body['impact']['total_impact_kg'] > 0
    assert body['guidance']['source'] == 'fallback'
    assert body['centers'] and body['centers'][0]['address'] == 'Seattle, Washington'


def test_predict_records_analytics(client):
    upload(client)
    upload(client)
    summary = client.get('/api/analytics').get_json()['summary']
    assert summary['total_items'] == 2


def test_predict_requires_an_image(client):
    res = client.post('/api/predict', data={}, content_type='multipart/form-data')
    assert res.status_code == 400
    assert 'image' in res.get_json()['error']


def test_predict_rejects_unsupported_extension(client):
    res = upload(client, filename='notes.txt')
    assert res.status_code == 400
    assert 'Unsupported file type' in res.get_json()['error']


def test_predict_rejects_corrupt_image(client):
    res = upload(client, data=io.BytesIO(b'not really a png'))
    assert res.status_code == 400
    assert res.get_json()['error'] == 'File is not a readable image'


def test_predict_rejects_oversized_upload(config):
    config.max_upload_mb = 0
    app = create_app(config, classifier=FakeClassifier(), advisor=Advisor(None, 'm'))
    res = upload(app.test_client())
    assert res.status_code == 413


def test_centers_endpoint(client):
    body = client.get('/api/centers/glass?city=Denver').get_json()
    assert body['material']['name'] == 'Glass'
    assert body['location']['city'] == 'Denver'


def test_centers_unknown_material(client):
    res = client.get('/api/centers/unobtainium')
    assert res.status_code == 404


def test_reset_analytics(client):
    upload(client)
    assert client.delete('/api/analytics').status_code == 204
    assert client.get('/api/analytics').get_json()['summary']['total_items'] == 0


def test_unknown_api_route_is_json_404(client):
    res = client.get('/api/nope')
    assert res.status_code == 404
    assert res.is_json


def test_frontend_missing_build_explains_how_to_fix(client):
    res = client.get('/')
    assert res.status_code == 503
    assert 'npm run build' in res.get_json()['error']


def test_frontend_served_with_spa_fallback(config, classifier):
    config.frontend_dist.mkdir()
    (config.frontend_dist / 'index.html').write_text('<h1>Trashform</h1>')
    (config.frontend_dist / 'favicon.png').write_bytes(b'png')
    client = create_app(config, classifier=classifier, advisor=Advisor(None, 'm')).test_client()
    assert b'Trashform' in client.get('/').data
    assert b'Trashform' in client.get('/some/client/route').data
    assert client.get('/favicon.png').data == b'png'


def test_unexpected_errors_return_json(config):
    class Broken:
        ready = True

        def predict(self, _):
            raise RuntimeError('boom')

    client = create_app(config, classifier=Broken(), advisor=Advisor(None, 'm')).test_client()
    res = upload(client)
    assert res.status_code == 500
    assert 'boom' not in res.get_json()['error']


def test_classify_is_fast_path_without_side_effects(client):
    res = client.post('/api/classify', data={'image': (make_image(), 'frame.jpg')},
                      content_type='multipart/form-data')
    assert res.status_code == 200
    body = res.get_json()
    assert body['material']['slug'] == 'plastic'
    assert 'guidance' not in body and 'centers' not in body
    assert client.get('/api/analytics').get_json()['summary']['total_items'] == 0


def test_classify_validates_upload(client):
    res = client.post('/api/classify', data={}, content_type='multipart/form-data')
    assert res.status_code == 400


def test_feedback_records_and_summarizes(client):
    for actual in ('plastic', 'glass', 'glass'):
        res = client.post('/api/feedback', json={'predicted': 'plastic', 'actual': actual, 'confidence': 0.8})
        assert res.status_code == 201
    summary = client.get('/api/feedback').get_json()
    assert summary['total'] == 3
    assert summary['correct'] == 1
    assert summary['accuracy'] == 0.3333
    assert summary['confusions'] == [{'predicted': 'plastic', 'actual': 'glass', 'count': 2}]


def test_feedback_rejects_unknown_materials(client):
    res = client.post('/api/feedback', json={'predicted': 'plastic', 'actual': 'kryptonite'})
    assert res.status_code == 400


def test_feedback_rejects_bad_confidence(client):
    res = client.post('/api/feedback', json={'predicted': 'plastic', 'actual': 'glass', 'confidence': 'high'})
    assert res.status_code == 400


def test_reset_clears_feedback_too(client):
    client.post('/api/feedback', json={'predicted': 'plastic', 'actual': 'glass'})
    client.delete('/api/analytics')
    assert client.get('/api/feedback').get_json()['total'] == 0


def test_predict_uses_browser_coordinates(client):
    res = upload(client, location='Fresno', region='California', lat='36.74', lng='-119.79')
    body = res.get_json()
    assert body['location']['label'] == 'Fresno, California'
    assert body['location']['lat'] == 36.74
