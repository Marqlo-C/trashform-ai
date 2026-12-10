"""Start the Trashform server: python backend/run.py"""
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from trashform import create_app  # noqa: E402

app = create_app()

if __name__ == '__main__':
    services = app.extensions['trashform']
    # Load TensorFlow up front so the first upload isn't slow.
    services.classifier.warm_up()
    app.run(
        host=os.getenv('HOST', '127.0.0.1'),
        port=int(os.getenv('PORT', '9000')),
        debug=os.getenv('FLASK_DEBUG', '0') == '1',
    )
