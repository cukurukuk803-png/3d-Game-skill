"""Structural preflight for single-buffer GLB 2 with embedded images."""
import json,struct
def inspect_glb(path,cap=32*1024**2):
    n=path.stat().st_size
    if not 28<=n<=cap:raise ValueError('Ukuran GLB')
    raw=path.read_bytes()
    magic,ver,size,h,kind=struct.unpack_from('<4sIII4s',raw)
    if (magic,ver,size,kind)!=(b'glTF',2,n,b'JSON') or h%4 or h+28>n:raise ValueError('Header GLB')
    doc=json.loads(raw[20:20+h])
    length,tag=struct.unpack_from('<I4s',raw,20+h)
    if doc['asset']['version']!='2.0' or tag!=b'BIN\0' or length+28+h!=n or len(doc['buffers'])!=1:raise ValueError('Struktur GLB')
    def inspect(obj):
        if isinstance(obj,dict):
            if any(x in obj for x in ['uri','__proto__','prototype','constructor']):raise ValueError('URI eksternal atau kunci terlarang')
            for x in obj.values():inspect(x)
        if isinstance(obj,list):
            for x in obj:inspect(x)
    inspect(doc)
    size=doc['buffers'][0]['byteLength']
    if not length-3<=size<=length:raise ValueError('BIN tidak lengkap')
    for v in doc.get('bufferViews',[]):
        start=v.get('byteOffset',0);end=start+v['byteLength']
        if v.get('buffer')!=0 or not 0<=start<end<=size:raise ValueError('Batas bufferView')
    for img in doc.get('images',[]):
        if img.get('mimeType') not in ['image/png','image/jpeg','image/webp'] or not 0<=img['bufferView']<len(doc['bufferViews']):raise ValueError('Tekstur tidak didukung')
    if sum(a['count'] for a in doc.get('accessors',[]))>8000000:raise ValueError('Terlalu banyak elemen')
    return doc
