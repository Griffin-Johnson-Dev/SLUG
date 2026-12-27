'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const core=require('../src/core'),{inferMissingCloser}=require('../src/diagnostic-location');
const d={code:'L006',physical:true,line:1,column:1};
test('a single deleted closer identifies its edit separately from the compiler unmatched opener',()=>{
 const valid='~ab a{if ?a>0{co1;}ee{co2;}rv a;}co[ab[1]];';
 const removed=valid.indexOf(';}ee')+1,invalid=valid.slice(0,removed)+valid.slice(removed+1);
 const old=inferMissingCloser(invalid,d,valid);assert.equal(old.kind,'deleted-closer');assert.equal(old.insertion,removed);assert.equal(invalid.slice(old.start,old.end),';');
 const fresh=inferMissingCloser(invalid,d);assert.equal(fresh.kind,'missing-closer');assert.equal(fresh.insertion,removed);assert.match(fresh.suggestion,/before ee/);
 const mixed="~ab a{if ?a>0{co['} ee{'];#* } ee{ *# ee{co2;}rv a;}co[ab[1]];";
 assert.ok(inferMissingCloser(mixed,d));assert.equal(inferMissingCloser("~ab a{co['} ee{'];rv a;",d),null);
 assert.equal(inferMissingCloser("~ab a{co1;",d),null);
 assert.equal(inferMissingCloser("~ab a{if ?a>0{co1;ee{co2;",d),null);
 assert.equal(inferMissingCloser("~ab a{if ?a>0{co1;ee{co2;}co3;ee{co4;}}",d),null);
 assert.equal(inferMissingCloser(invalid,{...d,code:'L005'},valid),null);
});
test('real lexical error plus fresh source and previous source across arbitrary layouts',{skip:!process.env.SLUG_TEST_COMPILER},async()=>{
 const compiler=process.env.SLUG_TEST_COMPILER,temp=fs.mkdtempSync(path.join(os.tmpdir(),'slug-closer-'));
 const cases=[
  'if ?1{co1;¤}ee{co2;}',
  '~ab a{if ?a>0{co1;¤}ei ?a==0{co2;}ee{co3;}rv a;}co[ab[1]];',
  '~ab a{wl ?a>1{if ?a>2{co1;¤}ee{co2;}a=a1-;}rv a;}co[ab[3]];',
 ];
 let seed=91;
 try{for(const base of cases)for(let n=0;n<16;n++){
   const marked=n===0?base:[...base].map(c=>{if(c==='¤')return c;seed=(1664525*seed+1013904223)>>>0;return c+['',' ','\t','\n','\n\n'][seed%5];}).join('');
   const at=marked.indexOf('¤'),valid=marked.replace('¤',''),invalid=valid.slice(0,at)+valid.slice(at+1);
   const f=path.join(temp,'input.slg');fs.writeFileSync(f,valid);const a=core.temporaryBuild(f);
   try{assert.ok((await core.compile(compiler,f,a.output)).generated,valid);}finally{a.dispose();}
   fs.writeFileSync(f,invalid);const b=core.temporaryBuild(f);
   try{const r=await core.compile(compiler,f,b.output);assert.equal(r.generated,false);const diag=core.parseDiagnostics(r)[0];assert.equal(diag.code,'L006');assert.equal(diag.physical,true);
    const old=inferMissingCloser(invalid,diag,valid),fresh=inferMissingCloser(invalid,diag);assert.ok(old,invalid);assert.equal(old.insertion,at);assert.ok(fresh,invalid);
    assert.equal(invalid.slice(fresh.start,fresh.end),';');assert.ok(fresh.insertion<=at);assert.match(invalid.slice(fresh.insertion,at),/^\s*$/);
   }finally{b.dispose();}
 }}finally{fs.rmSync(temp,{recursive:true,force:true});}
});

