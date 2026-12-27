'use strict';
const core=require('./core');
const {projection}=require('./editor-lex');
// These codes belong to the compiler's ordinary and typed/multi-target
// declaration parsers. The compiler did not report a physical position.
// Offer an explicitly labeled editor hint only for a unique candidate at a
// clear statement boundary outside list/map syntax. Never infer through imports
// or override an actual compiler-provided location.
const COLON_CODES=new Map([
 ['P322',1],['P326',1],['P195',1],['P197',1],['P287',2],['P196',2]
]);
function inferDeclarationLocation(source,diagnostic){
 const width=COLON_CODES.get(diagnostic.code);
 if(!width||diagnostic.physical||core.imports(source).length)return null;
 const p=projection(source),s=p.text,stack=[],top=[];
 for(let i=0;i<s.length;i++){
  top[i]=stack.at(-1)||'';
  if(s[i]==='['||s[i]==='{')stack.push(s[i]);
  else if(s[i]===']'||s[i]==='}')stack.pop();
 }
 // At a statement start, accept single-letter or extended identifiers with
 // optional type annotations. For the typed/multi-target parser, multiple
 // adjacent names are legal. A colon in a map or slice isn't a declaration.
 const name='(?:_[A-Za-z0-9]+_|[a-z])(?:@(?:i(?:8|16|32|64)?|u(?:8|16|32|64)?|f(?:64)?|s|b))?';
 const targets=['P195','P196','P197'].includes(diagnostic.code)?'(?:'+name+')+':name;
 const rx=new RegExp('(?:^|[;{}])('+targets+')('+':'.repeat(width)+')(?![:=])','g');
 const hits=[];
 for(const m of s.matchAll(rx)){
  const pos=m.index+m[0].length-1;
  if(top[pos]==='['||p.positions[pos]===undefined)continue;
  hits.push({start:p.positions[pos],end:p.positions[pos]+1,operator:':'.repeat(width)+'=',reason:'unique malformed declaration'});
 }
 return hits.length===1?hits[0]:null;
}

