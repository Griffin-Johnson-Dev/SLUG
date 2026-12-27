'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto');
// Private, per-extension-host scratch area. Repeated runs of one source use the
// same executable name so VS Code's native debugger terminal pool can reuse it.
// Never touch the workspace's retained explicit Build outputs.
class RunCache {
 constructor(){this.root=fs.mkdtempSync(path.join(os.tmpdir(),'slug-run-'));this.bySource=new Map();this.byProgram=new Map();this.sequence=0;}
 acquire(source){
  const key=process.platform==='win32'?path.resolve(source).toLowerCase():path.resolve(source);
  let slot=this.bySource.get(key);
  if(!slot){
    const dir=path.join(this.root,crypto.createHash('sha256').update(key).digest('hex').slice(0,24));
    fs.mkdirSync(dir,{mode:0o700});
    const base=path.basename(source,path.extname(source)).replace(/[<>:"/\\|?*]/g,'_')||'program';
    slot={dir,output:path.join(dir,base+(process.platform==='win32'?'.exe':'')),key,phase:null,token:null};
    this.bySource.set(key,slot);this.byProgram.set(slot.output,slot);
  }
  if(slot.phase)throw Error('This SLUG file is already building, running or debugging. Stop the previous execution before starting it again.');
  const st=fs.lstatSync(slot.dir);if(!st.isDirectory()||st.isSymbolicLink())throw Error('SLUG temporary run directory is not a real directory.');
  // Only this exact private temporary output belongs to the extension.
  try{fs.unlinkSync(slot.output);}catch(e){if(e.code!=='ENOENT')throw Error('The previous temporary executable is still in use. Wait for it to exit before running again.');}
  slot.phase='build';slot.token=String(++this.sequence);return slot;
 }
 get(program){return this.byProgram.get(program);}
 release(program,token,{keepOutput=false}={}){
  const slot=this.get(program);if(!slot||token!==slot.token||!slot.phase)return false;
  slot.phase=null;
  // Keep one reusable debugger executable until a new build or extension exit:
  // VS Code Restart may relaunch the existing native configuration.
  if(keepOutput)return true;
  // An exited Windows executable may briefly be locked. Leave the private
  // filename in place if necessary; the next acquire retries the unlink.
  try{fs.unlinkSync(slot.output);}catch(e){if(e.code!=='ENOENT')return false;}
  return true;
 }
 dispose(){
  for(const slot of this.bySource.values())if(!slot.phase){
    try{fs.unlinkSync(slot.output);}catch{}
    try{fs.rmdirSync(slot.dir);}catch{}
  }
  // Never recursively remove anything unexpected or any active run.
  try{fs.rmdirSync(this.root);}catch{}
 }
}
module.exports={RunCache};
