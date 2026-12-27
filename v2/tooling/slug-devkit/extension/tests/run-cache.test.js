'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {RunCache}=require('../src/run-cache');
test('stable temporary path, concurrent-run guard and exact cleanup preserve explicit builds',()=>{
 const c=new RunCache(),source=path.join(os.tmpdir(),'example.slg');try{
  const a=c.acquire(source),first=a.token;fs.writeFileSync(a.output,'test');
  assert.throws(()=>c.acquire(source),/already building/);assert.equal(c.release(a.output,first),true);assert.ok(!fs.existsSync(a.output));
  const b=c.acquire(source);assert.equal(b.output,a.output);assert.notEqual(b.token,first);
  fs.writeFileSync(b.output,'test2');assert.equal(c.release(b.output,first),false);assert.equal(fs.readFileSync(b.output,'utf8'),'test2');c.release(b.output,b.token);
 }finally{c.dispose();} assert.ok(!fs.existsSync(c.root));
});
