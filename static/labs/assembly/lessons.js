// Exercises for WepSIM's EP + ep_sig1_base MIPS-like teaching firmware.
export const LABS = {
  arithmetic: {
    title: 'Follow an addition through the CPU',
    goal: 'Leave $t0 = 7, $t1 = 5, and $t2 = 12. Fix the last instruction, assemble, then step through the program. Use Check result after it finishes.',
    starter: '.text\nmain: addi $t0, $zero, 7\n      addi $t1, $zero, 5\n      sub $t2, $t0, $t1\n',
    solution: '.text\nmain: addi $t0, $zero, 7\n      addi $t1, $zero, 5\n      add $t2, $t0, $t1\n',
    expected: {8: 7, 9: 5, 10: 12},
    hint: 'add $destination, $left, $right adds two register values. addi uses an immediate constant. Follow T6 (ALU output) and LC (register-file write).',
  },
  memory: {
    title: 'Load, change, and store a word',
    goal: 'Read input (21), double it, and store 42 at output. Keep input unchanged and leave $t0 = 42. Replace the wrong arithmetic instruction. The memory table shows the words at these labels.',
    starter: '.data\ninput: .word 21\noutput: .word 0\n.text\nmain: lw $t0, input\n      addi $t0, $t0, 1\n      sw $t0, output\n',
    solution: '.data\ninput: .word 21\noutput: .word 0\n.text\nmain: lw $t0, input\n      add $t0, $t0, $t0\n      sw $t0, output\n',
    expected: {8: 42}, memory: {input: 21, output: 42},
    hint: 'Adding a register to itself doubles it. R reads memory; W writes memory. MAR holds the address; MBR holds the transferred word. This firmware supports lw/sw with a label address directly.',
  },
  branch: {
    title: 'Watch a loop redirect the program counter',
    goal: 'Sum 3 + 2 + 1 in $t1, leaving $t0 = 0. Replace the branch so it repeats while the counter is nonzero. Finish at the end of the program; an infinite loop will hit the cycle limit.',
    starter: '.text\nmain: addi $t0, $zero, 3\n      addi $t1, $zero, 0\nloop: add $t1, $t1, $t0\n      addi $t0, $t0, -1\n      beq $t0, $zero, loop\n',
    solution: '.text\nmain: addi $t0, $zero, 3\n      addi $t1, $zero, 0\nloop: add $t1, $t1, $t0\n      addi $t0, $t0, -1\n      bne $t0, $zero, loop\n',
    expected: {8: 0, 9: 6},
    hint: 'bne branches when its registers differ. Watch PC at instruction boundaries: it returns to loop until $t0 reaches zero. These teaching instructions have no branch delay slot.',
  },
};
export const MAX_CYCLES = 4096;
export function validateSource(source) {
  if (typeof source !== 'string' || source.length > 8192 || source.split('\n').length > 120) throw new Error('Use at most 8,192 characters and 120 lines.');
  for (const raw of source.split('\n')) {
    const line = raw.split('#')[0].trim().replace(/^[A-Za-z_][\w]*:\s*/, '');
    if (!line.startsWith('.')) continue;
    if (/^\.(text|data)\s*$/.test(line)) continue;
    if (/^\.word\s+(-?(?:0x[\da-f]+|\d+)\s*,?\s*)+$/i.test(line)) continue;
    throw new Error('This lab supports only .text, .data, and numeric .word directives.');
  }
}
export function grade(lab, state) {
  if (!state.finished || state.cycles < 1 || state.error) return {ok:false, message:'Run to the end of the program before checking. Fix any execution errors first.'};
  const failures = [];
  for (const [index, expected] of Object.entries(lab.expected)) {
    if ((state.registers[index] >>> 0) !== (expected >>> 0)) failures.push(`$${index}: expected ${expected}, got ${state.registers[index] >>> 0}`);
  }
  for (const [name, expected] of Object.entries(lab.memory || {})) {
    if (state.memory[name] !== expected) failures.push(`${name}: expected ${expected}, got ${state.memory[name] ?? 'missing label'}`);
  }
  return {ok:failures.length === 0, message: failures.length ? failures.join('; ') : 'Accepted — the final machine state matches the exercise.'};
}
