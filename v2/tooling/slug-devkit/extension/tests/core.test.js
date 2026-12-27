'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const c=require('../src/core');
const compiler=process.env.SLUG_TEST_COMPILER;
const sampleDir=process.env.SLUG_TEST_EXAMPLES;
function tmp(){let d=fs.mkdtempSync(path.join(os.tmpdir(),'slug-devkit-test-'));return {d,done:()=>fs.rmSync(d,{recursive:true,force:true})};}
test('compiler discovery uses a real absolute native file and refuses missing explicit paths',()=>{
 assert.throws(()=>c.resolveCompiler('relative-slug'),/absolute/);assert.throws(()=>c.resolveCompiler(path.join(os.tmpdir(),'does-not-exist-slug')),/missing/);
 if(compiler){assert.equal(c.resolveCompiler(compiler),path.resolve(compiler));assert.equal(c.resolveCompiler('  "'+compiler+'"  '),path.resolve(compiler));}
 assert.throws(()=>c.resolveCompiler('"relative-slug"'),/absolute/);
});
test('structured diagnostics: physical coordinates, names, quotes, linked source offsets, timeouts',()=>{
 const sample={code:66,generated:false,stderr:"ER(kind='user', message='user error', payload='C:/Users/Example Person/foo.slg:2:11: SLUG L005: Unclosed square bracket.', cause=nn, suppressed=[])\n"};
 assert.deepEqual(c.parseDiagnostics(sample),[{file:'C:/Users/Example Person/foo.slg',line:2,column:11,code:'L005',message:'Unclosed square bracket.',physical:true}]);
 const linked=c.parseDiagnostics({code:66,stderr:"ER(kind='user', message='user error', payload='SLUG P001: Unsupported expression token. Linked-source offset 98.', cause=nn, suppressed=[])"});assert.equal(linked[0].physical,false);assert.match(linked[0].message,/offset 98/);
 assert.equal(c.parseDiagnostics({reason:'cancelled'}).length,0);
 assert.match(c.parseDiagnostics({reason:'timeout'})[0].message,/timed out/);
 assert.equal(c.utf16Column('a🐌b',3),3);
});
test('lexical helpers do not return comments or quoted fake declarations',()=>{
 const s="## ~zz fake\nco'~xy q { }'; #* ~oo #* [ *# *# ~ab a{rv a}\n_a_:=1";
 const sy=c.symbols(s);assert.deepEqual(sy.map(x=>x.name),['ab','_a_']);
 const im=c.imports("## >'bad.slg':XX\n>'lib.slg':LI\nco\"ignore\"");assert.equal(im.length,1);assert.equal(im[0].path,'lib.slg');
});
test('safe indentation preserves quote contents and nested comments',()=>{
 const s="~ab a{\r\nco'first\r\n   literal { [ ]\r\nend';\r\n#* outer\r\n   #* inner *#\r\n   *#\r\nrv a\r\n}\r\n";
 const f=c.safeIndent(s,2,true);assert.ok(f.includes("  co'first\r\n   literal { [ ]\r\nend';"));assert.ok(f.includes('   #* inner *#\r\n   *#'));assert.ok(f.includes('\r\n  rv a\r\n}'));
 assert.equal(c.safeIndent(f,2,true),f);
});
test('process invocation uses exact argument boundaries and cancel/timeout',async()=>{
 const a=await c.invoke(process.execPath,['-e','console.log(JSON.stringify(process.argv.slice(1)))','a b','x;y','é🐌']);assert.equal(a.code,0);assert.deepEqual(JSON.parse(a.stdout),['a b','x;y','é🐌']);
 const ac=new AbortController();ac.abort();assert.equal((await c.invoke(process.execPath,['-e','throw Error()'],{signal:ac.signal})).reason,'cancelled');
 const b=await c.invoke(process.execPath,['-e','setTimeout(()=>{},5000)'],{timeoutMs:20});assert.equal(b.reason,'timeout');
});
test('real reviewed native V2 compiler check, output creation, diagnostic locations & safe formatter', {skip:!compiler},async()=>{
 const {d,done}=tmp();
 try{
  const good=path.join(d,'source code.slg'),bad=path.join(d,'invalid.slg');
  fs.writeFileSync(good,'co42');fs.writeFileSync(bad,"co['unterminated");
  const t=c.temporaryBuild(good),a=await c.compile(compiler,good,t.output);assert.equal(a.generated,true);fs.chmodSync(t.output,0o755);assert.equal((await c.invoke(t.output,[],{cwd:d})).stdout,'42\n');t.dispose();assert.equal(fs.existsSync(t.dir),false);
  const tb=c.temporaryBuild(bad);const b=await c.compile(compiler,bad,tb.output);const diag=c.parseDiagnostics(b)[0];assert.equal(b.code,66);assert.equal(diag.code,'L001');assert.equal(diag.line,1);assert.equal(diag.column,4);assert.equal(diag.file,bad);assert.equal(b.generated,false);tb.dispose();
  fs.writeFileSync(path.join(d,'broken.slg'),"co['x");fs.writeFileSync(bad,">'broken.slg':MM\nco42");const ti=c.temporaryBuild(bad);const im=c.parseDiagnostics(await c.compile(compiler,bad,ti.output))[0];assert.equal(im.file,path.join(d,'broken.slg'));ti.dispose();
  fs.writeFileSync(bad,'~ab a{rv a;}co[ab[1,2]];');const ta=c.temporaryBuild(bad);const q=c.parseDiagnostics(await c.compile(compiler,bad,ta.output))[0];assert.equal(q.code,'P167');assert.equal(q.physical,false);assert.match(q.message,/Received: 2. Required: 1. Maximum: 1/);ta.dispose();
  const s="~ab a{\nif ?a==1{\nco'hello [x]';\n}\nrv a;\n}\nco[ab[1]];";const f=c.safeIndent(s,2,true);
  const hash=[];for(const x of [s,f]){fs.writeFileSync(good,x);const t=c.temporaryBuild(good);const a=await c.compile(compiler,good,t.output);assert.ok(a.generated,a.stderr);hash.push(c.hashFile(t.output));t.dispose();}assert.equal(hash[0],hash[1]);
  const p=c.retainedBuild(good);const b2=await c.compile(compiler,good,p.output);assert.ok(b2.generated);await assert.rejects(c.compile(compiler,good,p.output),/overwrite/);
 }finally{done();}
});
test('all available documented examples stay byte identical after formatting',{skip:!compiler||!sampleDir},async()=>{
 const {d,done}=tmp();let count=0;
 try{
  for(const n of fs.readdirSync(sampleDir).filter(f=>f.endsWith('.slg'))){
    const text=fs.readFileSync(path.join(sampleDir,n),'utf8'), f=path.join(d,n), hashes=[];
    for(const src of [text,c.safeIndent(text,2,true)]){fs.writeFileSync(f,src);const t=c.temporaryBuild(f),a=await c.compile(compiler,f,t.output);assert.ok(a.generated,n+': '+a.stderr);hashes.push(c.hashFile(t.output));t.dispose();}
    assert.equal(hashes[0],hashes[1],n);count++;
  }
  assert.ok(count>=51);
 }finally{done();}
});

