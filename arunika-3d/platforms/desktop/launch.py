from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import webbrowser
if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).parent/'www'))) as server:
        url='http://127.0.0.1:'+str(server.server_port)+'/'
        print(url);webbrowser.open(url)
        try:server.serve_forever()
        except KeyboardInterrupt:pass
