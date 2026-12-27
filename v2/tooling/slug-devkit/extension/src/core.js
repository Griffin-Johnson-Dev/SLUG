'use strict';
// Editor helpers only. The released compiler is the authority for language validity.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const crypto = require('crypto');

function fileExists(p) { try { return fs.statSync(p).isFile(); } catch { return false; } }
function resolveCompiler(configured='', env=process.env, platform=process.platform) {
  const win=platform==='win32';
  // File Explorer's Copy as path includes one surrounding pair of double quotes.
  // Strip only that pair; this is still a literal path, never a shell command.
  configured=configured.trim();
  if(configured.startsWith('"')&&configured.endsWith('"'))configured=configured.slice(1,-1);
  const valid=p=>typeof p==='string' && fileExists(p) && (!win || /\.exe$/i.test(p));
  if (configured) {
    if (!path.isAbsolute(configured)) throw Error('Set SLUG: Compiler Path to the absolute path of the V2 native compiler.');
    if (!valid(configured)) throw Error('The configured SLUG compiler is missing or is not a native executable: '+configured);
    return path.resolve(configured);
  }
  const names=win?['slug.exe']:['slug'];
  for(const dir of (env.PATH||env.Path||'').split(path.delimiter).filter(Boolean)) {
    if(!path.isAbsolute(dir))continue;
    for (const name of names) { const p=path.join(dir,name); if(valid(p))return p; }
  }
  throw Error('SLUG V2 compiler not found. Install SLUG 2.0.1 or set SLUG: Compiler Path to slug / slug.exe.');
}
function invoke(exe,args,{cwd,timeoutMs=90000,signal,cap=1024*1024,input}={}) {
  // Direct process creation, never shell interpolation or automatic execution of generated files.
  return new Promise(resolve=>{
    let p, timer, finished=false, stopReason=null, total=0;
    const out=[],err=[];
    const done=(code,childSignal,error)=>{if(finished)return;finished=true;clearTimeout(timer);
      if(signal)signal.removeEventListener('abort',abort);
      resolve({code,signal:childSignal,error:error?.message||null,reason:stopReason,
        stdout:Buffer.concat(out).toString('utf8'),stderr:Buffer.concat(err).toString('utf8')});};
    const stop=why=>{if(!stopReason)stopReason=why;try{p?.kill();}catch{}};
    const abort=()=>stop('cancelled');
    if(signal?.aborted){stopReason='cancelled';done(null,null,null);return;}
    try{p=spawn(exe,args,{cwd,shell:false,windowsHide:true,stdio:[input===undefined?'ignore':'pipe','pipe','pipe']});}
    catch(e){done(null,null,e);return;}
    const add=(arr,b)=>{if(total>=cap)return; const left=cap-total;arr.push(b.subarray(0,left));total+=b.length;if(total>cap)stop('output limit');};
    p.stdout.on('data',b=>add(out,b));p.stderr.on('data',b=>add(err,b));
    p.once('error',e=>done(null,null,e));p.once('close',(code,sig)=>done(code,sig,null));
    if(p.stdin){p.stdin.on('error',()=>{});p.stdin.end(input);}
    timer=setTimeout(()=>stop('timeout'),timeoutMs);
    if(signal){signal.addEventListener('abort',abort,{once:true});if(signal.aborted)abort();}
  });
}
function hashFile(p){return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');}
async function compile(exe,source,output,opts={}) {
  if(path.resolve(source)===path.resolve(output))throw Error('Input and output must be different paths.');
  if(!fileExists(source))throw Error('Save the SLUG source file first.');
  if(fs.existsSync(output))throw Error('Refusing to overwrite an existing output file: '+output);
  const result=await invoke(exe,[source,output],{cwd:path.dirname(source),...opts});
  const generated=result.code===0&&!result.reason&&!result.error&&fileExists(output);
  if(generated&&process.platform!=='win32')fs.chmodSync(output,0o700);
  return {...result,generated,output};
}
function temporaryBuild(source,host=process.platform) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'slug-check-'));
  return {dir,output:path.join(dir,'checked'+(host==='win32'?'.exe':'')),dispose(){fs.rmSync(dir,{recursive:true,force:true});}};
}
function retainedBuild(source,host=process.platform) {
  const parent=path.join(path.dirname(source),'.slug-build');
  // Never overwrite or clean another build. Refuse a symlink destination.
  try{fs.mkdirSync(parent);}catch(e){if(e.code!=='EEXIST')throw e;}
  if(!fs.lstatSync(parent).isDirectory()||fs.lstatSync(parent).isSymbolicLink())throw Error('The .slug-build destination is not a real directory.');
  const stem=path.basename(source,path.extname(source)).replace(/[<>:"/\\|?*]/g,'_')||'program';
  const dir=fs.mkdtempSync(path.join(parent,stem+'-'));
  return {dir,output:path.join(dir,stem+(host==='win32'?'.exe':''))};
}
function unescapePayload(s){return s.replace(/\\([nrt0\\'])/g,(_,c)=>({n:'\n',r:'\r',t:'\t','0':'\0','\\':'\\',"'":"'"}[c]));}
function parseDiagnostics(result) {
  const text=(result.stderr||'').trim(), items=[];
  // Current compiler emits an ER representation on stderr. Keep exact details,
  // including any linked-source offset, but never manufacture physical locations.
  for(const line of text.split(/\r?\n/).filter(Boolean)) {
    const m=line.match(/payload='((?:\\.|[^'\\])*)', cause=/);
    const payload=m?unescapePayload(m[1]):line;
    const p=payload.match(/^(.*?):(\d+):(\d+):\s*SLUG\s+([A-Z]\d{3}):\s*([\s\S]+)$/);
    if(p){items.push({file:p[1],line:Number(p[2]),column:Number(p[3]),code:p[4],message:p[5],physical:true});continue;}
    const q=payload.match(/^SLUG\s+([A-Z]\d{3}):\s*([\s\S]+)$/);
    if(q){items.push({code:q[1],message:q[2],physical:false});continue;}
    items.push({code:undefined,message:line,physical:false});
  }
  if(result.reason==='cancelled')return [];
  if(result.reason||result.error||(!result.generated&&items.length===0)){
    const msg=result.reason==='timeout'?'Compiler timed out. Increase SLUG: Compiler Timeout or inspect the build log.':result.reason==='output limit'?'Compiler output exceeded the safety limit. Inspect the source and compiler.':result.error||'Compiler exited with '+(result.code??result.signal??'unknown status')+' without generating an executable. Verify that SLUG V2 is configured.';
    items.push({message:msg,physical:false});
  }
  return items;
}
function utf16Column(line,oneBased){return Array.from(line).slice(0,Math.max(0,oneBased-1)).join('').length;}
// Lexical mask preserving UTF-16 offsets and physical newlines. Deliberately
// opaque strings/comments; no claim to parse all deterministic SLUG syntax.
function maskOpaque(s) {
  let mask=s.split(''),i=0;
  const hide=(a,b)=>{for(let n=a;n<b;n++)if(s[n]!=='\n'&&s[n]!=='\r')mask[n]=' ';};
  while(i<s.length){
    const a=i;
    if(s[i]==="'"){i++;while(i<s.length){if(s[i]==='\\'){i=Math.min(s.length,i+2);continue;}if(s[i++]==="'")break;}hide(a,i);}
    else if(s.slice(i,i+2)==='##'){i+=2;while(i<s.length&&!/[\r\n]/.test(s[i]))i++;hide(a,i);}
    else if(s.slice(i,i+2)==='#*'){i+=2;let depth=1;while(i<s.length&&depth){if(s.slice(i,i+2)==='#*'){depth++;i+=2;}else if(s.slice(i,i+2)==='*#'){depth--;i+=2;}else i++;}hide(a,i);}
    else i++;
  }
  return mask.join('');
}
// Find explicit declaration headers, not inferred semantics. Single-letter locals
// and two-letter functions are native forms; only unambiguous exact definitions link.
function symbols(s){
  const m=maskOpaque(s), result=[];
  const add=(rx,kind,group=1)=>{for(const a of m.matchAll(rx)){const raw=a[group];const at=a.index+a[0].indexOf(raw);result.push({name:raw.replace(/\s/g,''),start:at,end:at+raw.length,kind});}};
  add(/~\s*([a-z][ \t\r\n]*[a-z])(?=[\s\[{a-z_@])/g,'function');
  add(/#\s*(?:\?\s*)?([A-Z][ \t\r\n]*[A-Z])(?=[\s{\[])/g,'class');
  add(/(?<![a-zA-Z0-9_])(_[A-Za-z0-9 \t]+_|[a-z])\s*(?:@\s*(?:i|u|f|s|b)\s*(?:8|16|32|64)?)?\s*:\s*(?::\s*)?=/g,'binding');
  return result.sort((a,b)=>a.start-b.start);
}
function functionDetails(text,symbol){
  if(!symbol||symbol.kind!=='function')return null;
  const mask=maskOpaque(text),open=mask.indexOf('{',symbol.end);
  if(open<0)return null;
  // Only derive parameters from an unambiguously simple declaration header.
  // Do not infer types, scope resolution, or arbitrary dense grammar.
  const header=text.slice(symbol.end,open).trim(),compact=header.replace(/\s/g,'');
  const body=compact.startsWith('[')&&compact.endsWith(']')?compact.slice(1,-1).replace(/,/g,''):compact;
  const matches=[...body.matchAll(/(_[A-Za-z0-9]+_|[a-z])(?:@(i(?:8|16|32|64)?|u(?:8|16|32|64)?|f(?:64)?|s|b))?/g)];
  const parameters=matches.map(x=>x[0]).join('')===body?matches.map(x=>({name:x[1],type:x[2]||null})):null;
  const lines=text.slice(0,symbol.start).split(/\r?\n/),line=lines.length;
  // Drop the current declaration line, then collect preceding documentation comments.
  lines.pop();while(lines.length&&!lines.at(-1).trim())lines.pop();
  const docs=[];while(lines.length&&docs.length<6&&/^\s*##!?/.test(lines.at(-1)))docs.unshift(lines.pop().replace(/^\s*##!?\s*/,''));
  let depth=0,end=open;for(let i=open;i<mask.length;i++){if(mask[i]==='{')depth++;else if(mask[i]==='}'&&!--depth){end=i+1;break;}}
  return {name:symbol.name,line,header:'~'+symbol.name+(header?' '+header:'')+' { … }',parameters,doc:docs.join('\n').slice(0,600),open,end};
}
function imports(s){
  const mask=maskOpaque(s),results=[];
  // An import marker must be outside opaque text; literal contents come from original.
  for(const a of s.matchAll(/>[ \t\r\n]*'([^'\r\n]+)'(?:[ \t\r\n]*:[ \t\r\n]*([A-Z][ \t\r\n]*[A-Z]|_[A-Za-z0-9]+_|[a-z]))?/g)){
    if(mask[a.index]!=='>'||a[1].includes('\\'))continue;
    const start=a.index+a[0].indexOf("'")+1;
    results.push({path:a[1],alias:(a[2]||'').replace(/\s/g,''),start,end:start+a[1].length});
  }
  return results;
}
function safeIndent(s,tabSize=2,insertSpaces=true){
  const m=maskOpaque(s),unit=insertSpaces?' '.repeat(Math.max(1,Math.min(tabSize,8))):'\t';
  // Preserve all lines beginning inside an opaque literal or block comment.
  const split=s.split(/(\r\n|\n|\r)/), mm=m.split(/(\r\n|\n|\r)/);
  let depth=0,inside=null,blockDepth=0,changed=false;
  for(let k=0;k<split.length;k+=2){
    const raw=split[k],code=mm[k]||'';
    const opaqueAtStart=inside!==null||blockDepth>0;
    const lead=raw.match(/^[ \t]*/)[0];
    if(!opaqueAtStart&&raw.trim().length){
      const closers=(code.trimStart().match(/^[}\]]+/)||[''])[0].length;
      const indent=unit.repeat(Math.max(0,Math.min(100,depth-closers)));
      if(lead!==indent){split[k]=indent+raw.slice(lead.length);changed=true;}
    }
    for(const ch of code){if(ch==='{'||ch==='[')depth++;else if(ch==='}'||ch===']')depth=Math.max(0,depth-1);}
    // Track lexical continuation without interpreting delimiters inside literals.
    for(let i=0;i<raw.length;i++){
      const two=raw.slice(i,i+2);
      if(inside){if(raw[i]==='\\'){i++;continue;}if(raw[i]==="'")inside=null;continue;}
      if(blockDepth){if(two==='#*'){blockDepth++;i++;}else if(two==='*#'){blockDepth--;i++;}continue;}
      if(two==='##')break;
      if(two==='#*'){blockDepth++;i++;continue;}
      if(raw[i]==="'")inside="'";
    }
  }
  return changed?split.join(''):s;
}
function callContext(text,offset){
  const mask=maskOpaque(text),stack=[];
  for(let i=0;i<Math.min(offset,mask.length);i++){
    const ch=mask[i];
    if(ch==='['||ch==='{')stack.push({ch,i,commas:0});
    else if(ch===']'||ch==='}')stack.pop();
    else if(ch===','&&stack.length)stack[stack.length-1].commas++;
  }
  const top=stack[stack.length-1];if(!top||top.ch!=='[')return null;
  const before=mask.slice(0,top.i).replace(/\s/g,'');
  const m=before.match(/(?:^|[^A-Za-z0-9_])((?:[A-Z][A-Z]|_[A-Za-z0-9]+_|[a-z])\.[a-z][a-z]|[a-z][a-z])\s*$/);
  if(!m)return null;return {name:m[1],parameter:top.commas};
}
function inspectExecutable(file){
  const b=fs.readFileSync(file);const info={bytes:b.length,sha256:hashFile(file)};
  function bounds(n,s){if(n<0||s<0||n+s>b.length)throw Error('Invalid or truncated executable header.');}
  if(b.subarray(0,4).equals(Buffer.from([0x7f,0x45,0x4c,0x46]))){
    bounds(0,64);if(b[4]!==2||b[5]!==1)throw Error('Only little-endian ELF64 inspection is supported.');
    const entry=b.readBigUInt64LE(24);return {...info,format:'ELF64',machine:b.readUInt16LE(18)===62?'x86-64':'other',entry:'0x'+entry.toString(16),programHeaders:b.readUInt16LE(56),sectionHeaders:b.readUInt16LE(60)};
  }
  if(b.subarray(0,2).toString()==='MZ'){
    bounds(0,64);const off=b.readUInt32LE(60);bounds(off,24);if(b.subarray(off,off+4).toString('hex')!=='50450000')throw Error('Invalid PE signature.');
    const n=b.readUInt16LE(off+6),size=b.readUInt16LE(off+20),optional=off+24;bounds(optional,size);if(size<32||b.readUInt16LE(optional)!==0x20b)throw Error('Only PE32+ inspection is supported.');
    const base=b.readBigUInt64LE(optional+24),rva=b.readUInt32LE(optional+16);const sections=[];
    const table=optional+size;bounds(table,n*40);for(let i=0;i<n;i++){const at=table+i*40;sections.push({name:b.subarray(at,at+8).toString('ascii').replace(/\0.*$/,''),virtualAddress:'0x'+b.readUInt32LE(at+12).toString(16),rawBytes:b.readUInt32LE(at+16)});}
    return {...info,format:'PE32+',machine:b.readUInt16LE(off+4)===0x8664?'x86-64':'other',entryRVA:'0x'+rva.toString(16),preferredEntry:'0x'+(base+BigInt(rva)).toString(16),sections};
  }
  throw Error('Not a recognized ELF64 or PE32+ executable.');
}
const normalizeOutput=s=>s.replace(/\r\n/g,'\n');
async function verifyOutput(exe,source,expected,{input=Buffer.alloc(0),timeoutMs=90000,signal}={}){
  const t=temporaryBuild(source);
  try{
    const build=await compile(exe,source,t.output,{timeoutMs,signal});
    if(!build.generated)return {pass:false,build,run:null,expected};
    if(process.platform!=='win32')fs.chmodSync(t.output,0o700);
    const run=await invoke(t.output,[],{cwd:path.dirname(source),timeoutMs,signal,input});
    return {pass:run.code===0&&!run.reason&&!run.error&&normalizeOutput(run.stdout)===normalizeOutput(expected)&&run.stderr==='',build,run,expected};
  }finally{t.dispose();}
}
module.exports={resolveCompiler,invoke,compile,temporaryBuild,retainedBuild,hashFile,parseDiagnostics,utf16Column,maskOpaque,symbols,functionDetails,imports,safeIndent,fileExists,inspectExecutable,verifyOutput,callContext};
