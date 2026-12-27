'use strict';
const vscode=require('vscode');
const fs=require('fs');
const path=require('path');
const core=require('./src/core');
const editorLex=require('./src/editor-lex');
const {inferDiagnosticLocation,inferMissingCloser}=require('./src/diagnostic-location');
const {createStandaloneTerminal}=require('./src/standalone-terminal');
const {RunCache}=require('./src/run-cache');
const {keywords,modules}=require('./src/reference');
const catalog=require('./docs/DIAGNOSTIC_CATALOG.json');
const catalogMap=new Map(catalog.map(x=>[x.code,x]));
const SELECTOR={language:'slug',scheme:'file'};
let legacy=null,state=null;
const cfg=uri=>vscode.workspace.getConfiguration('slug',uri);
const isSlug=d=>!!d&&d.languageId==='slug'&&d.uri.scheme==='file';
const active=()=>vscode.window.activeTextEditor?.document;
function trusted(){if(!vscode.workspace.isTrusted)throw Error('Trust the workspace before running an installed compiler or generated program.');}
function config(doc){return cfg(doc?.uri);}
function compiler(doc){trusted();return core.resolveCompiler(config(doc).get('compilerPath','').trim());}
function timeout(doc){return Math.max(1,Math.min(3600,config(doc).get('compilerTimeoutSeconds',90)))*1000;}
function error(err){if(state)state.log.appendLine(String(err?.message||err));vscode.window.showErrorMessage('SLUG: '+String(err?.message||err));}
function register(context,d){context.subscriptions.push(d);return d;}
function command(context,name,fn){return register(context,vscode.commands.registerCommand('slug.'+name,async(...a)=>{try{return await fn(...a);}catch(e){error(e);}}));}
function pos(doc,start,end){return new vscode.Range(doc.positionAt(start),doc.positionAt(end));}
function status(text,tip){if(state){state.status.text=text;state.status.tooltip=tip;}}
function rootFor(doc){return vscode.workspace.getWorkspaceFolder(doc.uri)?.uri.fsPath||path.dirname(doc.uri.fsPath);}
function within(root,p){const rel=path.relative(path.resolve(root),path.resolve(p));return rel===''||(!rel.startsWith('..'+path.sep)&&rel!=='..'&&!path.isAbsolute(rel));}
function samePath(a,b){return process.platform==='win32'?path.resolve(a).toLowerCase()===path.resolve(b).toLowerCase():path.resolve(a)===path.resolve(b);}
function safeLocal(doc,p){
  if(!p||p.startsWith('@'))return null;
  const target=path.resolve(path.dirname(doc.uri.fsPath),p);
  if(!within(rootFor(doc),target)||!core.fileExists(target))return null;
  try{const real=fs.realpathSync(target),root=fs.realpathSync(rootFor(doc));if(!within(root,real))return null;}catch{return null;}
  return target;
}
function makeMarkdown(title,body,example){
  const m=new vscode.MarkdownString(undefined,true);m.isTrusted=false;m.appendMarkdown('**'+title+'**\n\n');m.appendText(body);if(example){m.appendMarkdown('\n\n');m.appendCodeblock(example,'slug');}return m;
}
function setDiagnostics(owner,entries){
  // Keep diagnostics per compilation owner. The same imported module may be
  // checked by more than one root; rebuilding one root must not erase others.
  state.byOwner.set(owner,entries);
  const union=new Map();
  for(const group of state.byOwner.values())for(const x of group){
    const key=x.uri.toString();if(!union.has(key))union.set(key,{uri:x.uri,items:[]});
    const a=union.get(key).items;
    if(!a.some(y=>y.message===x.diag.message&&y.code===x.diag.code&&y.range.start.line===x.diag.range.start.line&&y.range.start.character===x.diag.range.start.character))a.push(x.diag);
  }
  for(const key of state.rendered)if(!union.has(key))state.diagnostics.delete(vscode.Uri.parse(key));
  for(const x of union.values())state.diagnostics.set(x.uri,x.items);
  state.rendered=new Set(union.keys());
}
function invalidate(doc){
  if(!state)return;
  // Edits invalidate both a direct check and any compilation using this document.
  // Do not show old source coordinates after arbitrary unsaved changes.
  for(const controller of state.controllers.values())controller.abort();
  state.controllers.clear();
  if(!doc){state.byOwner.clear();state.rendered.clear();state.diagnostics.clear();}
  else {
    const uri=doc.uri.toString();
    for(const [owner,items] of [...state.byOwner])if(owner===uri||items.some(x=>x.uri.toString()===uri))setDiagnostics(owner,[]);
  }
  if(doc&&isSlug(doc))status('$(circle-outline) SLUG','Saved-file checks only; save to refresh diagnostics.');
}
function compilerIdentity(exe){
  if(!exe)return null;
  try{const stat=fs.statSync(exe);return exe+'|'+stat.size+'|'+stat.mtimeMs;}catch{return null;}
}
function rememberValid(doc,exe){
  const key=doc.uri.toString(),source=doc.getText(),id=compilerIdentity(exe);
  if(!id||source.length>1024*1024)return;
  state.lastValid.delete(key);state.lastValid.set(key,{source,id});
  while(state.lastValid.size>32)state.lastValid.delete(state.lastValid.keys().next().value);
}
function previousValid(doc,exe){
  const entry=state.lastValid.get(doc.uri.toString());return entry&&entry.id===compilerIdentity(exe)?entry.source:undefined;
}
async function diagnosticEntries(doc,result,exe){
  const entries=[];
  for(const d of core.parseDiagnostics(result)){
    let target=doc,physical=false,placement='';
    if(d.physical&&d.file){
      const candidate=path.resolve(path.dirname(doc.uri.fsPath),d.file);
      if(samePath(candidate,doc.uri.fsPath)){physical=true;}
      else if(within(rootFor(doc),candidate)&&core.fileExists(candidate)){
        try{
          if(within(fs.realpathSync(rootFor(doc)),fs.realpathSync(candidate))){
            const imported=await vscode.workspace.openTextDocument(vscode.Uri.file(candidate));
            if(!imported.isDirty){target=imported;physical=true;}
          }
        }catch{}
      }
      if(physical&&(d.line<1||d.line>target.lineCount||d.column<1||d.column>Array.from(target.lineAt(d.line-1).text).length+1)){physical=false;target=doc;}
      if(!physical)placement=' (Compiler reported '+d.file+':'+d.line+':'+d.column+'; no verified editor range.)';
    }else placement=' (No physical source range supplied; see SLUG output for details.)';
    const closer=physical&&target===doc?inferMissingCloser(doc.getText(),d,previousValid(doc,exe)):null;
    const inferred=!physical&&!d.physical?inferDiagnosticLocation(doc.getText(),d,previousValid(doc,exe)):null;
    let range,message=d.message;
    if(closer){
      const p=closer.insertion===null?null:doc.positionAt(closer.insertion);range=pos(doc,closer.start,closer.end);
      message+=' '+closer.suggestion;
      placement=(p?' (Likely insertion: line '+(p.line+1)+', character '+(Array.from(doc.lineAt(p.line).text.slice(0,p.character)).length+1)+' — editor inferred from '+closer.reason+'.':' (Editor identified the unmatched opening bracket; insertion not inferred.')+' '+(d.code==='L004'?'Compiler detection':'Compiler unmatched opener')+': line '+d.line+', character '+d.column+'.)';
    }else if(inferred){
      const p=doc.positionAt(inferred.start);range=pos(doc,inferred.start,inferred.end);
      placement=' (Likely line '+(p.line+1)+', character '+(Array.from(doc.lineAt(p.line).text.slice(0,p.character)).length+1)+' — editor inferred from '+inferred.reason+'; compiler supplied no physical source range.'+(inferred.kind==='recent-edit'?' The edit is a clue, not a verified cause.':'')+')';
      if(inferred.suggestion)message+=' '+inferred.suggestion;
    }else{
      const line=physical?Math.max(0,Math.min(target.lineCount-1,d.line-1)):0;
      const content=target.lineAt(line).text, character=physical?core.utf16Column(content,d.column):0;
      const end=physical?Math.min(content.length,character+(Array.from(content.slice(character))[0]?.length||0)):character;
      if(physical)placement=' (Line '+d.line+', character '+d.column+'.)';
      else if(!d.physical)placement=' (File-level diagnostic. No physical source range supplied; the Problems marker at file start is not the error location.)';
      range=new vscode.Range(line,character,line,end);
    }
    const diag=new vscode.Diagnostic(range,message+placement,vscode.DiagnosticSeverity.Error);
    diag.source='SLUG V2 compiler';if(d.code)diag.code=d.code;
    entries.push({uri:target.uri,diag});
  }
  return entries;
}
function logCompilerResult(label,result,doc,exe){
  const summaries=core.parseDiagnostics(result).map(d=>{
    const closer=doc&&d.physical&&d.file&&samePath(path.resolve(path.dirname(doc.uri.fsPath),d.file),doc.uri.fsPath)?inferMissingCloser(doc.getText(),d,previousValid(doc,exe)):null;
    const cp=closer&&closer.insertion!==null?doc.positionAt(closer.insertion):null;
    const candidate=doc&&!d.physical?inferDiagnosticLocation(doc.getText(),d,previousValid(doc,exe)):null;
    const p=candidate?doc.positionAt(candidate.start):null;
    return (d.code?d.code+' · ':'')+(d.physical?d.file+' · Line '+d.line+', character '+d.column+ ' · '+(cp?'Likely insertion line '+(cp.line+1)+', character '+(Array.from(doc.lineAt(cp.line).text.slice(0,cp.character)).length+1)+' (editor inferred; compiler detection location retained) · ':''):p?'Editor-inferred line '+(p.line+1)+', character '+(Array.from(doc.lineAt(p.line).text.slice(0,p.character)).length+1)+' (no compiler source coordinates) · ':'No verified physical location · ')+d.message;
  });
  state.log.appendLine(label+'\n'+(result.generated?'Build/check succeeded.':summaries.join('\n')||'Compilation did not finish.')+'\n--- Raw compiler output ---\n'+result.stdout+result.stderr+(result.reason||result.error||'')+'\n--- End raw output ---');
}
async function runCheck(doc,{foreground=false}={}){
  if(!isSlug(doc)||doc.isDirty||!vscode.workspace.isTrusted)return;
  const key=doc.uri.toString(),version=doc.version;
  const old=state.controllers.get(key);old?.abort();
  const controller=new AbortController();state.controllers.set(key,controller);
  let temp;
  try{
    const exe=compiler(doc);temp=core.temporaryBuild(doc.uri.fsPath);
    status('$(sync~spin) SLUG','Checking saved source with the native compiler.');
    const result=await core.compile(exe,doc.uri.fsPath,temp.output,{timeoutMs:timeout(doc),signal:controller.signal});
    if(controller.signal.aborted||doc.isDirty||doc.version!==version||state.controllers.get(key)!==controller)return;
    const entries=await diagnosticEntries(doc,result,exe);
    if(controller.signal.aborted||doc.isDirty||doc.version!==version||state.controllers.get(key)!==controller)return;
    setDiagnostics(key,entries);if(result.generated)rememberValid(doc,exe);
    status(result.generated?'$(check) SLUG':'$(error) SLUG',result.generated?'Native compiler check passed.':'Compiler check failed. Open Problems (Ctrl+Shift+M).');
    logCompilerResult('Check '+doc.fileName,result,doc,exe);
    if(foreground)result.generated?vscode.window.showInformationMessage('SLUG check passed.'):state.log.show(true);
  }catch(e){
    if(foreground)throw e;
    status('$(warning) SLUG',e.message);state.log.appendLine(e.message);
  }finally{
    if(temp)try{temp.dispose();}catch(e){state.log.appendLine('Check output cleanup: '+e.message);}
    if(state.controllers.get(key)===controller)state.controllers.delete(key);
  }
}
function scheduleCheck(doc){
  if(!isSlug(doc)||doc.isDirty||!vscode.workspace.isTrusted||!config(doc).get('checkOnSave',true))return;
  const k=doc.uri.toString();clearTimeout(state.timers.get(k));
  state.timers.set(k,setTimeout(()=>{state.timers.delete(k);runCheck(doc).catch(error);},250));
}
async function getSavedDoc(doc=active()){
  if(!isSlug(doc))throw Error('Open a saved .slg or .slgc file first.');
  if(doc.isDirty){
    if(await vscode.window.showInformationMessage('Save this SLUG file before compiling?','Save and Continue')!=='Save and Continue')return null;
    if(!await doc.save()||doc.isDirty)return null;
  }
  trusted();return doc;
}
async function getProjectDoc(){
  trusted();const current=active();if(!isSlug(current))throw Error('Open a saved SLUG file in the project first.');
  const folder=vscode.workspace.getWorkspaceFolder(current.uri);
  if(!folder)throw Error('Open a project folder in VS Code to use project commands.');
  const rel=config(current).get('entryFile','').trim();
  if(!rel)throw Error('Set SLUG: Project Entry File to a path relative to the workspace folder.');
  const abs=path.resolve(folder.uri.fsPath,rel);
  if(!within(folder.uri.fsPath,abs)||!core.fileExists(abs)||!within(fs.realpathSync(folder.uri.fsPath),fs.realpathSync(abs)))throw Error('SLUG project entry must be an existing file inside the workspace.');
  const d=await vscode.workspace.openTextDocument(vscode.Uri.file(abs));return getSavedDoc(d);
}
async function build(doc,{temporary=false}={}){
  const exe=compiler(doc);
  const output=temporary?state.runCache.acquire(doc.uri.fsPath):core.retainedBuild(doc.uri.fsPath);
  let success=false;
  const version=doc.version;
  status('$(sync~spin) SLUG','Building a native executable.');
  try{return await vscode.window.withProgress({location:vscode.ProgressLocation.Notification,title:'Building SLUG',cancellable:true},async(_,token)=>{
    const abort=new AbortController(),subscription=token.onCancellationRequested(()=>abort.abort());if(token.isCancellationRequested)abort.abort();
    try{
      state.log.appendLine('Build '+doc.fileName+'\nCompiler: '+exe+'\nOutput: '+output.output);
      const r=await core.compile(exe,doc.uri.fsPath,output.output,{timeoutMs:timeout(doc),signal:abort.signal});
      logCompilerResult('Compiler result',r,doc.version===version&&!doc.isDirty?doc:undefined,exe);
      if(doc.version===version&&!doc.isDirty&&!abort.signal.aborted){const entries=await diagnosticEntries(doc,r,exe);if(doc.version===version&&!doc.isDirty&&!abort.signal.aborted){setDiagnostics(doc.uri.toString(),entries);if(r.generated)rememberValid(doc,exe);}}
      if(!r.generated){status('$(error) SLUG','Build failed or cancelled.');state.log.show(true);return null;}
      state.lastBuilt=output.output;state.lastBuildInfo=core.inspectExecutable(output.output);success=true;status('$(check) SLUG','Build succeeded: '+output.output);
      return output.output;
    }finally{subscription.dispose();}
  });}finally{if(temporary&&!success)state.runCache.release(output.output,output.token);}
}
function releaseUnlaunched(program){const slot=state.runCache.get(program);if(slot?.phase==='build')state.runCache.release(program,slot.token);}
async function executeRun(doc,program){
  const slot=state.runCache.get(program),token=slot?.token;
  try{
    const args=config(doc).get('programArgs',[]);
    if(!Array.isArray(args)||args.some(x=>typeof x!=='string'))throw Error('SLUG programArgs must be an array of strings.');
    const scope=vscode.workspace.getWorkspaceFolder(doc.uri);
    if(slot)slot.phase='run';
    // Outside a workspace, own a lightweight terminal; remove only the prior
    // completed terminal for this same source, never a user-created terminal.
    if(!scope){
      const old=state.standaloneTerminals.get(program);if(old?.finished)old.terminal.dispose();
      const item={finished:false,terminal:null};
      const pty=createStandaloneTerminal(vscode,program,args,path.dirname(doc.uri.fsPath),()=>{
        item.finished=true;state?.runCache.release(program,token);
      });
      item.terminal=vscode.window.createTerminal({name:'SLUG: '+path.basename(doc.fileName),pty});state.standaloneTerminals.set(program,item);item.terminal.show();return;
    }
    const t=new vscode.Task({type:'slug',action:'run',source:path.relative(scope.uri.fsPath,doc.uri.fsPath),runToken:token},scope,'Run '+path.basename(doc.fileName),'SLUG',new vscode.ProcessExecution(program,args,{cwd:path.dirname(doc.uri.fsPath)}));
    t.presentationOptions={reveal:vscode.TaskRevealKind.Always,panel:vscode.TaskPanelKind.Shared,clear:true,focus:true};
    state.runningTasks.set(token,program);await vscode.tasks.executeTask(t);
  }catch(e){state.runningTasks.delete(token);if(slot)state.runCache.release(program,token);throw e;}
}
function reserveDebug(program){
  const slot=state.runCache.get(program);if(!slot)return;
  slot.phase='debug';const token=slot.token;
  // Handle a cancelled launch that never creates a debug session.
  const timer=setTimeout(()=>{if(state?.debugPending.get(program)?.token===token){state.debugPending.delete(program);state.runCache.release(program,token);}},120000);
  state.debugPending.set(program,{token,timer});return token;
}
function abandonDebug(program){
  const entry=state.debugPending.get(program);if(!entry)return;
  clearTimeout(entry.timer);state.debugPending.delete(program);state.runCache.release(program,entry.token);
}
function registerRunLifecycle(context){
  register(context,vscode.tasks.onDidEndTask(event=>{
    const token=event.execution.task.definition.runToken,program=state.runningTasks.get(token);
    if(program){state.runningTasks.delete(token);state.runCache.release(program,token);}
  }));
  register(context,vscode.debug.onDidStartDebugSession(session=>{
    const program=session.configuration.program,entry=state.debugPending.get(program);
    if(entry){clearTimeout(entry.timer);state.debugPending.delete(program);state.debugActive.set(session.id,{program,token:entry.token});}
    else {const slot=state.runCache.get(program);if(slot&&!slot.phase&&core.fileExists(program)){slot.phase='debug';state.debugActive.set(session.id,{program,token:slot.token});}}
  }));
  register(context,vscode.debug.onDidTerminateDebugSession(session=>{
    const active=state.debugActive.get(session.id);if(active){state.debugActive.delete(session.id);state.runCache.release(active.program,active.token,{keepOutput:true});}
  }));
}
async function nativeDebugConfig(doc,program){
  trusted();
  const cpp=vscode.extensions.getExtension('ms-vscode.cpptools');
  if(!cpp){
    const choice=await vscode.window.showInformationMessage('Native debugging requires the optional Microsoft C/C++ extension. SLUG source-level debugging is not implemented yet.','Run without debugging','Find Microsoft C/C++');
    if(choice==='Run without debugging')await executeRun(doc,program);
    else if(choice==='Find Microsoft C/C++')await vscode.commands.executeCommand('extension.open','ms-vscode.cpptools');
    return undefined;
  }
  // Explain the native-only limitation once per VS Code profile. F5 is then
  // an explicit user request to launch; no repetitive modal is needed.
  if(!state.globalState.get('nativeDebugLimitationsAcknowledged',false)){
    const decision=await vscode.window.showWarningMessage('V2.0.1 emits no debugger symbols or source line tables. This optional native session supports inspection at machine-code level only, not SLUG breakpoints, source stepping or SLUG variable watches.','Start native debugger','Run without debugging');
    if(decision==='Run without debugging'){await executeRun(doc,program);return undefined;}
    if(decision!=='Start native debugger')return undefined;
    await state.globalState.update('nativeDebugLimitationsAcknowledged',true);
  }
  const userArgs=config(doc).get('programArgs',[]);
  if(!Array.isArray(userArgs)||userArgs.some(x=>typeof x!=='string'))throw Error('SLUG programArgs must be an array of strings.');
  const cfg={name:'SLUG native: '+path.basename(doc.fileName),type:process.platform==='win32'?'cppvsdbg':'cppdbg',request:'launch',program,args:userArgs,cwd:path.dirname(doc.uri.fsPath),stopAtEntry:config(doc).get('nativeDebugStopAtEntry',false)===true};
  if(process.platform==='win32'){cfg.console='integratedTerminal';}
  else{cfg.MIMode='gdb';const p=config(doc).get('miDebuggerPath','').trim();if(p)cfg.miDebuggerPath=p;cfg.externalConsole=false;}
  return cfg;
}
async function debugNative(doc,program){
  try{
    const native=await nativeDebugConfig(doc,program);
    if(native){
      reserveDebug(program);
      try{if(!await vscode.debug.startDebugging(vscode.workspace.getWorkspaceFolder(doc.uri),native))throw Error('Native debugger did not start. Check the optional native C/C++ debugger installation and its output.');}
      catch(e){abandonDebug(program);throw e;}
    }
  }finally{releaseUnlaunched(program);}
}
function registerDebugProvider(context){
  // The SLUG contribution registers the language with the built-in Run menu.
  // Native Run Without Debugging is routed to the existing ordinary run path;
  // actual debug uses the installed C/C++ adapter, not a simulated SLUG debugger.
  register(context,vscode.debug.registerDebugConfigurationProvider('slug',{
    provideDebugConfigurations(){return [{type:'slug',request:'launch',name:'SLUG: Current File'}];},
    async resolveDebugConfiguration(folder,launch,token){
      let program;try{
        if(token?.isCancellationRequested)return undefined;
        const doc=await getSavedDoc();if(!doc||token?.isCancellationRequested)return undefined;
        program=await build(doc,{temporary:true});if(!program||token?.isCancellationRequested)return undefined;
        if(launch?.noDebug===true){await executeRun(doc,program);return undefined;}
        const native=await nativeDebugConfig(doc,program);
        if(native&&!token?.isCancellationRequested){reserveDebug(program);return native;}return undefined;
      }catch(e){error(e);return undefined;}finally{if(program)releaseUnlaunched(program);}
    }
  }));
}
function symbolKind(k){return k==='function'?vscode.SymbolKind.Function:k==='class'?vscode.SymbolKind.Class:vscode.SymbolKind.Variable;}
const WORD_RE=/_\w+_|@b[01]|@(?:i(?:8|16|32|64)?|u(?:8|16|32|64)?|f(?:64)?|s|b)|[A-Za-z][A-Za-z0-9_]*|::=|:=|===|!==|==|!=|<=|>=|\/\/|[~$+\-*/%^!?=<>;\[\]{}]/;
function wordRange(doc,position){return doc.getWordRangeAtPosition(position,WORD_RE);}
function word(doc,position){
 const raw=doc.getText(),i=doc.offsetAt(position);
 if(core.maskOpaque(raw)[i]===' '&&!/\s/.test(raw[i]||' '))return '';
 const line=doc.lineAt(position.line).text,j=position.character;
 const range=wordRange(doc,position);
 return range?doc.getText(range):line[j]||'';
}
function functionMarkdown(info){
 const signature=info.parameters?info.name+'['+info.parameters.map(p=>p.name).join(', ')+']':info.header;
 const body='Function declared in this file (line '+info.line+'). '+(info.parameters?'Parameters: '+(info.parameters.map(p=>p.name+(p.type?' @'+p.type:'')).join(', ')||'none')+'. ':'')+'Returns a value through rv where specified. '+(info.doc?'\n\n'+info.doc:'');
 return makeMarkdown('Function '+signature,body,info.header);
}
function completionLabel(name,kind,detail,documentation){const c=new vscode.CompletionItem(name,kind);c.detail=detail;if(documentation)c.documentation=documentation;return c;}
function readTextFixture(p){
  const b=fs.readFileSync(p);if(b.length>1024*1024||b.includes(0))throw Error('Test fixtures must be plain UTF-8 text no larger than 1 MiB.');
  return new TextDecoder('utf-8',{fatal:true}).decode(b);
}
async function checkOutput(doc,signal){
  trusted();
  const expect=doc.uri.fsPath+'.expected.txt',input=doc.uri.fsPath+'.stdin.txt';
  if(!safeLocal(doc,expect))throw Error('Create a text fixture named '+path.basename(expect)+' beside the source file.');
  const stdin=safeLocal(doc,input)?Buffer.from(readTextFixture(input),'utf8'):Buffer.alloc(0);
  // Reject dirty inputs and symlinks outside the workspace; tests are user-initiated only.
  const dirty=vscode.workspace.textDocuments.some(d=>d.isDirty&&d.uri.scheme==='file'&&[doc.uri.fsPath,expect,input].some(p=>samePath(p,d.uri.fsPath)));
  if(dirty)throw Error('Save the source and test fixtures before testing.');
  return core.verifyOutput(compiler(doc),doc.uri.fsPath,readTextFixture(expect),{input,timeoutMs:timeout(doc),signal});
}
function registerTests(context){
  if(!vscode.tests?.createTestController)return;
  const controller=register(context,vscode.tests.createTestController('slug.tests','SLUG Tests'));
  async function discover(){
    const files=await vscode.workspace.findFiles('**/*.{slg,slgc}.expected.txt','**/{.git,.slug-build,node_modules}/**',500);
    const items=[];
    for(const f of files){
      const p=f.fsPath.slice(0,-'.expected.txt'.length),u=vscode.Uri.file(p),folder=vscode.workspace.getWorkspaceFolder(u);
      if(!folder||!core.fileExists(p))continue;
      try{if(!within(fs.realpathSync(folder.uri.fsPath),fs.realpathSync(p)))continue;}catch{continue;}
      items.push(controller.createTestItem(u.toString(),path.relative(folder.uri.fsPath,p),u));
    }
    controller.items.replace(items);
  }
  controller.resolveHandler=async item=>{if(!item)await discover();};
  controller.refreshHandler=discover;
  controller.createRunProfile('Run SLUG output tests',vscode.TestRunProfileKind.Run,async(request,token)=>{
    const run=controller.createTestRun(request);
    try{
      if(!vscode.workspace.isTrusted){run.appendOutput('Workspace trust is required to run native SLUG tests.');return;}
      if(!request.include)await discover();
      const items=request.include||Array.from(controller.items).map(x=>x[1]);
      const excluded=new Set((request.exclude||[]).map(x=>x.id));
      const abort=new AbortController(),sub=token.onCancellationRequested(()=>abort.abort());
      try{
        for(const item of items){
          if(excluded.has(item.id))continue;
          if(token.isCancellationRequested){run.skipped(item);continue;}
          run.started(item);const begin=Date.now();
          try{
            const doc=await vscode.workspace.openTextDocument(item.uri);
            const result=await checkOutput(doc,abort.signal);
            if(abort.signal.aborted){run.skipped(item);continue;}
            if(result.pass)run.passed(item,Date.now()-begin);
            else if(result.run&&result.run.code===0&&result.run.stdout!==result.expected)run.failed(item,vscode.TestMessage.diff('Output differs from the expected fixture.',result.expected,result.run.stdout),Date.now()-begin);
            else run.failed(item,new vscode.TestMessage((result.run?.stderr||result.build.stderr||result.run?.reason||result.build.reason||'Program returned nonzero or compilation failed.').slice(0,20000)),Date.now()-begin);
          }catch(e){run.failed(item,new vscode.TestMessage(e.message),Date.now()-begin);}
        }
      }finally{sub.dispose();}
    }finally{run.end();}
  },true);
}
const splitTokenCache=new WeakMap();
function splitTokens(doc){
  const cached=splitTokenCache.get(doc);if(cached?.version===doc.version)return cached.tokens;
  const tokens=editorLex.tokens(doc.getText());splitTokenCache.set(doc,{version:doc.version,tokens});return tokens;
}
function splitHover(doc,position){
  const raw=doc.getText(),offset=doc.offsetAt(position),token=editorLex.tokenAt(splitTokens(doc),offset);
  if(!token)return undefined;
  const part=token.parts.find(x=>offset>=x.start&&offset<x.end),range=pos(doc,part.start,part.end);
  if(token.functionName){
    const defs=core.symbols(raw).filter(x=>x.kind==='function'&&x.name===token.functionName);
    if(defs.length!==1)return undefined;
    const info=core.functionDetails(raw,defs[0]);if(info)return new vscode.Hover(functionMarkdown(info),range);
  }
  const ref=token.module?modules[token.module]?.[token.key]:keywords[token.key];
  if(ref)return new vscode.Hover(makeMarkdown(ref[0],ref[2],ref[1]),range);
  if(token.type==='type')return new vscode.Hover(makeMarkdown('Type annotation / cast',token.key+' is an explicit type marker in a supported declaration or conversion context. Whitespace between its characters does not change its spelling.',token.key),range);
}
function registerEditor(context){
  const legend=new vscode.SemanticTokensLegend(['function','keyword','operator','type'],['defaultLibrary','declaration']);
  register(context,vscode.languages.registerDocumentSemanticTokensProvider(SELECTOR,{
    provideDocumentSemanticTokens(doc,token){
      const builder=new vscode.SemanticTokensBuilder(legend);
      if(!token?.isCancellationRequested){
        for(const item of splitTokens(doc))for(const part of item.parts){
          builder.push(pos(doc,part.start,part.end),item.type,item.modifiers);
        }
      }
      return builder.build();
    }
  },legend));

  register(context,vscode.languages.registerCompletionItemProvider(SELECTOR,{
    provideCompletionItems(doc,position){
      const raw=doc.getText(),offset=doc.offsetAt(position);
      const mask=core.maskOpaque(raw);
      if(offset>0&&mask[offset-1]===' '&&!/\s/.test(raw[offset-1]||' '))return [];
      const before=doc.lineAt(position.line).text.slice(0,position.character);
      const alias=before.match(/([A-Za-z]{2}|_[A-Za-z0-9]+_|[a-z])\.([a-z]{0,2})$/);
      if(alias){
        const ref=core.imports(raw).find(x=>x.alias===alias[1]);const mod=ref&&modules[ref.path];
        if(mod)return Object.entries(mod).map(([k,[d,e,detail]])=>completionLabel(k,vscode.CompletionItemKind.Function,d,makeMarkdown(d,detail+' Use the alias declared by the import.',e)));
      }
      const list=Object.entries(keywords).filter(([k])=>/^[a-z@]/.test(k)).map(([k,[title,example,desc]])=>completionLabel(k,vscode.CompletionItemKind.Keyword,title,makeMarkdown(title,desc,example)));
      for(const s of core.symbols(raw)){const info=core.functionDetails(raw,s);list.push(completionLabel(s.name,s.kind==='function'?vscode.CompletionItemKind.Function:s.kind==='class'?vscode.CompletionItemKind.Class:vscode.CompletionItemKind.Variable,info?info.header:'Lexical declaration in this file',info?functionMarkdown(info):undefined));}
      return list;
    }
  },'.','@'));
  register(context,vscode.languages.registerHoverProvider(SELECTOR,{provideHover(doc,p){
    const split=splitHover(doc,p);if(split)return split;
    const raw=doc.getText(),mask=core.maskOpaque(raw),at=doc.offsetAt(p);
    let k=word(doc,p);if(!k)return;
    const before=doc.lineAt(p.line).text;
    const alias=[...before.matchAll(/([A-Za-z]{2}|_[A-Za-z0-9]+_|[a-z])\.([a-z]{2})/g)].find(m=>p.character>=m.index&&p.character<m.index+m[0].length);
    if(alias){const x=core.imports(raw).find(i=>i.alias===alias[1]);const f=x&&modules[x.path]?.[alias[2]];if(f)return new vscode.Hover(makeMarkdown(f[0],f[2]+' Imported from '+x.path+'.',f[1]));}
    const declarations=core.symbols(raw),defs=declarations.filter(x=>x.name===k),range=wordRange(doc,p);
    const after=range?mask.slice(doc.offsetAt(range.end)).trimStart()[0]:undefined;
    // A declared name in an explicit call/definition context takes precedence
    // over an identically spelled control keyword, e.g. tr[...] vs tr{...}.
    const functions=defs.filter(x=>x.kind==='function');
    if(functions.length===1&&(after==='['||at>=functions[0].start&&at<functions[0].end)){
      const info=core.functionDetails(raw,functions[0]);if(info)return new vscode.Hover(functionMarkdown(info));
    }
    if(functions.length>1&&after==='[')return undefined; // do not guess a shadowed definition
    if(!keywords[k]&&/^co\d/.test(k))k='co';
    if(k==='tr'&&after==='[')return undefined; // not a try statement
    const h=keywords[k];if(h)return new vscode.Hover(makeMarkdown(h[0],h[2],h[1]));
    if(defs.length===1)return new vscode.Hover(makeMarkdown(k,'Explicit '+defs[0].kind+' declaration in this file (line '+(doc.positionAt(defs[0].start).line+1)+'). The compiler determines scope and runtime kind.'));
    if(defs.length===0){
      const params=declarations.filter(x=>x.kind==='function').map(x=>core.functionDetails(raw,x)).filter(x=>x?.parameters?.some(y=>y.name===k)&&at>=x.open&&at<x.end);
      if(params.length===1){const item=params[0].parameters.find(x=>x.name===k);return new vscode.Hover(makeMarkdown('Parameter '+k,'Declared parameter of '+params[0].name+'. '+(item.type?'Explicit type annotation: @'+item.type+'.':'Its runtime kind is determined by the argument.')));}
    }
  }}));
  register(context,vscode.languages.registerDocumentSymbolProvider(SELECTOR,{provideDocumentSymbols(doc){
    return core.symbols(doc.getText()).map(s=>new vscode.DocumentSymbol(s.name,'Explicit '+s.kind,symbolKind(s.kind),pos(doc,s.start,s.end),pos(doc,s.start,s.end)));
  }}));
  register(context,vscode.languages.registerDefinitionProvider(SELECTOR,{async provideDefinition(doc,p){
    const tok=editorLex.tokenAt(splitTokens(doc),doc.offsetAt(p));if(tok?.functionName){const defs=core.symbols(doc.getText()).filter(x=>x.kind==='function'&&x.name===tok.functionName);if(defs.length===1)return new vscode.Location(doc.uri,pos(doc,defs[0].start,defs[0].end));}
    const offset=doc.offsetAt(p),im=core.imports(doc.getText()),direct=im.find(x=>offset>=x.start&&offset<=x.end);
    if(direct){const f=safeLocal(doc,direct.path);if(f)return new vscode.Location(vscode.Uri.file(f),new vscode.Position(0,0));return;}
    const raw=doc.lineAt(p.line).text;
    const alias=[...raw.matchAll(/([A-Za-z]{2}|_[A-Za-z0-9]+_|[a-z])\.([a-z]{2})/g)].find(x=>p.character>=x.index&&p.character<x.index+x[0].length);
    if(alias){const imp=im.find(x=>x.alias===alias[1]);const f=imp&&safeLocal(doc,imp.path);if(f){
      const d=await vscode.workspace.openTextDocument(vscode.Uri.file(f));const ds=core.symbols(d.getText()).filter(x=>x.kind==='function'&&x.name===alias[2]);
      if(ds.length===1)return new vscode.Location(d.uri,pos(d,ds[0].start,ds[0].end));
    }return;}
    const k=word(doc,p),defs=core.symbols(doc.getText()).filter(s=>s.name===k);
    // A duplicate declaration may be a shadowed local. Return no guessed definition.
    if(defs.length===1)return new vscode.Location(doc.uri,pos(doc,defs[0].start,defs[0].end));
  }}));
  register(context,vscode.languages.registerDocumentLinkProvider(SELECTOR,{provideDocumentLinks(doc){
    return core.imports(doc.getText()).flatMap(x=>{const f=safeLocal(doc,x.path);return f?[new vscode.DocumentLink(pos(doc,x.start,x.end),vscode.Uri.file(f))]:[];});
  }}));
  if(vscode.languages.registerCodeLensProvider&&vscode.CodeLens)register(context,vscode.languages.registerCodeLensProvider(SELECTOR,{provideCodeLenses(doc){
    if(!vscode.workspace.isTrusted||!isSlug(doc))return [];
    const r=new vscode.Range(0,0,0,0),names=[['Run SLUG','slug.runFile'],['Build','slug.buildFile'],['Check','slug.checkFile'],['Debug native','slug.debugNative']];
    if(core.fileExists(doc.uri.fsPath+'.expected.txt'))names.push(['Test output','slug.testFile']);
    return names.map(([title,command])=>new vscode.CodeLens(r,{title,command}));
  }}));
  if(vscode.languages.registerSignatureHelpProvider&&vscode.SignatureHelp)register(context,vscode.languages.registerSignatureHelpProvider(SELECTOR,{
    provideSignatureHelp(doc,position){
      const ctx=core.callContext(doc.getText(),doc.offsetAt(position));if(!ctx)return undefined;
      const known={co:['value'],ci:['prompt (optional)'],ln:['value'],ty:['value'],by:['value'],mu:['map','key','value'],mg:['map','key'],in:['key','container']};
      const defs=core.symbols(doc.getText()).filter(x=>x.kind==='function'&&x.name===ctx.name);
      if(defs.length>1)return undefined;
      const fLocal=defs.length===1?core.functionDetails(doc.getText(),defs[0]):null;
      let params=fLocal?.parameters?.map(x=>x.name+(x.type?' @'+x.type:''))||known[ctx.name],note=fLocal?(fLocal.doc||'Explicit function declaration in this file.'):keywords[ctx.name]?.[2];
      if(!params&&ctx.name.includes('.')){
        const [alias,name]=ctx.name.split('.');const im=core.imports(doc.getText()).find(x=>x.alias===alias),f=im&&modules[im.path]?.[name];
        if(f){const raw=f[1].match(/\[(.*)\]$/)?.[1];if(raw!==undefined){params=raw?raw.split(',').map(x=>x.trim()):[];note=f[2]+' (documented example).';}}
      }
      if(!params)return undefined;
      const sig=new vscode.SignatureInformation(ctx.name+'['+params.join(', ')+']',note||'Documented call form.');
      sig.parameters=params.map(x=>new vscode.ParameterInformation(x));
      const help=new vscode.SignatureHelp();help.signatures=[sig];help.activeSignature=0;help.activeParameter=Math.min(ctx.parameter,Math.max(0,params.length-1));return help;
    }
  },'[',','));
  register(context,vscode.languages.registerDocumentFormattingEditProvider(SELECTOR,{provideDocumentFormattingEdits(doc,options){
    const s=doc.getText(),f=core.safeIndent(s,options.tabSize,options.insertSpaces);return f===s?[]:[vscode.TextEdit.replace(pos(doc,0,s.length),f)];
  }}));
}
async function activate(context){
  const legacyMode=cfg().get('toolchain','v2')==='v1';
  await vscode.commands.executeCommand('setContext','slug.legacyMode',legacyMode);
  // Declare the task type used by explicit Run commands. No tasks auto-discover
  // or resolve from arbitrary user configuration; every run performs a fresh build.
  register(context,vscode.tasks.registerTaskProvider('slug',{provideTasks:()=>[],resolveTask:()=>undefined}));
  if(legacyMode){
    if(!vscode.workspace.isTrusted)return;
    legacy=require('./legacy');return legacy.activate(context);
  }
  state={lastValid:new Map(),runCache:new RunCache(),runningTasks:new Map(),debugPending:new Map(),debugActive:new Map(),standaloneTerminals:new Map(),globalState:context.globalState,log:register(context,vscode.window.createOutputChannel('SLUG V2')),diagnostics:register(context,vscode.languages.createDiagnosticCollection('slug-v2')),status:register(context,vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left,50)),controllers:new Map(),timers:new Map(),byOwner:new Map(),rendered:new Set()};
  state.status.command='slug.showToolingInfo';state.status.show();
  status('$(circle-outline) SLUG','V2 native compiler toolchain. Save a file to check it.');
  registerEditor(context);registerTests(context);registerDebugProvider(context);registerRunLifecycle(context);
  command(context,'checkFile',async()=>{const d=await getSavedDoc();if(d)await runCheck(d,{foreground:true});});
  command(context,'buildFile',async()=>{const d=await getSavedDoc();if(d){const b=await build(d);if(b)await vscode.window.showInformationMessage('SLUG executable built: '+b);}});
  command(context,'runFile',async()=>{const d=await getSavedDoc();if(d){const b=await build(d,{temporary:true});if(b)await executeRun(d,b);}});
  command(context,'buildProject',async()=>{const d=await getProjectDoc();if(d){const b=await build(d);if(b)await vscode.window.showInformationMessage('SLUG project built: '+b);}});
  command(context,'runProject',async()=>{const d=await getProjectDoc();if(d){const b=await build(d,{temporary:true});if(b)await executeRun(d,b);}});
  command(context,'debugNative',async()=>{const d=await getSavedDoc();if(d){const b=await build(d,{temporary:true});if(b)await debugNative(d,b);}});
  command(context,'inspectLastBuild',async()=>{if(!state.lastBuilt)throw Error('Build a SLUG program first.');state.log.appendLine('Native executable: '+state.lastBuilt+'\n'+JSON.stringify(state.lastBuildInfo,null,2)+(core.fileExists(state.lastBuilt)?'':'\nTemporary run output has been cleaned; metadata retained from the last build.'));state.log.show(true);});
  command(context,'testFile',async()=>{const d=await getSavedDoc();if(d){await vscode.window.withProgress({location:vscode.ProgressLocation.Notification,title:'Testing SLUG output',cancellable:true},async(_,token)=>{const a=new AbortController(),sub=token.onCancellationRequested(()=>a.abort());try{const r=await checkOutput(d,a.signal);if(a.signal.aborted)return;state.log.appendLine('Test '+d.fileName+'\nExpected: '+JSON.stringify(r.expected)+'\nActual: '+JSON.stringify(r.run?.stdout)+'\n'+(r.run?.stderr||r.build.stderr));if(r.pass)vscode.window.showInformationMessage('SLUG output test passed.');else{state.log.show(true);vscode.window.showErrorMessage('SLUG output test failed.');}}finally{sub.dispose();}});}});
  command(context,'selectCompiler',async()=>{
    const uris=await vscode.window.showOpenDialog({canSelectMany:false,canSelectFiles:true,canSelectFolders:false,openLabel:'Select installed SLUG 2.0.1 compiler'});
    if(!uris?.length)return;const p=uris[0].fsPath;core.resolveCompiler(p);
    await cfg().update('compilerPath',p,vscode.ConfigurationTarget.Global);
    vscode.window.showInformationMessage('SLUG compiler selected: '+p);
  });
  command(context,'showToolingInfo',async()=>{
    const doc=active();
    try{const exe=compiler(isSlug(doc)?doc:undefined);state.log.appendLine('V2 direct compiler: '+exe+'\nSHA-256: '+core.hashFile(exe)+'\nHost: '+process.platform+' '+process.arch+'\nReference output: SLUG 2.0.1\nA hash is integrity information, not antivirus verification.');}
    catch(e){state.log.appendLine(e.message);}
    state.log.show(true);
  });
  command(context,'showProjectInfo',async()=>{const d=active();if(!isSlug(d))throw Error('Open a SLUG file first.');state.log.appendLine('Project root: '+rootFor(d)+'\nExplicit imports: '+JSON.stringify(core.imports(d.getText()).map(i=>({path:i.path,alias:i.alias})),null,2)+'\nBuild directory: '+path.join(path.dirname(d.uri.fsPath),'.slug-build'));state.log.show(true);});
  command(context,'restartLanguageServer',async()=>{invalidate();const d=active();if(isSlug(d)&&!d.isDirty)await runCheck(d,{foreground:true});else status('$(circle-outline) SLUG','V2 uses native checks, not a separate language server.');});
  command(context,'openLanguageReference',async()=>vscode.commands.executeCommand('markdown.showPreview',vscode.Uri.joinPath(context.extensionUri,'docs','HOVER_REFERENCE.md')));
  command(context,'openDiagnosticsGuide',async()=>vscode.commands.executeCommand('markdown.showPreview',vscode.Uri.joinPath(context.extensionUri,'docs','DIAGNOSTICS_GUIDE.md')));
  command(context,'openGuide',async()=>vscode.commands.executeCommand('markdown.showPreview',vscode.Uri.joinPath(context.extensionUri,'docs','SLUG_V2_DOCUMENTATION_MASTER.md')));
  command(context,'findDiagnostic',async()=>{
    const pick=await vscode.window.showQuickPick([...catalogMap.values()].map(x=>({label:x.code,description:x.message})),{placeHolder:'Search SLUG diagnostic codes and messages',matchOnDescription:true});
    if(pick){const x=catalogMap.get(pick.label);state.log.appendLine(x.code+': '+x.message+'\n'+(x.detail||'')+'\nPrevious code: '+(x.legacy||'none'));state.log.show(true);}
  });
  command(context,'newFile',async()=>{const d=await vscode.workspace.openTextDocument({language:'slug',content:"## SLUG V2\nco'Hello, SLUG!'\n"});await vscode.window.showTextDocument(d);});
  register(context,vscode.workspace.onDidSaveTextDocument(d=>{if(isSlug(d)){invalidate(d);scheduleCheck(d);}}));
  register(context,vscode.workspace.onDidChangeTextDocument(e=>{if(isSlug(e.document)&&e.contentChanges.length)invalidate(e.document);}));
  register(context,vscode.workspace.onDidCloseTextDocument(d=>{if(isSlug(d)){state.lastValid.delete(d.uri.toString());invalidate(d);}}));
  register(context,vscode.window.onDidChangeActiveTextEditor(e=>{if(e&&isSlug(e.document))scheduleCheck(e.document);}));
  register(context,vscode.workspace.onDidChangeConfiguration(e=>{
    if(e.affectsConfiguration('slug.toolchain')){vscode.window.showInformationMessage('Reload VS Code to switch SLUG toolchains.','Reload Window').then(a=>{if(a==='Reload Window')vscode.commands.executeCommand('workbench.action.reloadWindow');});return;}
    if(e.affectsConfiguration('slug.compilerPath')){state.lastValid.clear();invalidate();const d=active();if(isSlug(d))scheduleCheck(d);}
  }));
  register(context,vscode.workspace.onDidGrantWorkspaceTrust(()=>{const d=active();if(isSlug(d))scheduleCheck(d);}));
  if(isSlug(active()))scheduleCheck(active());
}
async function deactivate(){if(legacy)return legacy.deactivate();if(state){for(const p of state.debugPending.values())clearTimeout(p.timer);state.runCache.dispose();for(const t of state.timers.values())clearTimeout(t);for(const c of state.controllers.values())c.abort();state=null;}}
module.exports={activate,deactivate};
