"""Kemas glTF 2.0 lokal (satu buffer, gambar PNG/JPG/WebP) ke GLB tanpa npm."""
import argparse,struct,json
from pathlib import Path
from urllib.parse import unquote
def pack(path,out):
    def read(uri):
        f=(path.parent/unquote(uri)).resolve()
        if path.parent.resolve() not in f.parents or not f.is_file() or f.stat().st_size>128*1024**2:raise ValueError('URI tidak didukung: '+uri[:90])
        return f.read_bytes()
    def pad(data,c):return data+c*((-len(data))%4)
    doc=json.loads(path.read_text(encoding='utf-8'))
    if len(doc['buffers'])!=1 or doc['asset']['version']!='2.0':raise ValueError('Perlu satu buffer glTF 2.0')
    buf=doc['buffers'][0]
    blob=bytearray(pad(read(buf.pop('uri')),b'\0'))
    if not (len(blob)-3<=buf['byteLength']<=len(blob)):raise ValueError('Panjang buffer tidak cocok')
    for img in doc.get('images',[]):
        if 'uri' not in img:continue
        uri=img.pop('uri')
        data=read(uri)
        img['mimeType']={'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'}[Path(uri).suffix.lower()]
        img['bufferView']=len(doc['bufferViews'])
        doc['bufferViews'].append({'buffer':0,'byteOffset':len(blob),'byteLength':len(data)})
        blob.extend(pad(data,b'\0'))
    buf['byteLength']=len(blob)
    header=pad(json.dumps(doc,separators=(',',':')).encode(),b' ')
    with out.open('xb') as f:
        f.write(struct.pack('<4sIII4s',b'glTF',2,len(header)+len(blob)+28,len(header),b'JSON'))
        f.write(header);f.write(struct.pack('<I4s',len(blob),b'BIN\0'));f.write(blob)
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('source',type=Path);parser.add_argument('out',type=Path)
    a=parser.parse_args();pack(a.source,a.out)
