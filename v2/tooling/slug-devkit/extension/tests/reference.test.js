'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const core=require('../src/core'),{keywords,modules}=require('../src/reference');
test('reference entries have actionable explanations, examples and no placeholder detail',()=>{
 for(const [key,[title,example,detail]] of Object.entries(keywords)){assert.ok(title&&example&&detail.length>=85,key);}
 for(const [name,items] of Object.entries(modules))for(const [key,[title,example,detail]] of Object.entries(items))assert.ok(title&&example&&detail.length>=65,name+'.'+key);
 const src="## Trapping Rain Water\n## Two pointers; constant auxiliary space.\n\n~tr h{rv ln[h];}\nco[tr[[1,2]]];\ntr{er'failure'}ca e{co[e]}";
 const sym=core.symbols(src).find(x=>x.kind==='function'&&x.name==='tr');
 const d=core.functionDetails(src,sym);assert.equal(d.line,4);assert.equal(d.parameters[0].name,'h');assert.match(d.doc,/Trapping Rain Water/);
});
test('each interactive language reference example compiles and runs using native V2',{skip:!process.env.SLUG_TEST_COMPILER},async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'slug-reference-'));
 try{for(const [key,[title,example]] of Object.entries(keywords)){
  // ci reads stdin; the supplied line keeps the test deterministic.
  const source=path.join(dir,'example.slg');fs.writeFileSync(source,example);const b=core.temporaryBuild(source);
  try{const result=await core.compile(process.env.SLUG_TEST_COMPILER,source,b.output);assert.ok(result.generated,key+' '+title+': '+result.stderr);const run=await core.invoke(b.output,[],{cwd:dir,input:Buffer.from('Ada\n'),timeoutMs:5000});assert.equal(run.code,0,key+' '+title+': '+run.stderr);}
  finally{b.dispose();}
 }}finally{fs.rmSync(dir,{recursive:true,force:true});}
});
