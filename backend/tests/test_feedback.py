from trashform.services.feedback import FeedbackStore


def test_empty_summary(tmp_path):
    assert FeedbackStore(tmp_path / 'f.jsonl').summary() == {
        'total': 0, 'correct': 0, 'accuracy': None, 'confusions': [],
    }


def test_skips_corrupt_lines(tmp_path):
    path = tmp_path / 'f.jsonl'
    store = FeedbackStore(path)
    store.add(predicted='glass', actual='glass')
    with path.open('a') as f:
        f.write('{half a line\n')
    store.add(predicted='glass', actual='metal')
    summary = store.summary()
    assert summary['total'] == 2
    assert summary['accuracy'] == 0.5


def test_reset_when_missing_is_fine(tmp_path):
    FeedbackStore(tmp_path / 'nope.jsonl').reset()
