// Python asyncio exercises use deterministic model/tool fixtures.
export const ASYNCIO_PROBLEMS = [
  {
    "slug": "asyncio-await",
    "title": "Await the Model Response",
    "goal": "Await model(prompt) and return its answer as a string.",
    "format": "python-asyncio",
    "sourceExtension": "py",
    "category": "Debug",
    "difficulty": "Easy",
    "concepts": [
      "coroutines",
      "await",
      "model calls"
    ],
    "description": "<p>Calling an async function creates a coroutine object. Awaiting it runs it to completion and gives you its result. An agent needs the answer, not the pending coroutine object.</p><p>Implement <code>async def solve(model, prompt)</code>. The test supplies deterministic model/tool fixtures. Define the function; Dojo awaits it for you. Do not call <code>asyncio.run()</code> here.</p><p>Python runs in an isolated browser worker. No model calls or API keys are used. A hung test is stopped. Execution happens on your device; saved code and progress use your Dojo account.</p><p><a href=\"https://docs.python.org/3.12/library/asyncio-task.html\" target=\"_blank\" rel=\"noopener noreferrer\">Python asyncio reference</a></p>",
    "hints": [
      "Put await before model(prompt).",
      "Calling and awaiting are different operations."
    ],
    "pythonCheck": "import asyncio, inspect\nasync def check(solve, case):\n    calls=[]\n    async def model(prompt):\n        calls.append(prompt)\n        await asyncio.sleep(0)\n        return \"answer: \" + prompt\n    result=await solve(model,case[\"prompt\"])\n    if inspect.iscoroutine(result):\n        result.close()\n        raise AssertionError(\"Return the awaited answer, not a coroutine object.\")\n    assert result==\"answer: \"+case[\"prompt\"], \"Return the model's answer unchanged.\"\n    assert calls==[case[\"prompt\"]], \"Call the model exactly once with the supplied prompt.\"\n    return result\n",
    "tests": [
      {
        "name": "A question",
        "case": {
          "prompt": "hello"
        }
      },
      {
        "name": "A different question",
        "case": {
          "prompt": "summarize the plan"
        }
      }
    ]
  },
  {
    "slug": "asyncio-task",
    "title": "Start Work Before Waiting",
    "goal": "Schedule work before waiting for its ready event, then return its result.",
    "format": "python-asyncio",
    "sourceExtension": "py",
    "category": "Debug",
    "difficulty": "Easy",
    "concepts": [
      "create_task",
      "Event",
      "deadlocks"
    ],
    "description": "<p>A task schedules a coroutine so it can make progress while you await something else. Here a background context lookup signals readiness; waiting before starting it creates a deadlock.</p><p>Implement <code>async def solve(work, ready)</code>. The test supplies deterministic model/tool fixtures. Define the function; Dojo awaits it for you. Do not call <code>asyncio.run()</code> here.</p><p>Python runs in an isolated browser worker. No model calls or API keys are used. A hung test is stopped. Execution happens on your device; saved code and progress use your Dojo account.</p><p><a href=\"https://docs.python.org/3.12/library/asyncio-task.html\" target=\"_blank\" rel=\"noopener noreferrer\">Python asyncio reference</a></p>",
    "hints": [
      "Create the task before ready.wait().",
      "Keep a reference to the task and await it before returning."
    ],
    "pythonCheck": "import asyncio\nasync def check(solve, case):\n    ready=asyncio.Event(); calls=[]\n    async def work():\n        calls.append(\"started\"); ready.set()\n        await asyncio.sleep(0)\n        return case[\"value\"]\n    result=await solve(work,ready)\n    assert result==case[\"value\"], \"Await and return the background task result.\"\n    assert calls==[\"started\"], \"Start work exactly once.\"\n    return result\n",
    "tests": [
      {
        "name": "Context lookup",
        "case": {
          "value": "context ready"
        }
      },
      {
        "name": "Structured context",
        "case": {
          "value": {
            "documents": 3
          }
        }
      }
    ]
  },
  {
    "slug": "asyncio-gather",
    "title": "Gather Independent Tool Calls",
    "goal": "Run all tool calls concurrently and return results in input order.",
    "format": "python-asyncio",
    "sourceExtension": "py",
    "category": "Debug",
    "difficulty": "Medium",
    "concepts": [
      "gather",
      "tool calls",
      "ordering"
    ],
    "description": "<p>An agent often needs several independent observations. Sequential awaits delay the next call. asyncio.gather schedules the awaitables together and returns results in the order they were supplied, not completion order.</p><p>Implement <code>async def solve(tool, items)</code>. The test supplies deterministic model/tool fixtures. Define the function; Dojo awaits it for you. Do not call <code>asyncio.run()</code> here.</p><p>Python runs in an isolated browser worker. No model calls or API keys are used. A hung test is stopped. Execution happens on your device; saved code and progress use your Dojo account.</p><p><a href=\"https://docs.python.org/3.12/library/asyncio-task.html\" target=\"_blank\" rel=\"noopener noreferrer\">Python asyncio reference</a></p>",
    "hints": [
      "Use gather with unpacked awaitables: *(tool(item) for item in items).",
      "The fixture waits until every tool call has started."
    ],
    "pythonCheck": "import asyncio\nasync def check(solve, case):\n    items=case[\"items\"]; started=[]; gate=asyncio.Event()\n    async def tool(item):\n        started.append(item)\n        if len(started)==len(items): gate.set()\n        await gate.wait()\n        await asyncio.sleep((len(items)-items.index(item))*0.002)\n        return item*10\n    result=await solve(tool,items)\n    assert result==[x*10 for x in items], \"Return results in the original input order.\"\n    assert sorted(started)==sorted(items), \"Call each tool input exactly once.\"\n    return result\n",
    "tests": [
      {
        "name": "Three observations",
        "case": {
          "items": [
            1,
            2,
            3
          ]
        }
      },
      {
        "name": "Different ordering",
        "case": {
          "items": [
            5,
            2
          ]
        }
      },
      {
        "name": "No tools needed",
        "case": {
          "items": []
        }
      }
    ]
  },
  {
    "slug": "asyncio-semaphore",
    "title": "Bound Tool Concurrency",
    "goal": "Run tools concurrently with at most limit calls in flight, returning results in input order.",
    "format": "python-asyncio",
    "sourceExtension": "py",
    "category": "Debug",
    "difficulty": "Medium",
    "concepts": [
      "Semaphore",
      "backpressure",
      "tool budgets"
    ],
    "description": "<p>A task per input does not mean unlimited external calls. A semaphore bounds the section that uses the scarce resource. Put the await inside async with semaphore so a slot stays occupied until that call finishes.</p><p>Implement <code>async def solve(tool, items, limit)</code>. The test supplies deterministic model/tool fixtures. Define the function; Dojo awaits it for you. Do not call <code>asyncio.run()</code> here.</p><p>Python runs in an isolated browser worker. No model calls or API keys are used. A hung test is stopped. Execution happens on your device; saved code and progress use your Dojo account.</p><p><a href=\"https://docs.python.org/3.12/library/asyncio-sync.html\" target=\"_blank\" rel=\"noopener noreferrer\">Python asyncio reference</a></p>",
    "hints": [
      "Create one semaphore shared by all tasks.",
      "Acquire the semaphore around await tool(item), not around task creation."
    ],
    "pythonCheck": "import asyncio\nasync def check(solve, case):\n    items=case[\"items\"]; limit=case[\"limit\"]; active=0; peak=0; seen=[]; wave=asyncio.Event()\n    async def tool(item):\n        nonlocal active,peak\n        seen.append(item); active+=1; peak=max(peak,active)\n        if active>=min(limit,len(items)): wave.set()\n        try:\n            await wave.wait()\n            await asyncio.sleep(0.005)\n            return item*2\n        finally: active-=1\n    result=await solve(tool,items,limit)\n    assert result==[x*2 for x in items], \"Preserve result order and values.\"\n    assert peak==min(limit,len(items)), f\"Expected a bounded concurrent wave; peak was {peak}, limit {limit}.\"\n    assert sorted(seen)==sorted(items) and active==0, \"Finish every tool call exactly once.\"\n    return {\"results\":result,\"peak_in_flight\":peak}\n",
    "tests": [
      {
        "name": "Two slots",
        "case": {
          "items": [
            1,
            2,
            3,
            4,
            5
          ],
          "limit": 2
        }
      },
      {
        "name": "One slot",
        "case": {
          "items": [
            8,
            9,
            10
          ],
          "limit": 1
        }
      }
    ]
  },
  {
    "slug": "asyncio-stream",
    "title": "Consume an Agent Event Stream",
    "goal": "Consume the async event stream and concatenate only token event text.",
    "format": "python-asyncio",
    "sourceExtension": "py",
    "category": "Debug",
    "difficulty": "Easy",
    "concepts": [
      "async for",
      "streaming",
      "event types"
    ],
    "description": "<p>Streaming agent APIs can mix text deltas with tool and status events. An asynchronous iterator waits for the next event without blocking the event loop. Use async for and select the events your UI actually needs.</p><p>Implement <code>async def solve(events)</code>. The test supplies deterministic model/tool fixtures. Define the function; Dojo awaits it for you. Do not call <code>asyncio.run()</code> here.</p><p>Python runs in an isolated browser worker. No model calls or API keys are used. A hung test is stopped. Execution happens on your device; saved code and progress use your Dojo account.</p><p><a href=\"https://docs.python.org/3.12/library/asyncio-task.html\" target=\"_blank\" rel=\"noopener noreferrer\">Python asyncio reference</a></p>",
    "hints": [
      "Replace for with async for.",
      "Filter on event[\"type\"] before adding text."
    ],
    "pythonCheck": "import asyncio\nasync def check(solve, case):\n    consumed=[]\n    async def events():\n        for event in case[\"events\"]:\n            await asyncio.sleep(0)\n            consumed.append(event)\n            yield event\n    result=await solve(events())\n    expected=\"\".join(e[\"text\"] for e in case[\"events\"] if e[\"type\"]==\"token\")\n    assert result==expected, \"Include token text only, preserving stream order.\"\n    assert consumed==case[\"events\"], \"Consume the stream to completion.\"\n    return result\n",
    "tests": [
      {
        "name": "Mixed events",
        "case": {
          "events": [
            {
              "type": "token",
              "text": "Hello "
            },
            {
              "type": "tool",
              "text": "private tool detail"
            },
            {
              "type": "token",
              "text": "world"
            }
          ]
        }
      },
      {
        "name": "Empty stream",
        "case": {
          "events": []
        }
      }
    ]
  },
  {
    "slug": "asyncio-queue",
    "title": "Acknowledge Agent Jobs",
    "goal": "Process each queued job, acknowledge every item including the None sentinel, and return ordered results.",
    "format": "python-asyncio",
    "sourceExtension": "py",
    "category": "Debug",
    "difficulty": "Medium",
    "concepts": [
      "Queue",
      "task_done",
      "worker lifecycle"
    ],
    "description": "<p>A queue separates producers from workers. queue.join waits for task_done calls, not merely for get calls. A finally block is a useful place to acknowledge an item even when processing raises.</p><p>Implement <code>async def solve(queue, process)</code>. The test supplies deterministic model/tool fixtures. Define the function; Dojo awaits it for you. Do not call <code>asyncio.run()</code> here.</p><p>Python runs in an isolated browser worker. No model calls or API keys are used. A hung test is stopped. Execution happens on your device; saved code and progress use your Dojo account.</p><p><a href=\"https://docs.python.org/3.12/library/asyncio-queue.html\" target=\"_blank\" rel=\"noopener noreferrer\">Python asyncio reference</a></p>",
    "hints": [
      "Call queue.task_done() exactly once for each get().",
      "The sentinel was also put into the queue, so it needs acknowledgement."
    ],
    "pythonCheck": "import asyncio\nasync def check(solve, case):\n    queue=asyncio.Queue()\n    for item in case[\"items\"]: await queue.put(item)\n    await queue.put(None)\n    seen=[]\n    async def process(item):\n        await asyncio.sleep(0);seen.append(item);return item.upper()\n    worker=asyncio.create_task(solve(queue,process))\n    await queue.join()\n    result=await worker\n    assert result==[x.upper() for x in case[\"items\"]], \"Return every processed result in order.\"\n    assert seen==case[\"items\"] and queue.empty(), \"Drain the queue including its sentinel.\"\n    return result\n",
    "tests": [
      {
        "name": "Two jobs",
        "case": {
          "items": [
            "research",
            "summarize"
          ]
        }
      },
      {
        "name": "Shutdown without jobs",
        "case": {
          "items": []
        }
      }
    ]
  },
  {
    "slug": "asyncio-timeout",
    "title": "Put a Deadline on a Tool",
    "goal": "Return the tool result, or \"timed out\" if the deadline expires; let the tool be cancelled.",
    "format": "python-asyncio",
    "sourceExtension": "py",
    "category": "Debug",
    "difficulty": "Easy",
    "concepts": [
      "wait_for",
      "TimeoutError",
      "deadlines"
    ],
    "description": "<p>An unresponsive tool should not hold an agent forever. asyncio.wait_for cancels the awaited operation on timeout and raises TimeoutError. Cancellation cleanup may extend elapsed time; a timeout is not a hard process kill.</p><p>Implement <code>async def solve(tool, timeout)</code>. The test supplies deterministic model/tool fixtures. Define the function; Dojo awaits it for you. Do not call <code>asyncio.run()</code> here.</p><p>Python runs in an isolated browser worker. No model calls or API keys are used. A hung test is stopped. Execution happens on your device; saved code and progress use your Dojo account.</p><p><a href=\"https://docs.python.org/3.12/library/asyncio-task.html\" target=\"_blank\" rel=\"noopener noreferrer\">Python asyncio reference</a></p>",
    "hints": [
      "Use await asyncio.wait_for(tool(), timeout).",
      "Catch TimeoutError, not every exception."
    ],
    "pythonCheck": "import asyncio\nasync def check(solve, case):\n    cleaned=[]\n    async def tool():\n        try:\n            if case[\"slow\"]: await asyncio.Event().wait()\n            await asyncio.sleep(0)\n            return \"tool result\"\n        finally: cleaned.append(True)\n    result=await solve(tool,0.02)\n    assert result==(\"timed out\" if case[\"slow\"] else \"tool result\"), \"Distinguish success from timeout.\"\n    assert cleaned==[True], \"Wait for tool cleanup before returning.\"\n    return result\n",
    "tests": [
      {
        "name": "Stuck tool",
        "case": {
          "slow": true
        }
      },
      {
        "name": "Fast tool",
        "case": {
          "slow": false
        }
      }
    ]
  },
  {
    "slug": "asyncio-cancel",
    "title": "Cancel Without Losing Cleanup",
    "goal": "Always await cleanup, and propagate CancelledError when the agent is cancelled.",
    "format": "python-asyncio",
    "sourceExtension": "py",
    "category": "Debug",
    "difficulty": "Medium",
    "concepts": [
      "cancellation",
      "finally",
      "resource lifecycle"
    ],
    "description": "<p>A user stopping an agent is a control signal, not a successful answer. Use finally to release resources. Swallowing CancelledError can break task groups, timeouts, and orderly shutdown.</p><p>Implement <code>async def solve(work, cleanup)</code>. The test supplies deterministic model/tool fixtures. Define the function; Dojo awaits it for you. Do not call <code>asyncio.run()</code> here.</p><p>Python runs in an isolated browser worker. No model calls or API keys are used. A hung test is stopped. Execution happens on your device; saved code and progress use your Dojo account.</p><p><a href=\"https://docs.python.org/3.12/library/asyncio-task.html\" target=\"_blank\" rel=\"noopener noreferrer\">Python asyncio reference</a></p>",
    "hints": [
      "Put await cleanup() in finally.",
      "CancelledError inherits from BaseException; normally let it propagate."
    ],
    "pythonCheck": "import asyncio\nasync def check(solve, case):\n    started=asyncio.Event(); cleaned=[]\n    async def work():\n        started.set()\n        if case[\"cancel\"]: await asyncio.Event().wait()\n        return \"done\"\n    async def cleanup():\n        await asyncio.sleep(0);cleaned.append(True)\n    task=asyncio.create_task(solve(work,cleanup));await started.wait()\n    if case[\"cancel\"]:\n        task.cancel()\n        try: await task\n        except asyncio.CancelledError: pass\n        else: raise AssertionError(\"Propagate cancellation instead of returning a normal answer.\")\n    else: assert await task==\"done\", \"Preserve the normal result.\"\n    assert cleaned==[True], \"Run cleanup once, on success and cancellation.\"\n    return {\"cancelled\":case[\"cancel\"],\"cleanup_calls\":len(cleaned)}\n",
    "tests": [
      {
        "name": "User cancels",
        "case": {
          "cancel": true
        }
      },
      {
        "name": "Normal completion",
        "case": {
          "cancel": false
        }
      }
    ]
  },
  {
    "slug": "asyncio-taskgroup",
    "title": "Keep Related Agent Tasks Together",
    "goal": "Run left and right in a TaskGroup; return their results on success and let grouped failures propagate.",
    "format": "python-asyncio",
    "sourceExtension": "py",
    "category": "Debug",
    "difficulty": "Medium",
    "concepts": [
      "TaskGroup",
      "ExceptionGroup",
      "structured concurrency"
    ],
    "description": "<p>Related subtasks need a shared lifetime. TaskGroup waits for its children; a non-cancellation failure cancels siblings and is reported as an exception group after cleanup. gather has different default failure behavior.</p><p>Implement <code>async def solve(left, right)</code>. The test supplies deterministic model/tool fixtures. Define the function; Dojo awaits it for you. Do not call <code>asyncio.run()</code> here.</p><p>Python runs in an isolated browser worker. No model calls or API keys are used. A hung test is stopped. Execution happens on your device; saved code and progress use your Dojo account.</p><p><a href=\"https://docs.python.org/3.12/library/asyncio-task.html\" target=\"_blank\" rel=\"noopener noreferrer\">Python asyncio reference</a></p>",
    "hints": [
      "Use async with asyncio.TaskGroup().",
      "Read task.result() after the async with block."
    ],
    "pythonCheck": "import asyncio\nasync def check(solve, case):\n    started=asyncio.Event(); cleaned=[]\n    async def left():\n        await started.wait()\n        if case[\"fail\"]: raise ValueError(\"tool failed\")\n        return \"left\"\n    async def right():\n        started.set()\n        try:\n            if case[\"fail\"]: await asyncio.Event().wait()\n            await asyncio.sleep(0);return \"right\"\n        finally: cleaned.append(True)\n    if case[\"fail\"]:\n        try: await solve(left,right)\n        except ExceptionGroup as exc:\n            assert any(isinstance(e,ValueError) for e in exc.exceptions), \"Preserve the underlying failure.\"\n        else: raise AssertionError(\"Let the task group's exception propagate.\")\n        assert cleaned==[True], \"Sibling cleanup must finish before failure is reported.\"\n        return \"group failed after sibling cleanup\"\n    result=await solve(left,right)\n    assert result==[\"left\",\"right\"] and cleaned==[True], \"Collect both child results after the group exits.\"\n    return result\n",
    "tests": [
      {
        "name": "One child fails",
        "case": {
          "fail": true
        }
      },
      {
        "name": "Both succeed",
        "case": {
          "fail": false
        }
      }
    ]
  },
  {
    "slug": "asyncio-lock",
    "title": "Protect the Shared Usage Ledger",
    "goal": "Run increments as tasks but allow only one increment at a time across its await points.",
    "format": "python-asyncio",
    "sourceExtension": "py",
    "category": "Debug",
    "difficulty": "Medium",
    "concepts": [
      "Lock",
      "race conditions",
      "shared state"
    ],
    "description": "<p>Single-threaded async code can still race when a read-modify-write operation yields. A shared lock protects the whole critical section, including awaits. This pattern can guard a local agent usage ledger; a distributed ledger needs stronger storage guarantees.</p><p>Implement <code>async def solve(count, increment)</code>. The test supplies deterministic model/tool fixtures. Define the function; Dojo awaits it for you. Do not call <code>asyncio.run()</code> here.</p><p>Python runs in an isolated browser worker. No model calls or API keys are used. A hung test is stopped. Execution happens on your device; saved code and progress use your Dojo account.</p><p><a href=\"https://docs.python.org/3.12/library/asyncio-sync.html\" target=\"_blank\" rel=\"noopener noreferrer\">Python asyncio reference</a></p>",
    "hints": [
      "Create one lock outside the update coroutine.",
      "Use async with lock around await increment()."
    ],
    "pythonCheck": "import asyncio\nasync def check(solve, case):\n    count=case[\"count\"];total=0;active=0;peak=0;tasks=set()\n    async def increment():\n        nonlocal total,active,peak\n        tasks.add(asyncio.current_task());active+=1;peak=max(peak,active)\n        before=total\n        await asyncio.sleep(0)\n        total=before+1;active-=1\n    await solve(count,increment)\n    assert total==count, f\"Lost updates: expected {count}, got {total}.\"\n    assert peak==1, \"Hold a shared lock across the awaited update.\"\n    assert len(tasks)==count, \"Schedule an update task for each increment.\"\n    return {\"total\":total,\"peak_updates\":peak}\n",
    "tests": [
      {
        "name": "Five updates",
        "case": {
          "count": 5
        }
      },
      {
        "name": "Two updates",
        "case": {
          "count": 2
        }
      }
    ]
  },
  {
    "slug": "asyncio-retry",
    "title": "Bound Model Retries",
    "goal": "Retry TimeoutError up to attempts total calls, yield between retries, and propagate other failures.",
    "format": "python-asyncio",
    "sourceExtension": "py",
    "category": "Debug",
    "difficulty": "Medium",
    "concepts": [
      "retry budgets",
      "exceptions",
      "cooperative scheduling"
    ],
    "description": "<p>Retries consume latency and budget. A retry policy should identify transient failures, cap attempts, and preserve cancellation. These fixtures use a zero-delay yield; production backoff should also consider jitter, rate limits, and idempotency.</p><p>Implement <code>async def solve(call, attempts)</code>. The test supplies deterministic model/tool fixtures. Define the function; Dojo awaits it for you. Do not call <code>asyncio.run()</code> here.</p><p>Python runs in an isolated browser worker. No model calls or API keys are used. A hung test is stopped. Execution happens on your device; saved code and progress use your Dojo account.</p><p><a href=\"https://docs.python.org/3.12/library/asyncio-task.html\" target=\"_blank\" rel=\"noopener noreferrer\">Python asyncio reference</a></p>",
    "hints": [
      "Catch TimeoutError specifically and re-raise the last one.",
      "attempts includes the first call, not just retries."
    ],
    "pythonCheck": "import asyncio\nasync def check(solve, case):\n    calls=0\n    async def call():\n        nonlocal calls\n        calls+=1;await asyncio.sleep(0)\n        if case.get(\"permanent\"): raise ValueError(\"invalid request\")\n        if calls<=case[\"failures\"]: raise TimeoutError(\"transient\")\n        return \"model answer\"\n    if case.get(\"permanent\"):\n        try: await solve(call,case[\"attempts\"])\n        except ValueError: pass\n        else: raise AssertionError(\"Propagate permanent request errors.\")\n        assert calls==1, \"Do not retry a permanent error.\"\n    elif case[\"failures\"]>=case[\"attempts\"]:\n        try: await solve(call,case[\"attempts\"])\n        except TimeoutError: pass\n        else: raise AssertionError(\"Propagate the last timeout after exhausting attempts.\")\n        assert calls==case[\"attempts\"], \"Respect the total attempt budget.\"\n    else:\n        assert await solve(call,case[\"attempts\"])==\"model answer\", \"Return the eventual response.\"\n        assert calls==case[\"failures\"]+1, \"Stop retrying after success.\"\n    return {\"calls\":calls}\n",
    "tests": [
      {
        "name": "Transient failures",
        "case": {
          "failures": 2,
          "attempts": 3
        }
      },
      {
        "name": "Budget exhausted",
        "case": {
          "failures": 5,
          "attempts": 2
        }
      },
      {
        "name": "Permanent failure",
        "case": {
          "failures": 0,
          "attempts": 3,
          "permanent": true
        }
      }
    ]
  },
  {
    "slug": "asyncio-agent-loop",
    "title": "Build a Bounded Agent Loop",
    "goal": "Run at most max_steps model turns, dispatch only allowlisted tools, feed results back, and return a final answer or limit status.",
    "format": "python-asyncio",
    "sourceExtension": "py",
    "category": "Debug",
    "difficulty": "Hard",
    "concepts": [
      "agent loops",
      "tool dispatch",
      "turn budgets",
      "observations"
    ],
    "description": "<p>An agent loop combines everything: await a decision, validate it, await an allowed tool, record the observation, and repeat within a budget. The model fixture returns tool or final actions. max_steps limits model turns; it is not a token or money budget.</p><p>Implement <code>async def solve(model, tools, max_steps)</code>. The test supplies deterministic model/tool fixtures. Define the function; Dojo awaits it for you. Do not call <code>asyncio.run()</code> here.</p><p>Python runs in an isolated browser worker. No model calls or API keys are used. A hung test is stopped. Execution happens on your device; saved code and progress use your Dojo account.</p><p><a href=\"https://docs.python.org/3.12/library/asyncio-task.html\" target=\"_blank\" rel=\"noopener noreferrer\">Python asyncio reference</a></p>",
    "hints": [
      "Keep observations across turns and append {\"tool\": name, \"result\": result}.",
      "Use the supplied tools mapping as the allowlist; never execute arbitrary model text.",
      "Return limit status after the bounded loop, not a fabricated answer."
    ],
    "pythonCheck": "import asyncio\nasync def check(solve, case):\n    calls=0;tool_calls=[]\n    async def double(value):\n        tool_calls.append(value);await asyncio.sleep(0);return value*2\n    async def model(observations):\n        nonlocal calls\n        calls+=1;await asyncio.sleep(0)\n        if case[\"kind\"]==\"unknown\": return {\"type\":\"tool\",\"name\":\"shell\",\"input\":\"not allowed\"}\n        if case[\"kind\"]==\"immediate\": return {\"type\":\"final\",\"content\":\"already known\"}\n        if calls==1 or case[\"kind\"]==\"limit\": return {\"type\":\"tool\",\"name\":\"double\",\"input\":case[\"value\"]}\n        assert observations==[{\"tool\":\"double\",\"result\":case[\"value\"]*2}], \"Feed the real tool observation into the next model turn.\"\n        return {\"type\":\"final\",\"content\":str(observations[0][\"result\"])}\n    if case[\"kind\"]==\"unknown\":\n        try: await solve(model,{\"double\":double},3)\n        except ValueError: pass\n        else: raise AssertionError(\"Reject tools outside the allowlist with ValueError.\")\n        assert calls==1 and tool_calls==[], \"Do not dispatch an unknown tool.\"\n        return \"unknown tool rejected\"\n    result=await solve(model,{\"double\":double},case[\"max_steps\"])\n    if case[\"kind\"]==\"limit\":\n        assert result=={\"status\":\"limit\",\"steps\":case[\"max_steps\"]}, \"Return a limit status when the turn budget runs out.\"\n        assert calls==case[\"max_steps\"], \"Never exceed the model-turn budget.\"\n    elif case[\"kind\"]==\"immediate\":\n        assert result=={\"status\":\"done\",\"answer\":\"already known\",\"steps\":1} and calls==1 and tool_calls==[], \"Stop immediately on a final answer.\"\n    else:\n        assert result=={\"status\":\"done\",\"answer\":str(case[\"value\"]*2),\"steps\":2}, \"Return the final response after the tool observation.\"\n        assert calls==2 and tool_calls==[case[\"value\"]], \"Use exactly one tool call and two model turns.\"\n    return result\n",
    "tests": [
      {
        "name": "Tool then answer",
        "case": {
          "kind": "tool",
          "value": 7,
          "max_steps": 3
        }
      },
      {
        "name": "Immediate answer",
        "case": {
          "kind": "immediate",
          "max_steps": 3
        }
      },
      {
        "name": "Turn limit",
        "case": {
          "kind": "limit",
          "value": 2,
          "max_steps": 2
        }
      },
      {
        "name": "Unknown tool",
        "case": {
          "kind": "unknown"
        }
      }
    ]
  }
];
