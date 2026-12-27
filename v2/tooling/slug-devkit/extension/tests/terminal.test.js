'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const {EventEmitter:NodeEmitter}=require('node:events');
const {createStandaloneTerminal}=require('../src/standalone-terminal');
class EventEmitter {constructor(){this.e=new NodeEmitter();this.event=f=>{this.e.on('data',f);return{dispose:()=>this.e.off('data',f)};};}fire(s){this.e.emit('data',s);}dispose(){this.e.removeAllListeners();}}
const wait=async(cond)=>{for(let i=0;i<300&&!cond();i++)await new Promise(r=>setTimeout(r,10));assert.ok(cond(),'wait for terminal timed out');};
test('loose-file terminal preserves input, cwd, exit status and does not invoke a shell',async()=>{
 const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'slug terminal '));const p=path.join(cwd,'sample.js');
 fs.writeFileSync(p,"const rl=require('readline').createInterface({input:process.stdin});console.log('cwd: '+process.cwd());console.log('arg: '+process.argv[2]);console.log('ready');rl.once('line',s=>{console.log('input: '+s);rl.close();process.stdin.destroy();});");
 const t=createStandaloneTerminal({EventEmitter},process.execPath,[p,'a b;literal'],cwd);let out='';t.onDidWrite(s=>out+=s);
 try{t.open();await wait(()=>out.includes('ready'));t.handleInput('hello worlX\x7fd\r');await wait(()=>out.includes('[SLUG process exited with code 0]'));assert.ok(out.includes('cwd: '+cwd));assert.ok(out.includes('arg: a b;literal'));assert.ok(out.includes('input: hello world'));}finally{t.close();fs.rmSync(cwd,{recursive:true,force:true});}
});
test('real native SLUG console input works in loose-file terminal',{skip:!process.env.SLUG_TEST_COMPILER},async()=>{
 const core=require('../src/core'), cwd=fs.mkdtempSync(path.join(os.tmpdir(),'slug terminal native '));
 const source=path.join(cwd,'hello.slg');fs.writeFileSync(source,'a:=ci[];co[a];');
 let t;try{const b=core.retainedBuild(source),result=await core.compile(process.env.SLUG_TEST_COMPILER,source,b.output);assert.ok(result.generated,result.stderr);
  t=createStandaloneTerminal({EventEmitter},b.output,[],cwd);let out='';t.onDidWrite(s=>out+=s);t.open();t.handleInput('hello world\r');await wait(()=>out.includes('[SLUG process exited with code 0]'));assert.ok(out.includes('hello world\r\nhello world\r\n'),out);
 }finally{t?.close();fs.rmSync(cwd,{recursive:true,force:true});}
});
