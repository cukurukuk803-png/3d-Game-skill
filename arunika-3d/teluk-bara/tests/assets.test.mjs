import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const file=f=>readFileSync(new URL('../assets/models/'+f,import.meta.url))
const list=JSON.parse(file('catalog.json'))
test('Katalog, lisensi, data tekstur internal, skeleton dan klip',()=>{
 assert.equal(list.length,22)
 assert.equal(list.filter(m=>m.inGame).length,12)
 assert.equal(list.filter(m=>m.skins).length,4)
 for(const item of list){
  assert.ok(item.creator);assert.equal(item.license,'CC BY 4.0')
  const b=file(item.file)
  assert.equal(createHash('sha256').update(b).digest('hex'),item.sha256)
  assert.equal(b.toString('ascii',0,4),'glTF')
  assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.length)
  const gltf=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
  for(const x of [...gltf.buffers,...gltf.images||[]])assert.ok(!x.uri||x.uri.startsWith('data:'))
  if(item.skins){
   assert.ok(gltf.skins[0].joints.length>5);assert.ok(gltf.animations.length)
   assert.ok(gltf.animations.some(a=>/walk/i.test(a.name)))
  }
 }
})