test('real output testing passes stdin and compares exact output, executable inspection',{skip:!compiler},async()=>{
 const {d,done}=tmp();try{
  const f=path.join(d,'echo.slg');fs.writeFileSync(f,'a:=ci[];co[a];');
  const result=await c.verifyOutput(compiler,f,'hello world\n',{input:Buffer.from('hello world\n')});
  assert.equal(result.pass,true,result.run?.stderr||result.build.stderr);
  const fail=await c.verifyOutput(compiler,f,'other\n',{input:Buffer.from('hello world\n')});assert.equal(fail.pass,false);
  const t=c.retainedBuild(f),b=await c.compile(compiler,f,t.output);assert.ok(b.generated);const h=c.inspectExecutable(t.output);assert.equal(h.format,'ELF64');assert.equal(h.machine,'x86-64');assert.equal(h.sha256,c.hashFile(t.output));
 }finally{done();}
});

test('all 50 observed native Windows structured error messages retain their stable codes',()=>{
 const a=require('./windows-diagnostic-fixtures.json');assert.equal(a.length,50);
 for(const row of a){const ds=c.parseDiagnostics({code:66,generated:false,stderr:row.stderr});assert.ok(ds[0]?.code,row.name);}
});

test('signature context respects nested calls and quoted commas',()=>{
 const s="mu[m,'a,b',mg[n,'key']]";const at=s.indexOf("'key'");
 assert.deepEqual(c.callContext(s,at),{name:'mg',parameter:1});
 const t="mu[m,'a,b',";
 assert.deepEqual(c.callContext(t,t.length),{name:'mu',parameter:2});
 const u="SY.pc[args,";
 assert.deepEqual(c.callContext(u,u.length),{name:'SY.pc',parameter:1});
});

test('V2 menus and shortcuts work before configuration context initialization',()=>{
 const p=require('../package.json');assert.equal(p.version,'2.0.12');
 for(const x of [...p.contributes.keybindings,...p.contributes.menus.commandPalette]){assert.ok(x.when.includes('!slug.legacyMode'));assert.ok(!x.when.includes('config.slug.toolchain'));}
 assert.ok(p.contributes.menus.commandPalette.some(x=>x.command==='slug.selectCompiler'));
 assert.equal(p.contributes.keybindings.find(x=>x.key==='f5').command,'slug.debugNative');
 assert.equal(p.contributes.configuration.properties['slug.nativeDebugStopAtEntry'].default,false);
 assert.equal(p.contributes.configurationDefaults['[slug]']['editor.semanticHighlighting.enabled'],true);
 assert.ok(p.contributes.semanticTokenScopes.some(x=>x.language==='slug'));
 assert.ok(p.contributes.taskDefinitions.some(x=>x.type==='slug'&&x.required.includes('action')));
 assert.ok(p.contributes.debuggers.some(x=>x.type==='slug'&&x.languages.includes('slug')));
});
