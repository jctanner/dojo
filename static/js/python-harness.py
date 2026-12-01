"""Shared CPython/Pyodide grading harness. Browser submissions never run on the server."""
import asyncio
import contextlib
import inspect
import io
import json
import time
import warnings

class LimitedOutput(io.StringIO):
    def write(self, value):
        remaining = max(0, 6000 - self.tell())
        super().write(value[:remaining])
        return len(value)

async def dojo_grade_json(payload_json):
    payload = json.loads(payload_json)
    source = payload['source']
    if len(source) > 50000:
        raise ValueError('Keep the exercise under 50 KB.')
    results = []
    for test in payload['tests']:
        before = set(asyncio.all_tasks())
        output = LimitedOutput()
        verdict, detail, value, error = 'Accepted', None, None, None
        start = time.monotonic()
        try:
            with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output), warnings.catch_warnings():
                warnings.simplefilter('ignore', RuntimeWarning)
                namespace = {'__name__': '__dojo_exercise__'}
                exec(compile(source, 'exercise.py', 'exec'), namespace)
                solve = namespace.get('solve')
                if payload.get('format') == 'python':
                    assert callable(solve) and not inspect.iscoroutinefunction(solve), 'Define def solve with the signature shown in the starter.'
                else:
                    assert inspect.iscoroutinefunction(solve), 'Define async def solve with the signature shown in the starter.'
                checks = {}
                exec(compile(payload['checker'], 'checks.py', 'exec'), checks)
                value = await asyncio.wait_for(checks['check'](solve, test['case']), timeout=1.5)
        except SyntaxError as exc:
            verdict = 'Compile Error'
            error = {'message': str(exc), 'line': exc.lineno}
        except TimeoutError:
            verdict, detail = 'Time Limit Exceeded', 'The test did not finish. Check awaited tasks, queue acknowledgements, and event dependencies.'
        except AssertionError as exc:
            verdict, detail = 'Wrong Answer', str(exc) or 'The result or task lifecycle did not match the requirement.'
        except BaseException as exc:
            verdict = 'Runtime Error'
            error = {'message': f'{type(exc).__name__}: {exc}'[:1500]}
        finally:
            leftover = set(asyncio.all_tasks()) - before - {asyncio.current_task()}
            for task in leftover:
                task.cancel()
            if leftover:
                done, pending = await asyncio.wait(leftover, timeout=0.1)
                for task in done:
                    if not task.cancelled():
                        task.exception()  # Retrieve errors without noisy unhandled-task logs.
                if pending or (leftover and verdict == 'Accepted'):
                    verdict, detail = 'Wrong Answer', 'Leave no background tasks running when solve returns.'
        # Bound UI payload size. The runner is a fresh sandbox per submission.
        rendered = json.dumps(value, default=str)
        if len(rendered) > 8000:
            value = '[Result exceeds display limit]'
        elapsed = round((time.monotonic() - start) * 1000)
        results.append({'name': test['name'], 'verdict': verdict, 'detail': detail,
            'run': {'kind': payload.get('format', 'python-asyncio'), 'ok': error is None, 'error': error,
                    'result': value, 'stdout': output.getvalue(),
                    'stats': {'wallClock': elapsed, 'agents': 0, 'tokens': 0, 'peakConcurrency': 0, 'agentTime': 0},
                    'trace': {'agents': [], 'logs': [], 'phases': [], 'warnings': []}}})
    return json.dumps({'verdict': next((r['verdict'] for r in results if r['verdict'] != 'Accepted'), 'Accepted'), 'results': results}, default=str)