// Recognizable missing grammar tokens, grounded in parser diagnostics. This
// deliberately handles only grammar shapes with a locally identifiable token.
const EXPECTED_KEYWORD=new Map([
 ['P108',{keyword:'ei',expected:'?'}],
 ['P109',{keyword:'if',expected:'?'}],
 ['P324',{keyword:'wl',expected:'?'}],
 ['P112',{keyword:'ee',expected:'{'}],
 ['P110',{keyword:'if',expected:'{',condition:true}],
 ['P111',{keyword:'ei',expected:'{',condition:true}],
 ['P327',{keyword:'wl',expected:'{',condition:true}]
]);
function inferMissingTokenLocation(source,diagnostic){
 const rule=EXPECTED_KEYWORD.get(diagnostic.code);
 if(!rule||diagnostic.physical||core.imports(source).length)return null;
 const p=projection(source),s=p.text,stack=[],top=[];
 for(let i=0;i<s.length;i++){
  top[i]=stack.at(-1)||'';if(s[i]==='['||s[i]==='{')stack.push(s[i]);else if(s[i]===']'||s[i]==='}')stack.pop();
 }
 const names=new Set(core.symbols(source).filter(x=>x.kind==='function').map(x=>x.name));
 const rx=new RegExp('(?:^|[;{}\\x00])('+rule.keyword+')','g'),hits=[];
 for(const m of s.matchAll(rx)){
  const at=m.index+m[0].length-rule.keyword.length,next=s[at+rule.keyword.length];
  if(top[at]==='['||next==='['&&names.has(rule.keyword))continue;
  if(rule.condition){
   if(next!=='?')continue;
   let depth=0,found=false,boundary=false;
   for(let j=at+rule.keyword.length+1;j<s.length;j++){
    const c=s[j];if(c==='[')depth++;else if(c===']'){if(depth)depth--;else break;}
    else if(depth===0&&c==='{'){found=true;break;}
    else if(depth===0&&(c===';'||c==='}')){boundary=true;break;}
   }
   if(found||!boundary&&depth!==0)continue;
  }else if(next===rule.expected)continue;
  // An opaque marker after the keyword may hide a meaningful comment boundary;
  // leave it unlocated rather than assuming a missing token.
  if(next==='\x00')continue;
  const endIndex=at+rule.keyword.length-1,followingIndex=endIndex+1;
  const start=p.positions[!rule.condition&&next&&next!=='\x00'&&next!=='\x01'?followingIndex:endIndex];if(start===undefined)continue;
  const suggestion=rule.condition?'Add a matching {...} body after the condition.':'Add '+rule.expected+' after '+rule.keyword+'.';
  hits.push({start,end:start+1,suggestion,reason:'unique missing grammar token',kind:'grammar'});
 }
 return hits.length===1?hits[0]:null;
}
// General-purpose provenance for an unlocated parser error: compare against
// the last source version this very compiler successfully compiled. We show
// the nearby edit region, not an invented compiler error coordinate.
function inferRecentEditLocation(previous,source,diagnostic){
 if(typeof previous!=='string'||previous===source||diagnostic.physical||!/^P\d{3}$/.test(diagnostic.code||'')||core.imports(previous).length||core.imports(source).length)return null;
 let prefix=0;while(prefix<Math.min(previous.length,source.length)&&previous[prefix]===source[prefix])prefix++;
 let suffix=0;while(suffix<Math.min(previous.length-prefix,source.length-prefix)&&previous[previous.length-1-suffix]===source[source.length-1-suffix])suffix++;
 const oldEdit=previous.slice(prefix,previous.length-suffix),newEdit=source.slice(prefix,source.length-suffix);
 // Large replacements and multiple far-apart edits are ambiguous. For a
 // small deletion use a nearby visible code character, not an arbitrary line.
 if(Math.max(oldEdit.length,newEdit.length)>8||!/\S/.test(oldEdit+newEdit)||/[\r\n]/.test(oldEdit+newEdit))return null;
 const mask=core.maskOpaque(source),visible=i=>i>=0&&i<mask.length&&!/\s/.test(mask[i]);
 let start=prefix,end=source.length-suffix;
 if(start===end){
  let next=start;while(next<source.length&&next-start<=12&&/\s/.test(source[next]))next++;
  if(visible(next)){start=next;end=next+1;}
  else{let prev=start-1;while(prev>=0&&start-prev<=12&&/\s/.test(source[prev]))prev--;if(!visible(prev))return null;start=prev;end=prev+1;}
 }else if(!Array.from(mask.slice(start,end)).some(c=>!/\s/.test(c)))return null;
 return {start,end,reason:'nearby edit since the last successful compilation',kind:'recent-edit'};
}
function inferDiagnosticLocation(source,diagnostic,previous){
 const declaration=inferDeclarationLocation(source,diagnostic);
 if(declaration)return {...declaration,kind:'grammar',suggestion:'Use '+declaration.operator+' to initialize the binding.'};
 return inferMissingTokenLocation(source,diagnostic)||inferRecentEditLocation(previous,source,diagnostic);
}
// Delimiter provenance is lexical, not a second parser. A compiler L004
// location is the incompatible closer, not necessarily the missing token.
function delimiterScan(source){
 const view=projection(source),s=view.text,stack=[],terminators=[];
 for(let i=0;i<s.length;i++){
  const c=s[i];
  if(c==='{'||c==='[')stack.push({token:c,index:i,offset:view.positions[i]});
  else if(c==='}'||c===']'){
   const expected=c==='}'?'{':'[';
   if(stack.at(-1)?.token!==expected)return {view,stack,terminators,mismatch:{offset:view.positions[i],token:c,opener:stack.at(-1)}};
   stack.pop();
  }else if(c===';'&&stack.length)terminators.push({offset:view.positions[i],opener:stack.at(-1)});
 }
 return {view,stack,terminators,mismatch:null};
}
function balanced(source){const scan=delimiterScan(source);return !scan.mismatch&&scan.stack.length===0;}
function diagnosticOffset(source,d){
 const lines=source.split(/\r\n|\n|\r/);
 if(!Number.isInteger(d.line)||d.line<1||d.line>lines.length||d.column<1||d.column>Array.from(lines[d.line-1]).length+1)return null;
 let offset=0;const newline=/\r\n|\n|\r/g;
 for(let i=1;i<d.line;i++){const m=newline.exec(source);if(!m)return null;offset=m.index+m[0].length;}
 return offset+core.utf16Column(lines[d.line-1],d.column);
}
function inferMissingCloser(source,diagnostic,previous){
 if(!diagnostic.physical||!['L004','L005','L006'].includes(diagnostic.code))return null;
 const scan=delimiterScan(source),view=scan.view,s=view.text;
 // In a mismatch, retain the actual incompatible closer reported by the
 // compiler and identify the opener still on the lexical stack.
 let opener,closer;
 if(diagnostic.code==='L004'){
  if(!scan.mismatch?.opener||scan.mismatch.offset!==diagnosticOffset(source,diagnostic))return null;
  opener=scan.mismatch.opener;
  closer=opener.token==='['?']':'}';
 }else{
  closer=diagnostic.code==='L005'?']':'}';
  if(scan.mismatch||scan.stack.length!==1||scan.stack[0].token!==(closer===']'?'[':'{'))return null;
  opener=scan.stack[0];
 }
 const mask=core.maskOpaque(source);
 const visible=at=>at>=0&&at<mask.length&&!/\s/.test(mask[at]);
 const restored=at=>balanced(source.slice(0,at)+closer+source.slice(at));
 function hint(at,reason,kind){
  let before=at-1;while(before>=0&&/\s/.test(mask[before]))before--;
  let start=visible(before)?before:at,end=visible(before)?before+1:at+1;
  if(start<0||start>=source.length)return null;
  return {start,end,insertion:at,kind,reason,suggestion:'A closing '+closer+' is likely missing here.'};
 }
 if(typeof previous==='string'&&previous!==source){
  let lo=0;while(lo<source.length&&lo<previous.length&&source[lo]===previous[lo])lo++;
  let hi=0;while(hi<source.length-lo&&hi<previous.length-lo&&source[source.length-1-hi]===previous[previous.length-1-hi])hi++;
  const oldEdit=previous.slice(lo,previous.length-hi),newEdit=source.slice(lo,source.length-hi);
  // One exact deleted code delimiter that restores the known-good source.
  if(oldEdit===closer&&newEdit===''&&core.maskOpaque(previous)[lo]===closer&&previous[lo-1]!==closer&&previous[lo+1]!==closer&&restored(lo)){
   const h=hint(lo,'a closing '+(closer===']'?'bracket':'brace')+' deleted since the last successful check','deleted-closer');
   if(h)return h;
  }
 }
 if(closer===']'){
  // A semicolon at the unmatched square-bracket level can be a statement
  // boundary. Use the first such boundary only if the proposed insertion
  // resolves the entire explicit delimiter structure. It remains a hint,
  // not a claim that delimiters are required or semicolons always terminate.
  const first=scan.terminators.find(x=>x.opener===opener);
  if(first&&restored(first.offset)){
   const h=hint(first.offset,'the first statement delimiter after the unmatched [','missing-closer');
   if(h){h.suggestion='A closing ] may be missing before this semicolon. Check the preceding expression.';return h;}
  }
  // With an ambiguous position, show the relevant opener, not a guessed
  // repair. Keep the incompatible closer as the compiler detection point.
  if(diagnostic.code==='L004')return {start:opener.offset,end:opener.offset+1,insertion:null,kind:'unmatched-opener',reason:'the unmatched opening bracket',suggestion:'Check this opening [ for its matching ]. The insertion point is not certain.'};
  return null;
 }
 // Orphaned else/else-if is a plausible missing-brace boundary.
 if(diagnostic.code!=='L006')return null;
 const hits=[];
 for(let i=1;i<s.length;i++){
  const kind=s.startsWith('ee{',i)?'ee':s.startsWith('ei?',i)?'ei':null;
  if(!kind)continue;
  let j=i-1;while(j>=0&&s[j]==='\x00')j--;
  if(j<0||s[j]!==';')continue;
  const at=view.positions[j]+1;
  if(at!==undefined&&restored(at))hits.push({at,kind});
 }
 if(hits.length!==1)return null;
 const h=hint(hits[0].at,'an else branch follows a statement without a closed conditional body','missing-closer');
 if(h)h.suggestion='A closing } may be missing before '+hits[0].kind+'. Check the preceding conditional body.';
 return h;
}

module.exports={inferDeclarationLocation,inferMissingTokenLocation,inferRecentEditLocation,inferDiagnosticLocation,inferMissingCloser};
