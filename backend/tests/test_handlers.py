from conftest import GOOD_REPLY

from trashform.handlers import advise, health


def test_health_reports_claude_status(make_services):
    assert health(make_services()[0]) == (200, {'status': 'ok', 'claude_enabled': False})
    assert health(make_services(GOOD_REPLY)[0])[1]['claude_enabled'] is True


def test_rejects_bad_bodies(make_services):
    svc, _ = make_services()
    assert advise(svc, None, 'ip')[0] == 400
    assert advise(svc, {'material': 'kryptonite'}, 'ip')[0] == 400


def test_returns_location_with_result(make_services):
    svc, _ = make_services(GOOD_REPLY)
    status, body = advise(svc, {'material': 'glass', 'city': 'Davis', 'lat': 38.5, 'lng': -121.7}, 'ip')
    assert status == 200
    assert body['location']['label'] == 'Davis, California'
    assert body['guidance']['source'] == 'claude'


def test_repeat_lookups_are_cached(make_services):
    svc, fake = make_services(GOOD_REPLY)
    advise(svc, {'material': 'glass', 'city': 'Davis'}, 'ip')
    status, body = advise(svc, {'material': 'glass', 'city': 'davis'}, 'ip')
    assert body['cached'] is True
    assert len(fake.calls) == 1


def test_rate_limited_clients_get_offline_guidance(make_services):
    svc, fake = make_services(GOOD_REPLY, GOOD_REPLY, limit=1)
    advise(svc, {'material': 'glass', 'city': 'Davis'}, 'ip-1')
    status, body = advise(svc, {'material': 'metal', 'city': 'Davis'}, 'ip-1')
    assert status == 200
    assert body['limited'] is True
    assert body['guidance']['source'] == 'fallback'
    assert len(fake.calls) == 1
    # A different client is unaffected
    assert advise(svc, {'material': 'metal', 'city': 'Davis'}, 'ip-2')[1]['guidance']['source'] == 'claude'


def test_failed_answers_are_not_cached(make_services):
    svc, fake = make_services(RuntimeError('down'), GOOD_REPLY)
    advise(svc, {'material': 'glass', 'city': 'Davis'}, 'ip')
    assert advise(svc, {'material': 'glass', 'city': 'Davis'}, 'ip')[1]['guidance']['source'] == 'claude'
