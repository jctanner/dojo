import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { LABS, grade, validateSource, MAX_CYCLES } from '../static/labs/assembly/lessons.js';
import { ASSEMBLY_COURSE } from '../static/curriculum/assembly.js';
import { PROGRAMS } from '../static/curriculum/programs.js';
const lessons=ASSEMBLY_COURSE.modules.flatMap(m=>m.lessons);
assert.deepEqual(lessons.filter(l=>l.kind==='cpu-lab').map(l=>l.lab),Object.keys(LABS));
for(const [id,lab] of Object.entries(LABS)){
 validateSource(lab.starter);validateSource(lab.solution);
 const state={finished:true,cycles:20,error:false,registers:Array(32).fill(0),memory:{...lab.memory}};
 for(const [reg,value]of Object.entries(lab.expected))state.registers[reg]=value;
 assert(grade(lab,state).ok,id);
 assert(!grade(lab,{...state,finished:false}).ok,'Matching registers midway through execution must not pass');
 assert(!grade(lab,{...state,error:true}).ok,'An execution error must not pass');
 assert(!grade(lab,{...state,cycles:0}).ok,'An unexecuted program must not pass');
 for(const reg of Object.keys(lab.expected)){const registers=[...state.registers];registers[reg]++;assert(!grade(lab,{...state,registers}).ok,id+': corrupt register');}
 for(const name of Object.keys(lab.memory || {})){const memory={...state.memory};delete memory[name];assert(!grade(lab,{...state,memory}).ok,id+': missing memory label');memory[name]=lab.memory[name]+1;assert(!grade(lab,{...state,memory}).ok,id+': corrupt memory');}
}
assert.equal(MAX_CYCLES,4096);
for(const source of ['x'.repeat(8193),'\n'.repeat(121),'.space 1000000000','huge: .space 1000000000','.align 1000000000','.include "other"'])assert.throws(()=>validateSource(source));
validateSource('.data\nx: .word -1, 0, 0x10\n.text\nmain: add $t0, $t1, $t2 # example');
const programs=PROGRAMS.filter(p=>p.electives.includes(ASSEMBLY_COURSE.id));
assert.deepEqual(programs.map(p=>p.id),['software-engineering','ml-systems']);
assert(!PROGRAMS.some(p=>p.courses.includes(ASSEMBLY_COURSE.id)),'Prototype must not change required progress');
const vendor=new URL('../static/vendor/wepsim/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('manifest.json',vendor)));
assert.equal(manifest.commit,'6724993b20ee2afc60741ff2e60082431e06aa8e');
for(const [file,entry]of Object.entries(manifest.files))assert.equal(createHash('sha256').update(readFileSync(new URL(file,vendor))).digest('hex'),entry.sha256,file);
const firmware=readFileSync(new URL('firmware.mc',vendor),'utf8');assert(!/^\s*native\b/m.test(firmware),'Use signal-level microcode, not JavaScript instruction shortcuts');
console.log('Assembly lab: terminal-state grading, memory/register regressions, source bounds, elective membership, and vendor hashes passed');
