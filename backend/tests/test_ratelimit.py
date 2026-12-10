from trashform.ratelimit import RateLimiter, TTLCache


class Clock:
    def __init__(self):
        self.t = 0.0

    def __call__(self):
        return self.t


def test_rate_limiter_window():
    clock = Clock()
    limiter = RateLimiter(limit=2, window=10, clock=clock)
    assert limiter.allow('a') and limiter.allow('a')
    assert not limiter.allow('a')
    assert limiter.allow('b')
    clock.t = 11
    assert limiter.allow('a')


def test_cache_expires_and_evicts():
    clock = Clock()
    cache = TTLCache(maxsize=2, ttl=5, clock=clock)
    cache.set('x', 1)
    cache.set('y', 2)
    cache.set('z', 3)  # evicts x
    assert cache.get('x') is None and cache.get('z') == 3
    clock.t = 6
    assert cache.get('z') is None
