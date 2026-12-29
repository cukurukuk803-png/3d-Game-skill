"""Regression for serving the public gallery alongside a private reference tree."""
import subprocess,socket,time,http.client
from pathlib import Path
root=Path('arunika-3d')
for cmd in [['python3','-B','scripts/kit.py','serve'],['node','scripts/asset-scout.mjs','serve','--dir','.']]:
 with socket.socket() as sock:
    sock.bind(('127.0.0.1',0))
    port=sock.getsockname()[1]
 proc=subprocess.Popen([*cmd,'--port',str(port)],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 try:
    for i in range(100):
        try:
            with socket.create_connection(('127.0.0.1',port),timeout=1):break
        except OSError:time.sleep(.1)
        assert proc.poll() is None
    for path,status in [('index.html',200),('studio/01-produksi/INDEX.md',404),('node_modules/esbuild/package.json',404),('studio-lokal/claude-code/README.md',404)]:
        conn=http.client.HTTPConnection('127.0.0.1',port,timeout=3)
        conn.request('HEAD','/'+path)
        actual=conn.getresponse().status
        print(cmd[0],path,'exists', (root/path).exists(),actual)
        conn.close()
        assert actual==status
 finally:
    proc.terminate()
    proc.wait(timeout=5)
