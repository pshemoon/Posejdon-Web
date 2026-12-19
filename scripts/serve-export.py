from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from functools import partial


with TemporaryDirectory() as directory:
    export = Path("out").resolve(strict=True)
    (Path(directory) / "Posejdon-Web").symlink_to(export, target_is_directory=True)
    handler = partial(SimpleHTTPRequestHandler, directory=directory)
    with ThreadingHTTPServer(("127.0.0.1", 4173), handler) as server:
        server.serve_forever()
