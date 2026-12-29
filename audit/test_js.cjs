// Parse only. Never import or run target files.
const fs = require("node:fs"), vm = require("node:vm"), ts = require("typescript")
const files = JSON.parse(fs.readFileSync(0,"utf8"))
for (const file of files) {
 const src = fs.readFileSync(file,"utf8")
 const issues = []
 if (/\.[cm]?js$/.test(file)) {
   try { new vm.SourceTextModule(src,{identifier:file}) }
   catch (e) {
     try { new vm.Script(src,{filename:"source"}) }
     catch (s) {
       const pos = s.stack.match(/source:(\d+)/)
       issues.push([Number(pos?.[1] || 1),String(e.message).slice(0,120)])
     }
   }
 } else {
   const tree = ts.createSourceFile(file,src,ts.ScriptTarget.Latest,false)
   for (const d of tree.parseDiagnostics)
     issues.push([tree.getLineAndCharacterOfPosition(d.start).line+1,"TS"+d.code])
 }
 const refs = ts.preProcessFile(src,true,true).importedFiles.map(r=>[src.slice(0,r.pos).split("\n").length,r.fileName])
 console.log(JSON.stringify([file,issues,refs]))
}
