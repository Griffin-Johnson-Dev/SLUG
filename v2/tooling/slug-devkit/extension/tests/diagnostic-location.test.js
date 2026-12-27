'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {inferDeclarationLocation}=require('../src/diagnostic-location'),core=require('../src/core');
test('infer declaration location only when uniquely supported and no imported source ambiguity',()=>{
 const good="## x:fake\n~ab h{x:\n=h[0];\nm:=['key':3];\ny:h[1];rv y;}";const a=inferDeclarationLocation(good,{code:'P322'});
 assert.equal(good.slice(a.start-1,a.end),'y:');assert.equal(a.operator,':=');
 assert.equal(inferDeclarationLocation('a:1;b:2;',{code:'P322'}),null);
 assert.equal(inferDeclarationLocation(">'module.slg':MM\na:1;",{code:'P322'}),null);
 assert.equal(inferDeclarationLocation("m:=['x':1];",{code:'P322'}),null);
 assert.equal(inferDeclarationLocation("a :\n= 42;",{code:'P322'}),null);
 assert.equal(inferDeclarationLocation("a:1;",{code:'P322',physical:true}),null);
 assert.equal(inferDeclarationLocation("a:1;",{code:'S002'}),null);
 assert.equal(inferDeclarationLocation('a::1;',{code:'P287'}).operator,'::=');
});
test('actual parser codes map to malformed colon across diverse whitespace layouts',{skip:!process.env.SLUG_TEST_COMPILER},async()=>{
 const base=[
 ['P322','a:1;'],['P322','a:'],['P287','a::1;'],['P195','a@i:1;'],['P195','a@i:'],['P196','a@i::1;'],['P195','ab:1;'],
 ['P322','~tr h{l:=0;r:=1;x:=h[l];y:h[r];rv y;}co[tr[[0,1]]];']
 ];
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'slug-locate-test-'));let seed=7;
 try{for(const [code,original] of base){
  for(let variant=0;variant<12;variant++){
   const s=variant===0?original:[...original].map(ch=>{seed=(1664525*seed+1013904223)>>>0;return ch+['',' ','\t','\n','\n\n'][seed%5];}).join('');
   const f=path.join(d,'source.slg');fs.writeFileSync(f,s);const b=core.temporaryBuild(f);
   try{const result=await core.compile(process.env.SLUG_TEST_COMPILER,f,b.output);const diag=core.parseDiagnostics(result)[0];
    assert.equal(diag.code,code,s);
    if(diag.physical){
      const lines=s.split('\n');const ch=lines[diag.line-1][diag.column-1];
      assert.equal(ch,original.startsWith('~')?'h':'1',s);assert.equal(inferDeclarationLocation(s,diag),null);
      continue;
    }
    const hit=inferDeclarationLocation(s,diag);assert.ok(hit,s);assert.equal(s[hit.start],':');
    const compact=s.replace(/\s/g,''),before=s.slice(0,hit.start).replace(/\s/g,'');
    const expected=code==='P322'&&original.startsWith('~')?compact.indexOf('y:h')+1:compact.lastIndexOf(':');
    assert.equal(before.length,expected,s);
   }finally{b.dispose();}
  }
 }}finally{fs.rmSync(d,{recursive:true,force:true});}
});

test('fresh invalid conditionals and loops point at missing grammar without previous source',async()=>{
 const {inferDiagnosticLocation}=require('../src/diagnostic-location');
 const cases=[
 ['P109','if 1==1{co42}','Add ? after if.'],
 ['P108','if ?1==2{co1}ei 1==1{co42}','Add ? after ei.'],
 ['P324','a:=0;wl a<1{a=a1+;}','Add ? after wl.'],
 ['P112','if ?1==2{co1}ee co42;','Add { after ee.'],
 ['P110','if ?1==1;','Add a matching {...} body after the condition.'],
 ['P111','if ?1==2{co1}ei ?1==1;','Add a matching {...} body after the condition.'],
 ['P327','a:=0;wl ?a<1;','Add a matching {...} body after the condition.']
 ];
 const c=process.env.SLUG_TEST_COMPILER,dir=fs.mkdtempSync(path.join(os.tmpdir(),'slug-grammar-diag-'));let seed=19;
 try{for(const [code,base,suggestion] of cases)for(let i=0;i<12;i++){
  const source=i===0?base:[...base].map(ch=>{seed=(1664525*seed+1013904223)>>>0;return ch+['',' ','\n','\t','\n\n'][seed%5];}).join('');
  const inferred=inferDiagnosticLocation(source,{code});assert.ok(inferred,source);assert.equal(inferred.suggestion,suggestion);assert.equal(inferred.kind,'grammar');assert.ok(inferred.start>=0&&inferred.start<source.length);
  if(c){const f=path.join(dir,'s.slg');fs.writeFileSync(f,source);const b=core.temporaryBuild(f);try{const r=await core.compile(c,f,b.output);assert.equal(core.parseDiagnostics(r)[0]?.code,code,source);}finally{b.dispose();}}
 }}finally{fs.rmSync(dir,{recursive:true,force:true});}
 assert.equal(inferDiagnosticLocation('if 1==1{co1};if 2==2{co2}',{code:'P109'}),null);
 assert.equal(inferDiagnosticLocation('if ?1==1{co1}',{code:'P109'}),null);
 assert.equal(inferDiagnosticLocation(">'module.slg':AA; if 1==1{co1}",{code:'P109'}),null);
});
test('recent-edit hints are labeled and do not guess for first, large, unrelated or imported errors',()=>{
 const {inferDiagnosticLocation}=require('../src/diagnostic-location');
 const previous='a:=1;co[a];', altered='a:=1;co[a,1];',d={code:'P164'};
 assert.equal(inferDiagnosticLocation(altered,d),null);
 const loc=inferDiagnosticLocation(altered,d,previous);assert.equal(loc.kind,'recent-edit');assert.equal(altered.slice(loc.start,loc.end),',1');
 assert.equal(inferDiagnosticLocation('a:=1;co[a,100000000];',d,previous),null);
 assert.equal(inferDiagnosticLocation(altered,{code:'S002'},previous),null);
 assert.equal(inferDiagnosticLocation(">'lib.slg':LI; a:=1;co[a,1];",d,previous),null);
 assert.equal(inferDiagnosticLocation(altered,{code:'P164',physical:true},previous),null);
});
