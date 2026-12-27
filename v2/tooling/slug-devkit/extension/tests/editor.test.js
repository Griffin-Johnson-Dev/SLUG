'use strict';
// A small VS Code API contract mock; real compiler processes are used by build/check.
// Actual extension host/terminal rendering is a separate VS Code smoke test.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),os=require('os'),path=require('path'),Module=require('module');
const compiler=process.env.SLUG_TEST_COMPILER;
class EventEmitter{constructor(){this.listeners=[];this.event=f=>{this.listeners.push(f);return {dispose:()=>{this.listeners=this.listeners.filter(x=>x!==f);}};};}fire(v){for(const f of this.listeners)f(v);}dispose(){this.listeners=[];}}
const tmp=()=>fs.mkdtempSync(path.join(os.tmpdir(),'slug-editor-'));
class Uri{constructor(p){this.fsPath=p;this.scheme='file';}toString(){return 'file://'+this.fsPath;}static file(p){return new Uri(p);}static parse(p){return new Uri(p.slice(7));}static joinPath(u,...a){return new Uri(path.join(u.fsPath,...a));}}
class Position{constructor(line,character){this.line=line;this.character=character;}}
class Range{constructor(...a){if(a.length===2){this.start=a[0];this.end=a[1];}else{this.start=new Position(a[0],a[1]);this.end=new Position(a[2],a[3]);}}}
class Diagnostic{constructor(range,message,severity){Object.assign(this,{range,message,severity});}}
class MarkdownString{constructor(){this.text='';}appendMarkdown(s){this.text+=s;}appendText(s){this.text+=s;}appendCodeblock(s){this.text+=s;}}
class Doc{constructor(f,s){this.uri=Uri.file(f);this.fileName=f;this.languageId='slug';this.version=1;this.isDirty=false;this.text=s;fs.writeFileSync(f,s);}
 getText(range){return range?this.text.slice(this.offsetAt(range.start),this.offsetAt(range.end)):this.text;}
 get lineCount(){return this.text.split('\n').length;}
 lineAt(i){return {text:this.text.split('\n')[i]||''};}
 offsetAt(p){return this.text.split('\n').slice(0,p.line).reduce((n,s)=>n+s.length+1,0)+p.character;}
 positionAt(k){const a=this.text.slice(0,k).split('\n');return new Position(a.length-1,a.at(-1).length);}
 getWordRangeAtPosition(p,rx){let line=this.lineAt(p.line).text;for(const m of line.matchAll(new RegExp(rx.source,'g')))if(p.character>=m.index&&p.character<m.index+m[0].length)return new Range(p.line,m.index,p.line,m.index+m[0].length);}
 async save(){fs.writeFileSync(this.fileName,this.text);this.isDirty=false;return true;}
}
function mock(root,doc,policy=true){
 const commands=new Map(),providers={},closed=[],output=[],messages=[],tasks=[],debugs=[],terminals=[],contexts=[],diag=new Map();
 const noop={dispose(){}},status={show(){},dispose(){}};
 const testItems=new Map(),testResults=[],testController={items:{replace:items=>{testItems.clear();for(const i of items)testItems.set(i.id,i);},[Symbol.iterator]:()=>testItems[Symbol.iterator]()},createTestItem:(id,label,uri)=>({id,label,uri}),createRunProfile:(label,kind,handler)=>{providers.testRun=handler;return noop;},createTestRun:()=>({appendOutput(){},started(){},passed:i=>testResults.push([i.id,true]),failed:(i,e)=>testResults.push([i.id,false,e]),skipped:i=>testResults.push([i.id,null]),end(){}}),dispose(){}};
 const sets={toolchain:'v2',compilerPath:compiler||'',checkOnSave:false,compilerTimeoutSeconds:10,programArgs:['two words','x;y'],entryFile:'main.slg'};
 const dcache=new Map([[doc.fileName,doc]]);let trust=policy,hasFolder=true,cppInstalled=true;
 const folder={uri:Uri.file(root)};
 const provider=n=>(_,o)=>{providers[n]=o;return noop;};
 const v={
   Uri,Position,Range,Diagnostic,MarkdownString,EventEmitter,
   SemanticTokensLegend:class{constructor(types,modifiers){this.types=types;this.modifiers=modifiers;}},
   SemanticTokensBuilder:class{constructor(){this.tokens=[];}push(range,type,mods){this.tokens.push({range,type,mods});}build(){return this.tokens;}},DiagnosticSeverity:{Error:0},
   SymbolKind:{Function:1,Class:2,Variable:3},CompletionItemKind:{Keyword:1,Function:2,Class:3,Variable:4},
   CompletionItem:class{constructor(label,kind){this.label=label;this.kind=kind;}},
   Hover:class{constructor(x){this.contents=x;}},DocumentSymbol:class{constructor(name,detail,kind,range,selectionRange){Object.assign(this,{name,detail,kind,range,selectionRange});}},
   Location:class{constructor(uri,range){Object.assign(this,{uri,range});}},DocumentLink:class{constructor(range,target){Object.assign(this,{range,target});}},TextEdit:{replace:(range,newText)=>({range,newText})},
   StatusBarAlignment:{Left:0},ConfigurationTarget:{Global:1},TaskScope:{Workspace:1},TaskRevealKind:{Always:1},TaskPanelKind:{Dedicated:1,Shared:2},ProgressLocation:{Notification:1},
   Task:class{constructor(definition,scope,name,source,execution){Object.assign(this,{definition,scope,name,source,execution});}},
   ProcessExecution:class{constructor(program,args,options){Object.assign(this,{program,args,options});}},
   TestRunProfileKind:{Run:1},TestMessage:class{constructor(message){this.message=message;}static diff(message,expected,actual){return {message,expected,actual};}},tests:{createTestController:()=>testController},
   workspace:{findFiles:async()=>fs.readdirSync(root).filter(f=>f.endsWith('.slg.expected.txt')).map(f=>Uri.file(path.join(root,f))),get isTrusted(){return trust;},getConfiguration:()=>({get:(k,d)=>sets[k]??d,update:async(k,v)=>sets[k]=v}),getWorkspaceFolder:u=>hasFolder?folder:undefined,textDocuments:[doc],openTextDocument:async u=>{if(dcache.has(u.fsPath))return dcache.get(u.fsPath);const d=new Doc(u.fsPath,fs.readFileSync(u.fsPath,'utf8'));dcache.set(u.fsPath,d);return d;},onDidSaveTextDocument:f=>(providers.save=f,noop),onDidChangeTextDocument:f=>(providers.change=f,noop),onDidCloseTextDocument:f=>noop,onDidChangeConfiguration:f=>noop,onDidGrantWorkspaceTrust:f=>noop},
   window:{createTerminal:o=>({show(){terminals.push(o);},dispose(){o.pty.close();}}),activeTextEditor:{document:doc},createOutputChannel:()=>({appendLine:s=>output.push(s),show(){},dispose(){}}),createStatusBarItem:()=>status,showErrorMessage:async s=>messages.push(s),showInformationMessage:async(s,...a)=>{messages.push(s);return a[0]},showWarningMessage:async(s,...a)=>{messages.push(s);return a[0]},showQuickPick:async a=>a[0],showOpenDialog:async()=>undefined,showTextDocument:async()=>{},withProgress:async(o,f)=>f({}, {isCancellationRequested:false,onCancellationRequested:()=>noop}),onDidChangeActiveTextEditor:f=>noop},
   languages:{createDiagnosticCollection:()=>({set:(u,x)=>diag.set(u.toString(),x),delete:u=>diag.delete(u.toString()),clear:()=>diag.clear(),dispose(){}}),registerDocumentSemanticTokensProvider:provider('semantic'),registerCompletionItemProvider:provider('completion'),registerHoverProvider:provider('hover'),registerDocumentSymbolProvider:provider('symbols'),registerDefinitionProvider:provider('definition'),registerDocumentLinkProvider:provider('links'),registerDocumentFormattingEditProvider:provider('format')},
   commands:{registerCommand:(n,f)=>(commands.set(n,f),noop),executeCommand:async(...a)=>{contexts.push(a);}},
   tasks:{onDidEndTask:f=>{providers.taskEnd=f;return noop;},registerTaskProvider:(name,p)=>{assert.equal(name,'slug');providers.tasks=p;return noop;},executeTask:async t=>tasks.push(t)},extensions:{getExtension:()=>cppInstalled?{id:'ms-vscode.cpptools'}:undefined},debug:{onDidStartDebugSession:f=>{providers.debugStart=f;return noop;},onDidTerminateDebugSession:f=>{providers.debugEnd=f;return noop;},registerDebugConfigurationProvider:(name,p)=>{assert.equal(name,'slug');providers.debug=p;return noop;},startDebugging:async(f,c)=>{debugs.push(c);providers.debugStart({id:'direct-'+debugs.length,configuration:c});return true;}}
 };
 return {v,providers,commands,output,messages,tasks,debugs,terminals,contexts,diag,sets,testResults,testItems,looseFile:()=>{hasFolder=false;},noCpp:()=>{cppInstalled=false;},untrust:()=>{trust=false;}};
}
test('activation and editor commands, module navigation, real build/check/run integration', {skip:!compiler},async()=>{
 const root=tmp(),f=path.join(root,'main.slg'),lib=path.join(root,'lib.slg'),global=new Map();
 fs.writeFileSync(lib,'~ab a{rv a;}');const doc=new Doc(f,">'lib.slg':LI\nco[LI.ab[42]];");const m=mock(root,doc);
 const old=Module._load;Module._load=function(id,...rest){if(id==='vscode')return m.v;return old.call(this,id,...rest);};
 let ext;
 try{
  ext=require('../extension');await ext.activate({subscriptions:[],globalState:{get:(k,d)=>global.get(k)??d,update:async(k,v)=>global.set(k,v)},extensionUri:Uri.file(path.join(__dirname,'..'))});
  assert.deepEqual(m.contexts[0],['setContext','slug.legacyMode',false]);assert.deepEqual(m.providers.tasks.provideTasks(),[]);assert.equal(m.providers.tasks.resolveTask({definition:{type:'slug',action:'run'}}),undefined);
  assert.ok(m.commands.has('slug.checkFile'));assert.ok(m.commands.has('slug.runProject'));
  const links=m.providers.links.provideDocumentLinks(doc);assert.equal(links[0].target.fsPath,lib);
  const def=await m.providers.definition.provideDefinition(doc,new Position(1,7));assert.equal(def.uri.fsPath,lib);
  assert.ok(m.providers.completion.provideCompletionItems(doc,new Position(1,0)).some(x=>x.label==='co'));
  await m.commands.get('slug.checkFile')();assert.equal(m.diag.size,0);
  fs.writeFileSync(f+'.expected.txt','42\n');await m.providers.testRun({}, {isCancellationRequested:false,onCancellationRequested:()=>({dispose(){}})});assert.equal(m.testResults.length,1);assert.equal(m.testResults[0][1],true);
  await m.commands.get('slug.testFile')();assert.ok(m.messages.some(x=>x.includes('output test passed')));
  await m.commands.get('slug.runFile')();assert.equal(m.tasks.length,1);assert.equal(m.tasks[0].definition.type,'slug');assert.equal(m.tasks[0].definition.source,'main.slg');assert.ok(fs.existsSync(m.tasks[0].execution.program));assert.deepEqual(m.tasks[0].execution.args,['two words','x;y']);const runPath=m.tasks[0].execution.program;assert.ok(!runPath.startsWith(root));assert.equal(m.tasks[0].presentationOptions.panel,m.v.TaskPanelKind.Shared);
  await m.commands.get('slug.runFile')();assert.equal(m.tasks.length,1);assert.ok(m.messages.some(x=>x.includes('already building, running or debugging')));
  m.providers.taskEnd({execution:{task:m.tasks[0]}});assert.ok(!fs.existsSync(runPath));
  assert.equal(m.providers.debug.provideDebugConfigurations()[0].type,'slug');
  const before=m.tasks.length;assert.equal(await m.providers.debug.resolveDebugConfiguration(undefined,{noDebug:true}),undefined);assert.equal(m.tasks.length,before+1);assert.equal(m.tasks.at(-1).execution.program,runPath);m.providers.taskEnd({execution:{task:m.tasks.at(-1)}});
  const native=await m.providers.debug.resolveDebugConfiguration(undefined,{});assert.equal(native.type,process.platform==='win32'?'cppvsdbg':'cppdbg');assert.equal(native.stopAtEntry,false);assert.equal(global.get('nativeDebugLimitationsAcknowledged'),true);assert.equal(native.program,runPath);m.providers.debugStart({id:'menu-1',configuration:native});m.providers.debugEnd({id:'menu-1'});assert.ok(fs.existsSync(runPath));
  m.providers.debugStart({id:'menu-restart',configuration:native});await m.commands.get('slug.runFile')();assert.ok(m.messages.some(x=>x.includes('already building, running or debugging')));m.providers.debugEnd({id:'menu-restart'});
  const warningCount=m.messages.filter(x=>x.includes('no debugger symbols')).length;assert.equal(warningCount,1);m.sets.nativeDebugStopAtEntry=true;
  m.looseFile();await m.commands.get('slug.runFile')();assert.equal(m.terminals.length,1);assert.ok(m.terminals[0].pty);
  let output='';const pty=m.terminals[0].pty;pty.onDidWrite(s=>output+=s);pty.open();
  for(let i=0;i<200&&!output.includes('exited with code');i++)await new Promise(r=>setTimeout(r,10));
  assert.match(output,/42\r\n/);assert.match(output,/exited with code 0/);assert.ok(!fs.existsSync(runPath));pty.close();
  await m.commands.get('slug.inspectLastBuild')();assert.ok(m.output.some(x=>x.includes('ELF64')));
  await m.commands.get('slug.debugNative')();assert.equal(m.debugs.length,1);assert.equal(m.debugs[0].type,process.platform==='win32'?'cppvsdbg':'cppdbg');assert.equal(m.debugs[0].stopAtEntry,true);assert.equal(m.debugs[0].program,runPath);m.providers.debugEnd({id:'direct-1'});assert.ok(fs.existsSync(runPath));assert.equal(m.messages.filter(x=>x.includes('no debugger symbols')).length,warningCount);
  m.noCpp();const terminalCount=m.terminals.length;await m.commands.get('slug.debugNative')();assert.equal(m.terminals.length,terminalCount+1);assert.ok(m.messages.some(x=>x.includes('optional Microsoft C/C++')));m.terminals.at(-1).pty.close();assert.ok(!fs.existsSync(runPath));
  await m.commands.get('slug.buildFile')();assert.ok(fs.readdirSync(path.join(root,'.slug-build')).length===1);
  // Source-level location is native compiler evidence (not inferred by the client).
  doc.text="co['unclosed";doc.version++;await doc.save();await m.commands.get('slug.checkFile')();
  const d=m.diag.get(doc.uri.toString())[0];assert.equal(d.code,'L001');assert.equal(d.range.start.line,0);assert.equal(d.range.start.character,3);assert.match(d.message,/Line 1, character 4/);assert.ok(m.output.some(x=>x.includes('L001 ·')&&x.includes('Line 1, character 4')&&x.includes('Raw compiler output')));
  doc.text="co[z];";doc.version++;await doc.save();await m.commands.get('slug.checkFile')();const e=m.diag.get(doc.uri.toString())[0];assert.equal(e.code,'S002');assert.match(e.message,/Line 1, character 4/);assert.equal(e.range.start.character,3);
  doc.text="## Rain water\n## Two pointers.\n\n~tr h{rv ln[h];}\nco[tr[[1,2]]];\ntr{er'failure'}ca e{co[e]}";doc.version++;await doc.save();
  const call=m.providers.hover.provideHover(doc,new Position(4,4));assert.match(call.contents.text,/Function tr\[h\]/);assert.match(call.contents.text,/Rain water/);assert.doesNotMatch(call.contents.text,/Try block/);
  const tried=m.providers.hover.provideHover(doc,new Position(5,1));assert.match(tried.contents.text,/Try block/);
  const param=m.providers.hover.provideHover(doc,new Position(3,12));assert.match(param.contents.text,/Parameter h/);
  const cmpDoc=new Doc(path.join(root,'cmp.slg'),'if ?1<=2{co42}');const comparison=m.providers.hover.provideHover(cmpDoc,new Position(0,6));assert.match(comparison.contents.text,/Less-than-or-equal/);
  const splitDoc=new Doc(path.join(root,'split.slg'),"## Example.\n~t\nr h{rv h;}\nc\n\n o[t\n r[42]];\ni\nf ?1<\n=2{c o42}");
  const semantic=m.providers.semantic.provideDocumentSemanticTokens(splitDoc,{});assert.ok(semantic.some(x=>x.range.start.line===3&&x.type==='function'));assert.ok(semantic.some(x=>x.range.start.line===5&&x.type==='function'));assert.ok(semantic.some(x=>x.range.start.line===8&&x.type==='operator'));
  assert.match(m.providers.hover.provideHover(splitDoc,new Position(3,0)).contents.text,/Console output/);
  assert.match(m.providers.hover.provideHover(splitDoc,new Position(5,1)).contents.text,/Console output/);
  assert.match(m.providers.hover.provideHover(splitDoc,new Position(5,3)).contents.text,/Function tr\[h\]/);
  assert.match(m.providers.hover.provideHover(splitDoc,new Position(6,1)).contents.text,/Function tr\[h\]/);
  assert.match(m.providers.hover.provideHover(splitDoc,new Position(9,0)).contents.text,/Less-than-or-equal/);
  doc.text="## Declaration regression\n~tr h{l:=0;r:=1;\nx:\n\n=h[l\n];\ny:h[r];rv y;}co[tr[[0,1]]];";doc.version++;await doc.save();await m.commands.get('slug.checkFile')();
  const inferred=m.diag.get(doc.uri.toString())[0];assert.equal(inferred.code,'P322');assert.equal(inferred.range.start.line,6);assert.equal(inferred.range.start.character,2);assert.match(inferred.message,/Line 7, character 3/);assert.doesNotMatch(inferred.message,/editor inferred/);
  doc.text='a:1;b:2;';doc.version++;await doc.save();await m.commands.get('slug.checkFile')();
  const ambiguous=m.diag.get(doc.uri.toString())[0];assert.equal(ambiguous.code,'P322');assert.match(ambiguous.message,/Line 1, character 3/);assert.equal(ambiguous.range.start.character,2);assert.doesNotMatch(ambiguous.message,/Likely line/);
  // This file has never compiled successfully: a unique missing question mark still gets a grammar-based hint.
  const fresh=new Doc(path.join(root,'fresh.slg'),'## first compile\nif 1==1{co42}');m.v.window.activeTextEditor.document=fresh;await m.commands.get('slug.checkFile')();
  const first=m.diag.get(fresh.uri.toString())[0];assert.equal(first.code,'P109');assert.equal(first.range.start.line,1);assert.equal(first.range.start.character,3);assert.match(first.message,/Expected \? after if/);assert.match(first.message,/Line 2, character 4/);assert.doesNotMatch(first.message,/editor inferred/);
  // Other parser failures use a bounded comparison to the last successful check.
  fresh.text='a:=1;co[a];';fresh.version++;await fresh.save();await m.commands.get('slug.checkFile')();
  fresh.text='a:=1;co[a,1];';fresh.version++;await fresh.save();await m.commands.get('slug.checkFile')();
  const edited=m.diag.get(fresh.uri.toString())[0];assert.equal(edited.code,'P164');assert.match(edited.message,/Line 1, character 10/);assert.doesNotMatch(edited.message,/nearby edit since the last successful compilation/);assert.equal(edited.range.start.character,9);
  const brace=new Doc(path.join(root,'brace.slg'),'~ab a{if ?a>0{co1; ee{co2;}rv a;}co[ab[1]];');m.v.window.activeTextEditor.document=brace;
  await m.commands.get('slug.checkFile')();const bd=m.diag.get(brace.uri.toString())[0];assert.equal(bd.code,'L006');assert.match(bd.message,/Likely insertion/);assert.match(bd.message,/Compiler unmatched opener/);assert.equal(bd.range.start.character,brace.text.indexOf(";"));
  const validSquare='~tr h {\n l:=0;\n n:=ln[h];\n wl ?l<n{l=l1+;}\n rv n;\n}\nco[tr[[1,2]]];';
  const square=new Doc(path.join(root,'square.slg'),validSquare.replace('ln[h]','ln[h'));m.v.window.activeTextEditor.document=square;
  await m.commands.get('slug.checkFile')();
  const sq=m.diag.get(square.uri.toString())[0];assert.equal(sq.code,'L004');assert.equal(sq.range.start.line,2);assert.equal(sq.range.start.character,7);assert.match(sq.message,/Likely insertion: line 3, character 9/);assert.match(sq.message,/Compiler detection: line 6, character 1/);
  square.text=validSquare;square.version++;await square.save();await m.commands.get('slug.checkFile')();
  square.text=validSquare.replace('ln[h]','ln[h');square.version++;await square.save();await m.commands.get('slug.checkFile')();
  const sqEdit=m.diag.get(square.uri.toString())[0];assert.equal(sqEdit.code,'L004');assert.equal(sqEdit.range.start.line,2);assert.equal(sqEdit.range.start.character,7);assert.match(sqEdit.message,/closing bracket deleted since the last successful check/);assert.match(sqEdit.message,/Compiler detection: line 6, character 1/);
  m.v.window.activeTextEditor.document=doc;
  m.untrust();const n=m.tasks.length;await m.commands.get('slug.runFile')();assert.equal(m.tasks.length,n);assert.ok(m.messages.some(x=>x.includes('Trust the workspace')));
 }finally{if(ext)await ext.deactivate();Module._load=old;fs.rmSync(root,{recursive:true,force:true});}
});
