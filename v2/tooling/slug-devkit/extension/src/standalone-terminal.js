'use strict';
const {spawn}=require('node:child_process');
// VS Code refuses a task terminal with a non-home cwd in an empty workspace.
// A lightweight extension terminal owns the direct process instead. It offers
// line-oriented stdin (not a raw TTY), and keeps output visible after exit.
function createStandaloneTerminal(vscode,program,args,cwd,onExit=()=>{}){
  const output=new vscode.EventEmitter();let child=null,closed=false,ended=false,line='',previousCR=false;
  const write=s=>{if(!closed)output.fire(s);};
  const display=s=>{let result='';for(const c of s){if(c==='\n'&&!previousCR)result+='\r';result+=c;previousCR=c==='\r';}write(result);};
  const finish=()=>{if(ended)return;ended=true;onExit();};
  const close=()=>{closed=true;if(child&&!ended)try{child.kill();}catch{}else if(!child)finish();output.dispose();};
  return {
    onDidWrite:output.event,
    open(){
      if(closed||child)return;
      try {
        child=spawn(program,args,{cwd,shell:false,windowsHide:true,stdio:['pipe','pipe','pipe']});
        child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8');
        child.stdout.on('data',display);child.stderr.on('data',display);child.stdin.on('error',()=>{});
        child.once('error',e=>display('\nCould not launch SLUG program: '+e.message+'\n'));
        child.once('close',(code,signal)=>{finish();display('\n[SLUG process '+(signal?'stopped ('+signal+')':'exited with code '+code)+']\n');});
      }catch(e){finish();display('Could not launch SLUG program: '+e.message+'\n');}
    },
    close,
    handleInput(data){
      if(closed||ended||!child)return;
      // Ignore terminal navigation/function-key sequences; support ordinary
      // typing, paste, backspace, Enter, Ctrl+C and EOF.
      data=data.replace(/\x1b(?:\[[0-?]*[ -/]*[@-~]|O.)/g,'').replace(/\r\n/g,'\r');
      for(const c of data){
        if(c==='\x03'){line='';write('^C\r\n');try{child.kill();}catch{}return;}
        if(c==='\x04'){if(line)child.stdin.write(line);line='';child.stdin.end();return;}
        if(c==='\r'||c==='\n'){child.stdin.write(line+'\n');line='';write('\r\n');}
        else if(c==='\x7f'||c==='\b'){if(line){line=Array.from(line).slice(0,-1).join('');write('\b \b');}}
        else if(c==='\t'||c.codePointAt(0)>=32){line+=c;write(c);}
      }
    }
  };
}
module.exports={createStandaloneTerminal};
