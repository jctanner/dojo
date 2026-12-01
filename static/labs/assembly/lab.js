import { LABS, MAX_CYCLES, validateSource, grade } from './lessons.js';
const $ = id => document.getElementById(id);
const labId = location.hash.slice(1), lab = LABS[labId];
const hex = n => '0x' + (Number(n) >>> 0).toString(16).padStart(8, '0');
const plain = text => new DOMParser().parseFromString(String(text || ''), 'text/html').body.textContent;
const send = data => { if (parent !== window) parent.postMessage({type:'dojo-cpu', lab:labId, ...data}, location.origin); };
const signalHelp = {T2:'PC → internal bus',C0:'Capture address in MAR',TA:'MAR → address bus',R:'Read memory',W:'Write memory',BW:'Memory transfer width (3 = word)',M1:'Select MBR input',C1:'Capture memory-buffer input',T1:'MBR → internal bus',C3:'Capture instruction in IR',M2:'Select PC input',C2:'Update PC',A0:'Select microaddress path',B:'Microsequencer condition selector',C:'Microsequencer condition selector',T3:'Immediate → internal bus',C4:'Capture temporary register RT1',T6:'ALU output → internal bus',LC:'Write register file',SELC:'Destination-register field selector',SELA:'Source-register A selector',SELB:'Source-register B selector',MC:'Select ALU operation source',MR:'Select register-index source',MA:'Select ALU input A',MB:'Select ALU input B',SELCOP:'ALU operation selector',T9:'Register-file output → internal bus',TD:'MBR → data bus',C5:'Capture temporary register RT2',T8:'Status register → internal bus',T5:'Temporary RT2 → internal bus',M7:'Select status-register input',C7:'Update status flags',SE:'Immediate sign extension',OFFSET:'Immediate bit offset',SIZE:'Immediate bit width',SELP:'Select status bits',MADDR:'Microcode branch target'};
let firmware, assembled=false, cycles=0, error=false, playing=null, previous={}, trace=[], completedSent=false;
const value = name => ws.get_value(ws.simhw_sim_state(name));
const micro = () => ws.control_memory_get(ws.simhw_internalState('MC'), value('REG_MICROADDR'));
const finished = () => assembled && cycles > 0 && value('REG_MICROADDR') === 0 && value('REG_PC') === ws.simhw_internalState('segments')['.text']?.end;
function pause(){clearInterval(playing);playing=null;$('play').textContent='Play';}
function message(text){$('status').textContent=text;}
function controls(){const enabled=assembled && !error && !finished() && cycles<MAX_CYCLES;for(const id of ['cycle','instruction','play'])$(id).disabled=!enabled;$('reset').disabled=!assembled;$('check').disabled=!assembled || error;}
function snapshot(){
 const labels=ws.get_simware().labels_asm || {}, segments=ws.simhw_internalState('segments'), data=segments['.data'];
 const memory={};
 for(const [label,address] of Object.entries(labels)){
  const addr=Number(address);if(data && addr>=data.begin && addr<data.end)memory[label]=ws.simcore_native_get_value('MEMORY',addr)>>>0;
 }
 return {finished:finished(),cycles,error,registers:ws.simhw_sim_states().BR.map(r=>ws.get_value(r)>>>0),memory};
}
function addCell(row,text){const cell=document.createElement('td');cell.textContent=text;row.append(cell);}
function render(){
 controls();if(!assembled)return;
 const state=snapshot(), current=micro(), signals=current?.value || {};
 $('counters').textContent=`${cycles} clock cycles · PC ${hex(value('REG_PC'))} · ${state.finished?'Program finished':'Microaddress '+value('REG_MICROADDR')}`;
 $('microaddress').textContent=state.finished?'No next instruction.':`Selected microinstruction @ ${value('REG_MICROADDR')} (values below are decimal)`;
 $('signals').replaceChildren();
 if(!state.finished)for(const [name,v] of Object.entries(signals)){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=`${name} = ${v}`;dd.textContent=signalHelp[name] || 'Control selection';$('signals').append(dt,dd);}
 let meaning='Decode or execute the selected microinstruction.';
 if(signals.T2 && signals.C0)meaning='Fetch: send PC over the internal bus and capture the instruction address in MAR.';
 else if(signals.R)meaning='Read: memory supplies the word at MAR to the memory buffer.';
 else if(signals.C3)meaning='Fetch: capture the instruction word in IR and advance PC.';
 else if(signals.W)meaning='Store: memory receives the word from MBR at the address in MAR.';
 else if(signals.T6 && signals.LC)meaning='Arithmetic: the ALU result travels to the destination register.';
 else if(signals.C2)meaning='Control flow: load the next PC value selected by this microinstruction.';
 $('meaning').textContent=state.finished?'Execution reached the end of .text at a fetch boundary. Check the result.':meaning;
 $('registers').replaceChildren();
 const regs={PC:value('REG_PC'),IR:value('REG_IR'),MAR:value('REG_MAR'),MBR:value('REG_MBR'),RT1:value('REG_RT1'),RT2:value('REG_RT2'),SR:value('REG_SR'),'Internal bus':value('BUS_IB'),'Address bus':value('BUS_AB'),'Data bus':value('BUS_DB'),'ALU input A':value('MA_ALU'),'ALU input B':value('MB_ALU')};
 state.registers.forEach((v,i)=>{if(i===0 || i>=8 && i<=10 || v!==0)regs[`$${i}${({0:' / $zero',8:' / $t0',9:' / $t1',10:' / $t2',29:' / $sp'})[i]||''}`]=v;});
 for(const [name,v]of Object.entries(regs)){const row=document.createElement('tr');if(name in previous && previous[name]!==v)row.className='changed';addCell(row,name);addCell(row,hex(v));addCell(row,Number(v)|0);$('registers').append(row);}previous=regs;
 $('memory').replaceChildren();for(const [name,v]of Object.entries(state.memory)){const row=document.createElement('tr');addCell(row,name);addCell(row,hex(ws.get_simware().labels_asm[name]));addCell(row,`${hex(v)} (${v|0})`);$('memory').append(row);}
 if(!Object.keys(state.memory).length){const row=document.createElement('tr');addCell(row,'No labeled .data words');$('memory').append(row);}
 $('trace').textContent=trace.join('\n');
 document.querySelector('.datapath').classList.toggle('finished',state.finished);
 // The upstream renderer reads the selected microinstruction and actual signal values.
 ws.refresh();
}
function fail(e){pause();error=true;message(plain(e.message || e));controls();}
function assemble(source){
 pause();assembled=false;error=false;cycles=0;trace=[];previous={};completedSent=false;$('grade').textContent='';controls();
 try{
  validateSource(source);
  // Reload immutable firmware as well as assembly to prevent stale memory/labels.
  let r=ws.simcore_compile_firmware(firmware);if(!r.ok)throw new Error(r.msg);
  r=ws.simcore_compile_assembly(source);if(!r.ok)throw new Error(r.msg);
  r=ws.simcore_check_if_can_execute();if(!r.ok)throw new Error(r.msg);
  assembled=true;message('Assembled. Predict the result, then step a clock cycle or an instruction.');render();
 }catch(e){fail(e);}
}
function stepCycle(){
 if(!assembled || error || finished())return false;
 if(cycles>=MAX_CYCLES){fail(new Error('Cycle limit reached. Check the loop condition, then assemble again.'));return false;}
 try{
  const addr=value('REG_MICROADDR'), signals={...micro()?.value};
  const r=ws.simcore_execute_microinstruction();if(!r.ok)throw new Error(r.msg);
  cycles++;trace.push(`${cycles}: µ${addr} [${Object.entries(signals).map(([k,v])=>`${k}=${v}`).join(' ')}] → PC ${hex(value('REG_PC'))}`);trace=trace.slice(-24);
  if(finished()){pause();message('Program finished. Check result to evaluate the machine state.');}
  else if(cycles>=MAX_CYCLES)throw new Error('Cycle limit reached. Check the loop condition, then assemble again.');
  return true;
 }catch(e){fail(e);return false;}
}
function check(){pause();const result=grade(lab,snapshot());$('grade').textContent=result.message;$('grade').className=result.ok?'accepted':'';if(result.ok && !completedSent){completedSent=true;send({event:'accepted'});}return result;}
async function start(){
 if(!lab){message('Unknown lab. Open an assembly lesson from Dojo.');return;}
 $('title').textContent=lab.title;$('goal').textContent=lab.goal;$('hint').textContent=lab.hint;$('solution').textContent=lab.solution;$('source').value=lab.starter;
 const response=await fetch('/vendor/wepsim/firmware.mc');if(!response.ok)throw new Error('Could not load CPU firmware. Reload the lesson.');firmware=await response.text();
 let r=ws.simcore_init(false);if(!r.ok)throw new Error(r.msg);r=ws.simcore_init_hw('ep');if(!r.ok)throw new Error(r.msg);
 ws.simcore_init_ui({CONTROL_MEMORY:{init(){},update_draw:ws.wepsim_svg_update_draw,update_bus_visibility:ws.wepsim_svg_update_bus_visibility}});
 for(const id of ['svg_p','svg_cu']){
  $(id).addEventListener('load',()=>{
   const doc=$(id).contentDocument;if(doc && !matchMedia('(prefers-reduced-motion: reduce)').matches){const style=doc.createElementNS('http://www.w3.org/2000/svg','style');style.textContent='path,line,polyline,polygon{transition:stroke .15s,fill .15s}';doc.documentElement.append(style);}if(assembled)ws.refresh();
  });
 }
 $('assemble').onclick=()=>assemble($('source').value);
 $('source').oninput=()=>{pause();assembled=false;completedSent=false;error=false;message('Program changed. Assemble to load it into the CPU.');$('grade').textContent='';controls();send({event:'draft',source:$('source').value});};
 for(const [id,source]of [['starter',lab.starter],['use-solution',lab.solution]])$(id).onclick=()=>{$('source').value=source;send({event:'draft',source});assemble(source);};
 $('reset').onclick=()=>assemble($('source').value);
 $('cycle').onclick=()=>{pause();stepCycle();render();};
 $('instruction').onclick=()=>{pause();ws.wepsim_svg_stop_drawing();let n=0;do{if(!stepCycle())break;n++;}while(value('REG_MICROADDR')!==0 && n<MAX_CYCLES);ws.wepsim_svg_start_drawing();render();};
 $('play').onclick=()=>{if(playing){pause();return;}$('play').textContent='Pause';playing=setInterval(()=>{stepCycle();render();},Number($('speed').value));};
 $('speed').onchange=pause;$('check').onclick=check;
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('pagehide',pause);
 window.addEventListener('message',event=>{if(event.source!==parent || event.origin!==location.origin || event.data?.type!=='dojo-cpu-init' || event.data.lab!==labId)return;if(typeof event.data.source==='string' && event.data.source.length<=8192){$('source').value=event.data.source;assemble(event.data.source);}});
 assemble(lab.starter);
 send({event:'ready'});
 let resizePending=false;new ResizeObserver(()=>{if(resizePending)return;resizePending=true;requestAnimationFrame(()=>{resizePending=false;send({event:'height',height:Math.ceil(document.querySelector('main').getBoundingClientRect().height)+4});});}).observe(document.querySelector('main'));
}
start().catch(fail);
