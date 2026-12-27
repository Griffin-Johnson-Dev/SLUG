'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const e=require('../src/editor-lex'),core=require('../src/core');
const variants=[
 "~tr h{rv h;}\nco[tr[42]];\nif ?1<=2{co42}",
 "~t\nr h{r v h;}\nc\n\n o[t\n r[42]];\n i\nf ?1< \n=2{c o42}",
 "~t\t r h{r\n v h;}\nc\r\n o[t\r\n r[4\n 2]];\ni\r\n f ?1<\r\n=2{c\r\no4\t2}",
 "~ t \n r h{r\n v h;}\nc\n\no[t\t r[42]];\n i\t f ?1<\n\n=2{c\no42}"
];
test('split tokens map only their original characters, never comments or literal characters',()=>{
 for(const source of variants.slice(1)){
  const ts=e.tokens(source);assert.ok(ts.filter(t=>t.key==='co').length>=2);assert.ok(ts.some(t=>t.key==='tr'&&t.functionName==='tr'));assert.ok(ts.some(t=>t.key==='if'));assert.ok(ts.some(t=>t.key==='<='));
  for(const t of ts){assert.equal(t.parts.map(p=>source.slice(p.start,p.end)).join(''),t.key);assert.ok(t.parts.length>1);}
 }
 const opaque="## c o false\nco'c o\\n t r[42]'; #* i f *#\nc\n o42";
 assert.deepEqual(e.tokens(opaque).map(t=>t.key),['co']);
 const a="~tr h{rv h;}\nt\nr{er'failure'}ca e{co[e]}\nc\no[t\nr[42]];";
 const tokens=e.tokens(a);assert.ok(tokens.some(t=>t.key==='tr'&&t.type==='keyword'));assert.ok(tokens.some(t=>t.key==='tr'&&t.type==='function'));
 assert.deepEqual(core.callContext("~tr h{rv h;}\nc\no[t\nr[",23),{name:'tr',parameter:0});
});
test('split-token layout variants produce identical native executable bytes',{skip:!process.env.SLUG_TEST_COMPILER},async()=>{
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'slug-split-layout-'));try{const hashes=[];
 for(const s of variants){const source=path.join(d,'demo.slg');fs.writeFileSync(source,s);const b=core.temporaryBuild(source);try{
  const result=await core.compile(process.env.SLUG_TEST_COMPILER,source,b.output);assert.ok(result.generated,result.stderr);hashes.push(core.hashFile(b.output));const run=await core.invoke(b.output,[],{cwd:d});assert.equal(run.stdout,'42\n42\n');
 }finally{b.dispose();}}
 assert.equal(new Set(hashes).size,1);
 }finally{fs.rmSync(d,{recursive:true,force:true});}
});
