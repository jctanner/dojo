// Original design-pattern teaching examples; behavior is graded, not a required class hierarchy.
export const PATTERN_PROBLEMS = [
  {
    "slug": "patterns-vocabulary",
    "title": "Sort the Vocabulary",
    "goal": "Return a dictionary mapping these descriptions to the supplied categories: singleton \u2192 design pattern, injected dependency \u2192 design technique, diamond inheritance \u2192 inheritance shape, printed stars \u2192 loop exercise, hub and spokes \u2192 topology. This is a terminology check, not a universal rule for every use of these words.",
    "format": "python",
    "sourceExtension": "py",
    "category": "Build",
    "difficulty": "Easy",
    "concepts": [
      "vocabulary",
      "Singleton",
      "diamond"
    ],
    "description": "<p>Return a dictionary mapping these descriptions to the supplied categories: singleton \u2192 design pattern, injected dependency \u2192 design technique, diamond inheritance \u2192 inheritance shape, printed stars \u2192 loop exercise, hub and spokes \u2192 topology. This is a terminology check, not a universal rule for every use of these words.</p><p>Use ordinary synchronous Python: <code>def solve</code>, not <code>async def</code>. The supplied objects and functions are test fixtures; no real accounts, model calls, or network operations are involved.</p><p>Checks verify the stated behavior. There can be more than one good implementation; matching a class diagram is not the goal. Execution runs in the isolated browser Python runtime.</p>",
    "hints": [
      "A design pattern names a recurring design approach, not every diagram shape.",
      "Dependency injection is broader than the classic pattern catalog."
    ],
    "pythonCheck": "async def check(solve, case):\n    answers=solve()\n    for name, expected in case.items():\n        assert answers.get(name)==expected, f\"Revisit {name}: expected category {expected}.\"\n    return answers\n",
    "tests": [
      {
        "name": "Pattern or technique?",
        "case": {
          "singleton": "design pattern",
          "injected dependency": "design technique"
        }
      },
      {
        "name": "Shapes have other meanings",
        "case": {
          "diamond inheritance": "inheritance shape",
          "printed stars": "loop exercise",
          "hub and spokes": "topology"
        }
      }
    ]
  },
  {
    "slug": "patterns-injection",
    "title": "Use the Dependency You Were Given",
    "goal": "Return store.load(key). Call that supplied store exactly once, and let its result or exception pass through. Do not create another store or add a global singleton.",
    "format": "python",
    "sourceExtension": "py",
    "category": "Build",
    "difficulty": "Easy",
    "concepts": [
      "dependency injection",
      "test doubles",
      "coupling"
    ],
    "description": "<p>Return store.load(key). Call that supplied store exactly once, and let its result or exception pass through. Do not create another store or add a global singleton.</p><p>Use ordinary synchronous Python: <code>def solve</code>, not <code>async def</code>. The supplied objects and functions are test fixtures; no real accounts, model calls, or network operations are involved.</p><p>Checks verify the stated behavior. There can be more than one good implementation; matching a class diagram is not the goal. Execution runs in the isolated browser Python runtime.</p>",
    "hints": [
      "Injection means passing a dependency in. A framework is not required.",
      "A shared instance can be passed explicitly without a global access point."
    ],
    "pythonCheck": "async def check(solve, case):\n    calls=[]; marker=object(); error=ValueError(\"fixture failure\")\n    class Store:\n        def load(self,key):\n            calls.append(key)\n            if case[\"fail\"]: raise error\n            return marker\n    if case[\"fail\"]:\n        try: solve(Store(),\"job\")\n        except ValueError as got: assert got is error, \"Preserve the dependency's exception\"\n        else: raise AssertionError(\"Do not swallow failures\")\n    else: assert solve(Store(),\"job\") is marker, \"Return the dependency's result\"\n    assert calls==[\"job\"], \"Use exactly the supplied dependency\"\n    return {\"calls\":calls}\n",
    "tests": [
      {
        "name": "Injected implementation",
        "case": {
          "fail": false
        }
      },
      {
        "name": "Dependency failure",
        "case": {
          "fail": true
        }
      }
    ]
  },
  {
    "slug": "patterns-strategy",
    "title": "Swap an Algorithm Without Rewriting the Caller",
    "goal": "Return a new list sorted by the supplied score(item) function. Do not mutate the input or select a policy by name. Equal scores preserve input order.",
    "format": "python",
    "sourceExtension": "py",
    "category": "Build",
    "difficulty": "Easy",
    "concepts": [
      "Strategy",
      "functions as values"
    ],
    "description": "<p>Return a new list sorted by the supplied score(item) function. Do not mutate the input or select a policy by name. Equal scores preserve input order.</p><p>Use ordinary synchronous Python: <code>def solve</code>, not <code>async def</code>. The supplied objects and functions are test fixtures; no real accounts, model calls, or network operations are involved.</p><p>Checks verify the stated behavior. There can be more than one good implementation; matching a class diagram is not the goal. Execution runs in the isolated browser Python runtime.</p>",
    "hints": [
      "A callable can be a strategy; you do not need a class hierarchy.",
      "sorted returns a new list; list.sort mutates."
    ],
    "pythonCheck": "async def check(solve, case):\n    data=[{\"name\":\"a\",\"cost\":3},{\"name\":\"b\",\"cost\":1},{\"name\":\"c\",\"cost\":1}]\n    before=[dict(x) for x in data]\n    score=(lambda item:item[\"cost\"]) if case[\"policy\"]==\"cheap\" else (lambda item:-item[\"cost\"])\n    got=solve(data,score)\n    expected=[\"b\",\"c\",\"a\"] if case[\"policy\"]==\"cheap\" else [\"a\",\"b\",\"c\"]\n    assert [x[\"name\"] for x in got]==expected, \"Use the supplied policy and preserve ties\"\n    assert data==before and got is not data, \"Do not reorder the caller's list\"\n    return expected\n",
    "tests": [
      {
        "name": "Lower cost first",
        "case": {
          "policy": "cheap"
        }
      },
      {
        "name": "Higher cost first",
        "case": {
          "policy": "expensive"
        }
      }
    ]
  },
  {
    "slug": "patterns-factory",
    "title": "Create Through a Small Factory",
    "goal": "Look up kind in builders, call its zero-argument builder once, and return the new product. Raise ValueError for an unknown kind. Do not cache the product. This is a simple factory function, not the subclass-based Factory Method pattern.",
    "format": "python",
    "sourceExtension": "py",
    "category": "Build",
    "difficulty": "Easy",
    "concepts": [
      "simple factory",
      "construction",
      "lifetime"
    ],
    "description": "<p>Look up kind in builders, call its zero-argument builder once, and return the new product. Raise ValueError for an unknown kind. Do not cache the product. This is a simple factory function, not the subclass-based Factory Method pattern.</p><p>Use ordinary synchronous Python: <code>def solve</code>, not <code>async def</code>. The supplied objects and functions are test fixtures; no real accounts, model calls, or network operations are involved.</p><p>Checks verify the stated behavior. There can be more than one good implementation; matching a class diagram is not the goal. Execution runs in the isolated browser Python runtime.</p>",
    "hints": [
      "A factory decides how a product is constructed.",
      "A factory does not imply Singleton or caching."
    ],
    "pythonCheck": "async def check(solve, case):\n    calls=[]\n    def build():\n        calls.append(\"built\")\n        return {\"ready\":True}\n    if case[\"unknown\"]:\n        try: solve(\"missing\",{\"worker\":build})\n        except ValueError: pass\n        else: raise AssertionError(\"Unknown kinds need a clear ValueError\")\n        assert not calls\n    else:\n        a=solve(\"worker\",{\"worker\":build}); b=solve(\"worker\",{\"worker\":build})\n        assert a==b=={\"ready\":True} and a is not b, \"Return fresh products, not builders or shared state\"\n        assert calls==[\"built\",\"built\"]\n    return calls\n",
    "tests": [
      {
        "name": "Fresh products",
        "case": {
          "unknown": false
        }
      },
      {
        "name": "Unknown product",
        "case": {
          "unknown": true
        }
      }
    ]
  },
  {
    "slug": "patterns-builder",
    "title": "Build Independent Snapshots",
    "goal": "Return a Builder class. Builder().title(text).add(section) should chain. build() returns a dictionary with title and a fresh sections list; it raises ValueError until title is nonempty. Later builder edits must not change earlier builds, and separate builders must not share sections.",
    "format": "python",
    "sourceExtension": "py",
    "category": "Build",
    "difficulty": "Easy",
    "concepts": [
      "Builder",
      "snapshots",
      "mutable state"
    ],
    "description": "<p>Return a Builder class. Builder().title(text).add(section) should chain. build() returns a dictionary with title and a fresh sections list; it raises ValueError until title is nonempty. Later builder edits must not change earlier builds, and separate builders must not share sections.</p><p>Use ordinary synchronous Python: <code>def solve</code>, not <code>async def</code>. The supplied objects and functions are test fixtures; no real accounts, model calls, or network operations are involved.</p><p>Checks verify the stated behavior. There can be more than one good implementation; matching a class diagram is not the goal. Execution runs in the isolated browser Python runtime.</p>",
    "hints": [
      "Store mutable state on each instance, not the class.",
      "Use a plain constructor when step-by-step construction adds no value."
    ],
    "pythonCheck": "async def check(solve, case):\n    Builder=solve()\n    if case[\"mode\"]==\"snapshots\":\n        b=Builder().title(\"Guide\").add(\"Intro\"); first=b.build(); b.add(\"Examples\")\n        assert first=={\"title\":\"Guide\",\"sections\":[\"Intro\"]}, \"Build a snapshot, not an alias to mutable builder state\"\n        assert b.build()[\"sections\"]==[\"Intro\",\"Examples\"]\n        assert Builder().title(\"Other\").build()[\"sections\"]==[], \"Keep builder instances independent\"\n        return first\n    try: Builder().build()\n    except ValueError: return \"incomplete build rejected\"\n    raise AssertionError(\"Reject an incomplete build\")\n",
    "tests": [
      {
        "name": "Independent products",
        "case": {
          "mode": "snapshots"
        }
      },
      {
        "name": "Incomplete build",
        "case": {
          "mode": "missing"
        }
      }
    ]
  },
  {
    "slug": "patterns-adapter",
    "title": "Translate an Incompatible Interface",
    "goal": "Return a fetch(user_id) function. It calls client.lookup(user_id=user_id) and converts the returned user_id/display_name fields into id/name. Call the client once per fetch and preserve exceptions.",
    "format": "python",
    "sourceExtension": "py",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "Adapter",
      "interfaces",
      "translation"
    ],
    "description": "<p>Return a fetch(user_id) function. It calls client.lookup(user_id=user_id) and converts the returned user_id/display_name fields into id/name. Call the client once per fetch and preserve exceptions.</p><p>Use ordinary synchronous Python: <code>def solve</code>, not <code>async def</code>. The supplied objects and functions are test fixtures; no real accounts, model calls, or network operations are involved.</p><p>Checks verify the stated behavior. There can be more than one good implementation; matching a class diagram is not the goal. Execution runs in the isolated browser Python runtime.</p>",
    "hints": [
      "The consumer should not need to know lookup or display_name.",
      "An adapter changes the interface seen by its client."
    ],
    "pythonCheck": "async def check(solve, case):\n    calls=[]; error=LookupError(\"absent\")\n    class Client:\n        def lookup(self,*,user_id):\n            calls.append(user_id)\n            if case[\"fail\"]: raise error\n            return {\"user_id\":user_id,\"display_name\":\"Ada\",\"extra\":\"ignored\"}\n    fetch=solve(Client()); assert not calls, \"Adapt without doing work during construction\"\n    if case[\"fail\"]:\n        try: fetch(7)\n        except LookupError as got: assert got is error\n        else: raise AssertionError(\"Preserve client failures\")\n    else: assert fetch(7)=={\"id\":7,\"name\":\"Ada\"}, \"Translate both calling convention and result shape\"\n    assert calls==[7]\n    return calls\n",
    "tests": [
      {
        "name": "Interface translation",
        "case": {
          "fail": false
        }
      },
      {
        "name": "Original failure",
        "case": {
          "fail": true
        }
      }
    ]
  },
  {
    "slug": "patterns-facade",
    "title": "Offer One Operation Over Several Steps",
    "goal": "Return publish(key), which calls load(key), then render(the loaded value), then save(the rendered value), and returns the save result. Do no work until publish is called. Stop and propagate an error immediately.",
    "format": "python",
    "sourceExtension": "py",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "Facade",
      "orchestration",
      "simpler interface"
    ],
    "description": "<p>Return publish(key), which calls load(key), then render(the loaded value), then save(the rendered value), and returns the save result. Do no work until publish is called. Stop and propagate an error immediately.</p><p>Use ordinary synchronous Python: <code>def solve</code>, not <code>async def</code>. The supplied objects and functions are test fixtures; no real accounts, model calls, or network operations are involved.</p><p>Checks verify the stated behavior. There can be more than one good implementation; matching a class diagram is not the goal. Execution runs in the isolated browser Python runtime.</p>",
    "hints": [
      "The facade gives the client a convenient operation; it need not hide every underlying API.",
      "Keep ordering and failure behavior explicit."
    ],
    "pythonCheck": "async def check(solve, case):\n    events=[]; error=ValueError(\"render failed\")\n    def load(key): events.append((\"load\",key)); return \"raw\"\n    def render(value):\n        events.append((\"render\",value))\n        if case[\"fail\"]: raise error\n        return \"page\"\n    def save(value): events.append((\"save\",value)); return \"receipt\"\n    publish=solve(load,render,save); assert not events\n    if case[\"fail\"]:\n        try: publish(\"doc\")\n        except ValueError as got: assert got is error\n        else: raise AssertionError(\"Report rendering failure\")\n        assert events==[(\"load\",\"doc\"),(\"render\",\"raw\")], \"Do not save after rendering fails\"\n    else:\n        assert publish(\"doc\")==\"receipt\"\n        assert events==[(\"load\",\"doc\"),(\"render\",\"raw\"),(\"save\",\"page\")]\n    return events\n",
    "tests": [
      {
        "name": "Complete operation",
        "case": {
          "fail": false
        }
      },
      {
        "name": "Fail before saving",
        "case": {
          "fail": true
        }
      }
    ]
  },
  {
    "slug": "patterns-decorator",
    "title": "Wrap Behavior Without Changing Its Interface",
    "goal": "Return send_logged(message). Record start, call send(message), then record success and return its result. If send raises, record error and re-raise the same exception. The record callback accepts a string and is assumed not to fail.",
    "format": "python",
    "sourceExtension": "py",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "Decorator",
      "wrapping",
      "composition"
    ],
    "description": "<p>Return send_logged(message). Record start, call send(message), then record success and return its result. If send raises, record error and re-raise the same exception. The record callback accepts a string and is assumed not to fail.</p><p>Use ordinary synchronous Python: <code>def solve</code>, not <code>async def</code>. The supplied objects and functions are test fixtures; no real accounts, model calls, or network operations are involved.</p><p>Checks verify the stated behavior. There can be more than one good implementation; matching a class diagram is not the goal. Execution runs in the isolated browser Python runtime.</p>",
    "hints": [
      "A decorator adds behavior around the same operation.",
      "Python @ syntax can apply a wrapper, but the design idea does not depend on that syntax."
    ],
    "pythonCheck": "async def check(solve, case):\n    events=[]; error=ValueError(\"send failed\"); marker=object()\n    def send(message):\n        events.append((\"send\",message))\n        if case[\"fail\"]: raise error\n        return marker\n    wrapped=solve(send,lambda event:events.append(event)); assert not events\n    if case[\"fail\"]:\n        try: wrapped(\"hello\")\n        except ValueError as got: assert got is error\n        else: raise AssertionError(\"Do not swallow the original exception\")\n        assert events==[\"start\",(\"send\",\"hello\"),\"error\"]\n    else:\n        assert wrapped(\"hello\") is marker\n        assert events==[\"start\",(\"send\",\"hello\"),\"success\"]\n    return events\n",
    "tests": [
      {
        "name": "Same interface, added logging",
        "case": {
          "fail": false
        }
      },
      {
        "name": "Failure logging",
        "case": {
          "fail": true
        }
      }
    ]
  },
  {
    "slug": "patterns-proxy",
    "title": "Check Access Before Delegating",
    "goal": "Return get(key). On every call, evaluate allowed(key) first. If false, raise PermissionError and never call fetch. If true, return fetch(key). Do not cache permission decisions. This is a small access-control proxy fixture, not a complete authorization system.",
    "format": "python",
    "sourceExtension": "py",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "Proxy",
      "access control",
      "delegation"
    ],
    "description": "<p>Return get(key). On every call, evaluate allowed(key) first. If false, raise PermissionError and never call fetch. If true, return fetch(key). Do not cache permission decisions. This is a small access-control proxy fixture, not a complete authorization system.</p><p>Use ordinary synchronous Python: <code>def solve</code>, not <code>async def</code>. The supplied objects and functions are test fixtures; no real accounts, model calls, or network operations are involved.</p><p>Checks verify the stated behavior. There can be more than one good implementation; matching a class diagram is not the goal. Execution runs in the isolated browser Python runtime.</p>",
    "hints": [
      "A proxy controls access while presenting the same interface.",
      "Decorator and Proxy can look alike in code; their intent differs."
    ],
    "pythonCheck": "async def check(solve, case):\n    events=[]; permission=[True]\n    def allowed(key): events.append((\"check\",key)); return permission[0]\n    def fetch(key): events.append((\"fetch\",key)); return \"data\"\n    get=solve(fetch,allowed); assert not events\n    assert get(\"record\")==\"data\"\n    permission[0]=False\n    try: get(\"record\")\n    except PermissionError: pass\n    else: raise AssertionError(\"Recheck permissions and reject denied access\")\n    assert events==[(\"check\",\"record\"),(\"fetch\",\"record\"),(\"check\",\"record\")], \"Never fetch before checking\"\n    return events\n",
    "tests": [
      {
        "name": "Permission changes between calls",
        "case": {}
      }
    ]
  },
  {
    "slug": "patterns-observer",
    "title": "Subscribe, Notify, and Unsubscribe",
    "goal": "Return a Bus class with subscribe(callback), returning an idempotent unsubscribe function, and emit(event). Notify subscriptions in order using a snapshot taken at emit start. Unsubscribing during an emission affects only later emissions. Duplicate subscriptions are independent. For this exercise, callback exceptions propagate and stop that emission.",
    "format": "python",
    "sourceExtension": "py",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "Observer",
      "subscriptions",
      "lifetime"
    ],
    "description": "<p>Return a Bus class with subscribe(callback), returning an idempotent unsubscribe function, and emit(event). Notify subscriptions in order using a snapshot taken at emit start. Unsubscribing during an emission affects only later emissions. Duplicate subscriptions are independent. For this exercise, callback exceptions propagate and stop that emission.</p><p>Use ordinary synchronous Python: <code>def solve</code>, not <code>async def</code>. The supplied objects and functions are test fixtures; no real accounts, model calls, or network operations are involved.</p><p>Checks verify the stated behavior. There can be more than one good implementation; matching a class diagram is not the goal. Execution runs in the isolated browser Python runtime.</p>",
    "hints": [
      "Give each subscription its own token, even for the same callback.",
      "Observer does not dictate threading, retry behavior, or exception policy."
    ],
    "pythonCheck": "async def check(solve, case):\n    Bus=solve(); bus=Bus(); seen=[]\n    if case[\"mode\"]==\"unsubscribe\":\n        f=lambda event:seen.append(event)\n        off=bus.subscribe(f); bus.subscribe(f); bus.emit(\"one\"); off(); off(); bus.emit(\"two\")\n        assert seen==[\"one\",\"one\",\"two\"], \"Remove only that subscription, once\"\n        other=Bus(); other.emit(\"other\"); assert seen==[\"one\",\"one\",\"two\"]\n    elif case[\"mode\"]==\"snapshot\":\n        def first(event): seen.append((\"a\",event)); remove_second()\n        bus.subscribe(first); remove_second=bus.subscribe(lambda event:seen.append((\"b\",event)))\n        bus.emit(1); bus.emit(2)\n        assert seen==[(\"a\",1),(\"b\",1),(\"a\",2)], \"Use a subscription snapshot for each emission\"\n    else:\n        error=ValueError(\"observer failed\")\n        def fail(event): raise error\n        bus.subscribe(fail); bus.subscribe(lambda event:seen.append(event))\n        try: bus.emit(\"x\")\n        except ValueError as got: assert got is error\n        else: raise AssertionError(\"Follow the stated callback error policy\")\n        assert not seen\n    return seen\n",
    "tests": [
      {
        "name": "Subscription lifetime",
        "case": {
          "mode": "unsubscribe"
        }
      },
      {
        "name": "Removal during notification",
        "case": {
          "mode": "snapshot"
        }
      },
      {
        "name": "Explicit error policy",
        "case": {
          "mode": "errors"
        }
      }
    ]
  },
  {
    "slug": "patterns-command",
    "title": "Package an Action for Later",
    "goal": "Return a zero-argument command that calls send(recipient, message) only when invoked, returning its result. Creating the command must not send anything. Each invocation performs one send; this exercise does not promise undo or exactly-once delivery.",
    "format": "python",
    "sourceExtension": "py",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "Command",
      "deferred execution",
      "intent"
    ],
    "description": "<p>Return a zero-argument command that calls send(recipient, message) only when invoked, returning its result. Creating the command must not send anything. Each invocation performs one send; this exercise does not promise undo or exactly-once delivery.</p><p>Use ordinary synchronous Python: <code>def solve</code>, not <code>async def</code>. The supplied objects and functions are test fixtures; no real accounts, model calls, or network operations are involved.</p><p>Checks verify the stated behavior. There can be more than one good implementation; matching a class diagram is not the goal. Execution runs in the isolated browser Python runtime.</p>",
    "hints": [
      "A closure can be a command.",
      "Retries and undo need their own contracts; the name Command does not provide them."
    ],
    "pythonCheck": "async def check(solve, case):\n    calls=[]\n    def send(recipient,message): calls.append((recipient,message)); return len(calls)\n    command=solve(send,\"Ada\",\"hello\"); assert not calls, \"Construct intent without executing it\"\n    assert command()==1 and command()==2\n    assert calls==[(\"Ada\",\"hello\"),(\"Ada\",\"hello\")], \"One send per invocation\"\n    return calls\n",
    "tests": [
      {
        "name": "Deferred action and repeated execution",
        "case": {}
      }
    ]
  },
  {
    "slug": "patterns-state-machine",
    "title": "Make Allowed Transitions Explicit",
    "goal": "Return a Job class with a state attribute initially pending and handle(event) returning its new state. Allow pending/start\u2192running, pending/cancel\u2192cancelled, running/finish\u2192succeeded, running/fail\u2192failed, running/cancel\u2192cancelled. All other events raise ValueError without changing state. This is a state machine; the reading explains when the object-oriented State pattern is useful.",
    "format": "python",
    "sourceExtension": "py",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "state machine",
      "State",
      "transitions"
    ],
    "description": "<p>Return a Job class with a state attribute initially pending and handle(event) returning its new state. Allow pending/start\u2192running, pending/cancel\u2192cancelled, running/finish\u2192succeeded, running/fail\u2192failed, running/cancel\u2192cancelled. All other events raise ValueError without changing state. This is a state machine; the reading explains when the object-oriented State pattern is useful.</p><p>Use ordinary synchronous Python: <code>def solve</code>, not <code>async def</code>. The supplied objects and functions are test fixtures; no real accounts, model calls, or network operations are involved.</p><p>Checks verify the stated behavior. There can be more than one good implementation; matching a class diagram is not the goal. Execution runs in the isolated browser Python runtime.</p>",
    "hints": [
      "An event alone is not enough; look at current state too.",
      "A small transition table can be clearer than one class per state."
    ],
    "pythonCheck": "async def check(solve, case):\n    Job=solve()\n    for events,expected in [([\"start\",\"finish\"],\"succeeded\"),([\"start\",\"fail\"],\"failed\"),([\"cancel\"],\"cancelled\"),([\"start\",\"cancel\"],\"cancelled\")]:\n        job=Job()\n        for event in events: assert job.handle(event)==job.state\n        assert job.state==expected\n        before=job.state\n        try: job.handle(\"start\")\n        except ValueError: pass\n        else: raise AssertionError(\"Terminal states cannot restart\")\n        assert job.state==before\n    job=Job()\n    try: job.handle(\"finish\")\n    except ValueError: pass\n    else: raise AssertionError(\"Cannot finish before starting\")\n    assert job.state==\"pending\"\n    return \"legal transitions accepted; illegal transitions preserve state\"\n",
    "tests": [
      {
        "name": "Legal paths and rejected transitions",
        "case": {}
      }
    ]
  },
  {
    "slug": "patterns-composite",
    "title": "Treat Leaves and Groups Uniformly",
    "goal": "Return (File, Folder) classes. File(size).total() returns size. Folder(children).total() sums child.total() for every child, allowing nested folders and any other object with total(). Copy the children container at construction; empty folders total zero.",
    "format": "python",
    "sourceExtension": "py",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "Composite",
      "trees",
      "polymorphism"
    ],
    "description": "<p>Return (File, Folder) classes. File(size).total() returns size. Folder(children).total() sums child.total() for every child, allowing nested folders and any other object with total(). Copy the children container at construction; empty folders total zero.</p><p>Use ordinary synchronous Python: <code>def solve</code>, not <code>async def</code>. The supplied objects and functions are test fixtures; no real accounts, model calls, or network operations are involved.</p><p>Checks verify the stated behavior. There can be more than one good implementation; matching a class diagram is not the goal. Execution runs in the isolated browser Python runtime.</p>",
    "hints": [
      "Call total rather than inspecting concrete child types.",
      "This is an object tree, not a multiple-inheritance diamond."
    ],
    "pythonCheck": "async def check(solve, case):\n    File,Folder=solve()\n    class External:\n        def total(self): return 7\n    children=[File(2),Folder([File(3),External()])]; tree=Folder(children)\n    children.append(File(99))\n    assert tree.total()==12, \"Use the shared operation for leaves and nested groups\"\n    assert Folder([]).total()==0\n    return tree.total()\n",
    "tests": [
      {
        "name": "Nested groups and another compatible leaf",
        "case": {}
      }
    ]
  },
  {
    "slug": "patterns-capstone",
    "title": "Combine Only the Pieces You Need",
    "goal": "Implement solve(client, ids, score, record): adapt client.lookup(user_id=...) rows into id/name dictionaries, rank them using the supplied score, then record the final count exactly once and return the ranked list. Do not mutate ids. If lookup or scoring raises, propagate the error and do not record success. Empty input records 0.",
    "format": "python",
    "sourceExtension": "py",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "Adapter",
      "Strategy",
      "composition",
      "tradeoffs"
    ],
    "description": "<p>Implement solve(client, ids, score, record): adapt client.lookup(user_id=...) rows into id/name dictionaries, rank them using the supplied score, then record the final count exactly once and return the ranked list. Do not mutate ids. If lookup or scoring raises, propagate the error and do not record success. Empty input records 0.</p><p>Use ordinary synchronous Python: <code>def solve</code>, not <code>async def</code>. The supplied objects and functions are test fixtures; no real accounts, model calls, or network operations are involved.</p><p>Checks verify the stated behavior. There can be more than one good implementation; matching a class diagram is not the goal. Execution runs in the isolated browser Python runtime.</p>",
    "hints": [
      "A few functions can express these patterns without a framework.",
      "Preserve failure ordering instead of adding layers for their own sake."
    ],
    "pythonCheck": "async def check(solve, case):\n    calls=[]; records=[]; error=ValueError(\"fixture failure\")\n    class Client:\n        def lookup(self,*,user_id):\n            calls.append(user_id)\n            if case[\"mode\"]==\"lookup-error\": raise error\n            return {\"user_id\":user_id,\"display_name\":{1:\"Zoe\",2:\"Ada\"}[user_id]}\n    def score(row):\n        if case[\"mode\"]==\"score-error\": raise error\n        return row[\"name\"]\n    ids=[] if case[\"mode\"]==\"empty\" else [1,2]; before=list(ids)\n    if case[\"mode\"].endswith(\"error\"):\n        try: solve(Client(),ids,score,records.append)\n        except ValueError as got: assert got is error\n        else: raise AssertionError(\"Preserve failures\")\n        assert records==[], \"Do not record a failed operation as complete\"\n    else:\n        result=solve(Client(),ids,score,records.append)\n        expected=[] if not ids else [{\"id\":2,\"name\":\"Ada\"},{\"id\":1,\"name\":\"Zoe\"}]\n        assert result==expected and records==[len(ids)], \"Adapt, rank, then record completion\"\n        assert calls==ids\n    assert ids==before\n    return {\"lookups\":calls,\"records\":records}\n",
    "tests": [
      {
        "name": "Composed behavior",
        "case": {
          "mode": "success"
        }
      },
      {
        "name": "Empty input",
        "case": {
          "mode": "empty"
        }
      },
      {
        "name": "Lookup failure",
        "case": {
          "mode": "lookup-error"
        }
      },
      {
        "name": "Scoring failure",
        "case": {
          "mode": "score-error"
        }
      }
    ]
  }
];
