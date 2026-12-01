// Only repository-authored fixtures are run locally. Browser submissions never use this path.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
export function judgePythonLocal(problem, source, mode = 'submit') {
  const result = spawnSync('python3', [fileURLToPath(new URL('./python-local.py', import.meta.url))], {
    input: JSON.stringify({ format: problem.format || 'python-asyncio', source, checker: problem.pythonCheck, tests: mode === 'run' ? problem.tests.slice(0,1) : problem.tests }),
    encoding: 'utf8', timeout: 12000, maxBuffer: 1024 * 1024,
  });
  if (result.error || result.status !== 0) throw new Error(result.error?.message || result.stderr || 'Python fixture runner failed');
  return JSON.parse(result.stdout);
}
