'use strict';
const core=require('./core');
const {keywords,modules}=require('./reference');
// TextMate's regex tokenizer is line-oriented. Keep a read-only logical view
// with a physical offset for every source character. Comment and string
// content are barriers, rather than text that can be accidentally tokenized.
function projection(source){
 const mask=core.maskOpaque(source),chars=[],positions=[];let opaque=false;
 for(let i=0;i<source.length;i++){
  if(/\s/.test(source[i]))continue;
  if(mask[i]===' '){
   if(!opaque){chars.push(source[i]==="'"?'\x01':'\x00');positions.push(i);opaque=true;}
   continue;
  }
  opaque=false;chars.push(mask[i]);positions.push(i);
 }
 return {text:chars.join(''),positions};
}
function fragments(positions,start,count){
 const result=[];for(let i=start;i<start+count;i++){
  const p=positions[i],last=result.at(-1);
  if(last&&p===last.end)last.end++;else result.push({start:p,end:p+1});
 }return result;
}
// Only recognize contextually clear tokens. Ambiguous dense sequences remain
// the compiler's responsibility; no second parser and no whitespace-based
// interpretation of program semantics.
function tokens(source){
 const p=projection(source),s=p.text,results=[],definitions=core.symbols(source).filter(x=>x.kind==='function'),names=new Set(definitions.map(x=>x.name));
 const imports=core.imports(source);
 const boundary=c=>!c||!/^[A-Za-z0-9_]$/.test(c);
 const builtin=new Set(['co','ci','ln','ty','by','mu','mg','in','iv','sl']);
 const branch=new Set(['if','ei','wl']);
 const block=new Set(['ee','tr','fn']);
 const operators=['::=','!==','===',':=','!=','==','<=','>=','//','++','--','^^','~-','~~'];
 function add(i,len,key,type,modifiers=[],extra={}){
  const parts=fragments(p.positions,i,len);
  // Ordinary contiguous highlighting comes from the TextMate grammar; we
  // add overlays only for tokens whose physical letters are separated.
  if(parts.length>1)results.push({key,type,modifiers,parts,...extra});
 }
 for(let i=0;i<s.length;){
  const rest=s.slice(i),prev=s[i-1],pair=s.slice(i,i+2),following=s[i+2],atBoundary=boundary(prev);
  const type=rest.match(/^@(?:b[01]|i(?:8|16|32|64)?|u(?:8|16|32|64)?|f(?:64)?|s|b)/)?.[0];
  if(type){add(i,type.length,type,type==='@b0'||type==='@b1'?'keyword':'type');i+=type.length;continue;}
  const op=operators.find(x=>rest.startsWith(x));
  if(op){add(i,op.length,op,'operator');i+=op.length;continue;}
  if(/^[a-z]{2}$/.test(pair)&&prev==='~'&&definitions.some(x=>x.name===pair&&x.start===p.positions[i])){
   add(i,2,pair,'function',['declaration'],{functionName:pair});i+=2;continue;
  }
  if(/^[a-z]{2}$/.test(pair)&&following==='['){
   if(prev==='.'){
    const alias=s.slice(0,i-1).match(/(?:^|[^A-Za-z0-9_])([A-Z]{2}|_[A-Za-z0-9]+_|[a-z])$/)?.[1];
    const imp=imports.find(x=>x.alias===alias);
    if(imp&&modules[imp.path]?.[pair]){add(i,2,pair,'function',['defaultLibrary'],{module:imp.path});i+=2;continue;}
   }
   if(atBoundary&&names.has(pair)){add(i,2,pair,'function',[],{functionName:pair});i+=2;continue;}
   if(atBoundary&&builtin.has(pair)){add(i,2,pair,'function',['defaultLibrary']);i+=2;continue;}
  }
  if(atBoundary&&branch.has(pair)&&following==='?'){add(i,2,pair,'keyword');i+=2;continue;}
  if(atBoundary&&block.has(pair)&&following==='{'){add(i,2,pair,'keyword');i+=2;continue;}
  if(atBoundary&&pair==='ca'&&/^[a-z]\{/.test(rest.slice(2))){add(i,2,pair,'keyword');i+=2;continue;}
  if(atBoundary&&pair==='fl'&&/^[a-z0-9]/.test(following||'')){add(i,2,pair,'keyword');i+=2;continue;}
  if(atBoundary&&pair==='rv'&&following&&(/[a-z0-9_@{\x01\[]/.test(following)||following==='}'||following===';')){add(i,2,pair,'keyword');i+=2;continue;}
  if(atBoundary&&['bl','cl','nn'].includes(pair)&&boundary(following)){add(i,2,pair,'keyword');i+=2;continue;}
  if(atBoundary&&['co','ci'].includes(pair)&&following&&(/[0-9@\x01\[]/.test(following)||/^[a-z](?:[;}\[]|$)/.test(rest.slice(2)))){
   add(i,2,pair,'function',['defaultLibrary']);i+=2;continue;
  }
  i++;
 }
 return results;
}
function tokenAt(items,offset){
 return items.find(t=>t.parts.some(p=>offset>=p.start&&offset<p.end));
}
module.exports={projection,tokens,tokenAt};