function lexicalDiagnostic(source,offset,code='L004'){
 const prefix=source.slice(0,offset),parts=prefix.split(/\r\n|\r|\n/);
 return {code,physical:true,line:parts.length,column:Array.from(parts.at(-1)).length+1};
}
test('missing square closer before a statement boundary marks the earlier edit and retains mismatch provenance',()=>{
 const valid="~tr h {\r\n n:=ln[h];\r\n ## ignore ] }\r\n co['🐌 ] }'];\r\n rv n;\r\n}\r\nco[tr[[1,2]]];";
 const at=valid.indexOf('];'),invalid=valid.slice(0,at)+valid.slice(at+1),mismatch=invalid.indexOf('\r\n}\r\n')+2;
 const diag=lexicalDiagnostic(invalid,mismatch);
 const old=inferMissingCloser(invalid,diag,valid),fresh=inferMissingCloser(invalid,diag);
 assert.equal(old.kind,'deleted-closer');assert.equal(old.insertion,at);assert.equal(invalid.slice(old.start,old.end),'h');
 assert.equal(fresh.kind,'missing-closer');assert.equal(fresh.insertion,at);assert.match(fresh.suggestion,/before this semicolon/);
 assert.equal(inferMissingCloser(invalid,{...diag,line:1,column:1},valid),null);
 const ambiguous='~aa a{co[a}';const d2=lexicalDiagnostic(ambiguous,ambiguous.length-1);
 const hint=inferMissingCloser(ambiguous,d2);assert.equal(hint.kind,'unmatched-opener');assert.equal(hint.insertion,null);assert.equal(ambiguous.slice(hint.start,hint.end),'[');
 const last='co[42';assert.equal(inferMissingCloser(last,{code:'L005',physical:true,line:1,column:3},'co[42]').insertion,last.length);
 assert.equal(inferMissingCloser("co['a]'];",{code:'L005',physical:true,line:1,column:3}),null);
});
test('real compiler L004 mismatch after deleted bracket, with layout variants and fresh first checks',{skip:!process.env.SLUG_TEST_COMPILER},async()=>{
 const compiler=process.env.SLUG_TEST_COMPILER,temp=fs.mkdtempSync(path.join(os.tmpdir(),'slug-square-closer-'));
 const cases=[
  '~tr h{n:=ln[h¤];wl ?n>0{n=n1-;}rv n;}co[tr[[1,2]]];',
  '~aa a{n:=ln[a¤];if ?n>0{co[n];}ee{co0;}rv n;}co[aa[[1,2]]];',
  '~aa a{n:=ln[a¤];co[n];rv n;}co[aa[[4,5,6]]];'
 ];
 let seed=523;
 try{for(const base of cases)for(let n=0;n<12;n++){
   const marked=n===0?base:[...base].map(c=>{if(c==='¤')return c;seed=(1664525*seed+1013904223)>>>0;return c+['',' ','\t','\n','\r\n'][seed%5];}).join('');
   const at=marked.indexOf('¤'),valid=marked.replace('¤',''),invalid=valid.slice(0,at)+valid.slice(at+1);
   const f=path.join(temp,'input.slg');fs.writeFileSync(f,valid);const a=core.temporaryBuild(f);
   try{assert.ok((await core.compile(compiler,f,a.output)).generated,valid);}finally{a.dispose();}
   fs.writeFileSync(f,invalid);const b=core.temporaryBuild(f);
   try{const r=await core.compile(compiler,f,b.output);assert.equal(r.generated,false);const diag=core.parseDiagnostics(r)[0];assert.equal(diag.code,'L004');assert.equal(diag.physical,true);
     const old=inferMissingCloser(invalid,diag,valid),fresh=inferMissingCloser(invalid,diag);
     assert.ok(old,invalid);assert.equal(old.insertion,at);assert.ok(fresh,invalid);assert.equal(fresh.kind,'missing-closer');
     assert.ok(fresh.insertion>=at);assert.match(invalid.slice(at,fresh.insertion),/^\s*$/);assert.equal(invalid[fresh.insertion],';');
   }finally{b.dispose();}
 }}finally{fs.rmSync(temp,{recursive:true,force:true});}
});
