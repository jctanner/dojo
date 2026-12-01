// Execute only repository-authored fixtures with native Go. Never a submission endpoint.
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
export function judgeGoLocal(problem, source, mode = 'submit') {
  const root = mkdtempSync(join(tmpdir(), 'dojo-go-'));
  try {
    writeFileSync(join(root,'go.mod'),'module dojo-fixture\n\ngo 1.22\n');
    const tests = mode === 'run' ? problem.tests.slice(0,1) : problem.tests;
    tests.forEach((test,index)=>{
      const dir=join(root,`case${index}`);mkdirSync(dir);
      writeFileSync(join(dir,'exercise.go'),source);
      writeFileSync(join(dir,'check.go'),test.code);
      writeFileSync(join(dir,'check_test.go'),'package main\nimport "testing"\nfunc TestExercise(t *testing.T){if detail:=Check();detail!=""{t.Fatal(detail)}}\n');
    });
    const run=spawnSync('go',['test','-json','-timeout=3s','./...'],{cwd:root,encoding:'utf8',timeout:120000,maxBuffer:1024*1024,env:{...process.env,GOWORK:'off',GOTOOLCHAIN:'local',GOPROXY:'off',GOMAXPROCS:'2'}});
    if(run.error)throw run.error;
    const events=run.stdout.split('\n').filter(Boolean).flatMap(line=>{try{return [JSON.parse(line)];}catch{return [];}});
    const results=tests.map((test,index)=>{
      const relevant=events.filter(e=>e.Package===`dojo-fixture/case${index}`);
      const passed=relevant.some(e=>e.Action==='pass'&&!e.Test);
      const detail=passed?null:relevant.filter(e=>e.Output).map(e=>e.Output).join('').slice(0,2000)||run.stderr.slice(0,2000)||'Native Go check failed';
      return {name:test.name,verdict:passed?'Accepted':'Wrong Answer',detail,run:{kind:'go',ok:passed,stats:{wallClock:0,agents:0}}};
    });
    return {verdict:results.every(r=>r.verdict==='Accepted')?'Accepted':'Wrong Answer',results};
  } finally {rmSync(root,{recursive:true,force:true});}
}
