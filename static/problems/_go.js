// Go basics exercises: behavior checks run in the isolated browser interpreter.
export const GO_PROBLEMS = [
  {
    "slug": "go-functions",
    "title": "Choose a Worker Count",
    "goal": "Return requested when it is positive; otherwise return the default of 4.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Easy",
    "concepts": [
      "types",
      "functions",
      "if"
    ],
    "description": "<p>Return requested when it is positive; otherwise return the default of 4.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "An int has zero value 0.",
      "Use if and explicit return statements."
    ],
    "tests": [
      {
        "name": "Positive count",
        "code": "package main\nfunc Check() string { if Workers(3)!=3 || Workers(1)!=1 {return \"Preserve positive counts\"};return \"\" }"
      },
      {
        "name": "Zero and negative",
        "code": "package main\nfunc Check() string { if Workers(0)!=4 || Workers(-2)!=4 {return \"Default nonpositive counts to 4\"};return \"\" }"
      }
    ]
  },
  {
    "slug": "go-slices",
    "title": "Keep Pending Steps",
    "goal": "Return a fresh slice containing only pending step names in input order; do not modify the input slice.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Easy",
    "concepts": [
      "slices",
      "range",
      "append"
    ],
    "description": "<p>Return a fresh slice containing only pending step names in input order; do not modify the input slice.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "Range yields an index and value. Use _ when the index is unused.",
      "append returns the updated slice."
    ],
    "tests": [
      {
        "name": "Mixed steps",
        "code": "package main\nfunc Check() string { in:=[]Step{{\"a\",false},{\"b\",true},{\"c\",false}}; got:=Pending(in); if len(got)!=2 || got[0]!=\"a\" || got[1]!=\"c\" || in[0].Done {return \"Filter without changing order or input\"};return \"\" }"
      },
      {
        "name": "Empty and completed",
        "code": "package main\nfunc Check() string {if len(Pending(nil))!=0 || len(Pending([]Step{{\"done\",true}}))!=0 {return \"No pending steps\"};return \"\"}"
      }
    ]
  },
  {
    "slug": "go-maps",
    "title": "Copy Workflow Variables",
    "goal": "Return a new map containing base plus overrides; overrides win, and neither input map may change. Values are strings, so this exercise needs only a shallow copy.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Easy",
    "concepts": [
      "maps",
      "make",
      "ownership"
    ],
    "description": "<p>Return a new map containing base plus overrides; overrides win, and neither input map may change. Values are strings, so this exercise needs only a shallow copy.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "Reading a nil map is safe; writing one panics.",
      "A map assignment shares storage; use make and copy entries."
    ],
    "tests": [
      {
        "name": "Overrides and ownership",
        "code": "package main\nfunc Check() string {b:=map[string]string{\"x\":\"old\",\"y\":\"keep\"};o:=map[string]string{\"x\":\"new\"};r:=Merge(b,o);if r[\"x\"]!=\"new\" || r[\"y\"]!=\"keep\" {return \"Merge both maps\"};r[\"x\"]=\"changed\";if b[\"x\"]!=\"old\" || o[\"x\"]!=\"new\" {return \"Allocate a separate map\"};return \"\"}"
      },
      {
        "name": "Nil maps",
        "code": "package main\nfunc Check() string {r:=Merge(nil,nil);if r==nil {return \"Return an initialized map\"};r[\"a\"]=\"b\";return \"\"}"
      }
    ]
  },
  {
    "slug": "go-assertions",
    "title": "Read a Typed Parameter",
    "goal": "Return a string parameter and true only when the key exists and contains a string. An empty string is valid; missing or differently typed values return empty string and false.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Easy",
    "concepts": [
      "any",
      "type assertions",
      "comma ok"
    ],
    "description": "<p>Return a string parameter and true only when the key exists and contains a string. An empty string is valid; missing or differently typed values return empty string and false.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "any is an alias for interface{}.",
      "Use v, ok := value.(string), not an unchecked assertion."
    ],
    "tests": [
      {
        "name": "Strings including empty",
        "code": "package main\nfunc Check() string {v,ok:=Text(map[string]any{\"name\":\"build\"},\"name\");if !ok || v!=\"build\" {return \"Read strings\"};_,ok=Text(map[string]any{\"name\":\"\"},\"name\");if !ok {return \"Empty string is still a string\"};return \"\"}"
      },
      {
        "name": "Missing and wrong type",
        "code": "package main\nfunc Check() string {for _,m:=range []map[string]any{nil,{\"name\":42},{\"name\":nil}} {v,ok:=Text(m,\"name\");if ok || v!=\"\" {return \"Reject missing or nonstring values without panicking\"}};return \"\"}"
      }
    ]
  },
  {
    "slug": "go-structs",
    "title": "Decode a Step Record",
    "goal": "Decode JSON into Step and return decoding errors. Use the step_name and max_attempts JSON field names.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Easy",
    "concepts": [
      "structs",
      "exported fields",
      "JSON tags"
    ],
    "description": "<p>Decode JSON into Step and return decoding errors. Use the step_name and max_attempts JSON field names.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "Only exported fields are decoded.",
      "Unmarshal needs a pointer to the destination."
    ],
    "tests": [
      {
        "name": "Tagged fields",
        "code": "package main\nfunc Check() string {s,e:=Decode([]byte(`{\"step_name\":\"build\",\"max_attempts\":3}`));if e!=nil || s.Name!=\"build\" || s.Attempts!=3 {return \"Decode both tagged fields\"};return \"\"}"
      },
      {
        "name": "Malformed data",
        "code": "package main\nfunc Check() string {_,e:=Decode([]byte(`{\"max_attempts\":\"many\"}`));if e==nil {return \"Propagate decoding errors\"};return \"\"}"
      }
    ]
  },
  {
    "slug": "go-pointers",
    "title": "Update a Result in Place",
    "goal": "Implement Complete so it changes this Result to Done=true and sets Output. Keep the pointer receiver.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Easy",
    "concepts": [
      "methods",
      "pointer receivers",
      "zero values"
    ],
    "description": "<p>Implement Complete so it changes this Result to Done=true and sets Output. Keep the pointer receiver.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "Reassigning r only changes the local pointer.",
      "Assign fields through r."
    ],
    "tests": [
      {
        "name": "Caller sees changes",
        "code": "package main\nfunc Check() string {var r Result;r.Complete(\"ok\");if !r.Done || r.Output!=\"ok\" {return \"Mutate the pointed-to result\"};return \"\"}"
      },
      {
        "name": "Overwrite output",
        "code": "package main\nfunc Check() string {r:=Result{true,\"old\"};r.Complete(\"\");if !r.Done || r.Output!=\"\" {return \"Replace even with empty output\"};return \"\"}"
      }
    ]
  },
  {
    "slug": "go-errors",
    "title": "Preserve the Error Cause",
    "goal": "Wrap a non-nil cause with step name context using %w; return nil for a nil cause. Callers must still detect the original cause with errors.Is.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "errors",
      "wrapping",
      "multiple returns"
    ],
    "description": "<p>Wrap a non-nil cause with step name context using %w; return nil for a nil cause. Callers must still detect the original cause with errors.Is.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "%v formats an error; %w wraps it.",
      "Use errors.Is rather than matching error text."
    ],
    "tests": [
      {
        "name": "Wrapped cause",
        "code": "package main\nimport (\"errors\";\"strings\")\nfunc Check() string {cause:=errors.New(\"missing\");e:=StepError(\"build\",cause);if !errors.Is(e,cause) || !strings.Contains(e.Error(),\"build\") {return \"Keep context and preserve the cause\"};return \"\"}"
      },
      {
        "name": "Success remains success",
        "code": "package main\nfunc Check() string {if StepError(\"build\",nil)!=nil {return \"Do not invent an error\"};return \"\"}"
      }
    ]
  },
  {
    "slug": "go-defer",
    "title": "Release a Resource on Every Return",
    "goal": "Call work once, return its error unchanged, and call release exactly once after work, including on an error return.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "defer",
      "cleanup",
      "error propagation"
    ],
    "description": "<p>Call work once, return its error unchanged, and call release exactly once after work, including on an error return.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "Register defer before calling work.",
      "Deferred calls run when the surrounding function returns."
    ],
    "tests": [
      {
        "name": "Success cleanup",
        "code": "package main\nfunc Check() string {order:=\"\";e:=WithResource(func()error{order+=\"work\";return nil},func(){order+=\"release\"});if e!=nil || order!=\"workrelease\" {return \"Work then cleanup exactly once\"};return \"\"}"
      },
      {
        "name": "Error cleanup",
        "code": "package main\nimport \"errors\"\nfunc Check() string {cause:=errors.New(\"failed\");released:=0;e:=WithResource(func()error{return cause},func(){released++});if e!=cause || released!=1 {return \"Release even when work fails\"};return \"\"}"
      }
    ]
  },
  {
    "slug": "go-interfaces",
    "title": "Call Through an Executor Interface",
    "goal": "Call Execute exactly once with the supplied input and return both its result and error unchanged. The fixture supplies an implementation; do not construct one yourself.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "interfaces",
      "implicit implementation",
      "test doubles"
    ],
    "description": "<p>Call Execute exactly once with the supplied input and return both its result and error unchanged. The fixture supplies an implementation; do not construct one yourself.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "An interface describes behavior, not fields.",
      "Types satisfy interfaces implicitly through their method sets."
    ],
    "tests": [
      {
        "name": "Successful fake",
        "code": "package main\ntype Fake struct { Calls int; Input string };func(f *Fake) Execute(s string)(string,error){f.Calls++;f.Input=s;return \"done:\"+s,nil};func Check()string{f:=&Fake{};v,e:=Run(f,\"build\");if e!=nil || v!=\"done:build\" || f.Calls!=1 || f.Input!=\"build\" {return \"Delegate once through the interface\"};return \"\"}"
      },
      {
        "name": "Failure fake",
        "code": "package main\nimport \"errors\"\ntype Failing struct{};var cause=errors.New(\"failed\");func(f Failing) Execute(s string)(string,error){return \"partial\",cause};func Check()string{v,e:=Run(Failing{},\"x\");if v!=\"partial\" || e!=cause {return \"Preserve both returns\"};return \"\"}"
      }
    ]
  },
  {
    "slug": "go-context",
    "title": "Wait for Work or Cancellation",
    "goal": "Use select to return a received string, or ctx.Err() if cancelled. A closed input channel returns empty string and nil. Do not busy-wait.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "context",
      "select",
      "channels"
    ],
    "description": "<p>Use select to return a received string, or ctx.Err() if cancelled. A closed input channel returns empty string and nil. Do not busy-wait.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "A receive-only channel is written <-chan T.",
      "ctx.Done() closes on cancellation; select can wait on either channel."
    ],
    "tests": [
      {
        "name": "Ready input",
        "code": "package main\nimport \"context\"\nfunc Check()string{ch:=make(chan string,1);ch<-\"ready\";v,e:=Await(context.Background(),ch);if e!=nil || v!=\"ready\" {return \"Receive input\"};close(ch);v,e=Await(context.Background(),ch);if e!=nil || v!=\"\" {return \"Handle closed input\"};return \"\"}"
      },
      {
        "name": "Cancellation",
        "code": "package main\nimport \"context\"\nfunc Check()string{ctx,cancel:=context.WithCancel(context.Background());cancel();_,e:=Await(ctx,make(chan string));if e!=context.Canceled {return \"Return the cancellation cause\"};return \"\"}"
      }
    ]
  },
  {
    "slug": "go-channels",
    "title": "Collect Worker Results",
    "goal": "Launch one goroutine per input; each calls work once. Collect one result per input and return results in input order. Do not leave sends blocked when returning.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "goroutines",
      "channels",
      "ownership"
    ],
    "description": "<p>Launch one goroutine per input; each calls work once. Collect one result per input and return results in input order. Do not leave sends blocked when returning.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "Send an index with each result to reconstruct order.",
      "This small exercise is unbounded fan-out; production code must limit concurrency."
    ],
    "tests": [
      {
        "name": "Concurrent barrier and order",
        "code": "package main\nfunc Check()string{started:=make(chan int,3);release:=make(chan bool);go func(){for i:=0;i<3;i++{<-started};close(release)}();r:=Parallel([]int{3,1,2},func(v int)int{started<-v;<-release;return v*2});if len(r)!=3 || r[0]!=6 || r[1]!=2 || r[2]!=4 {return \"Overlap work but preserve input order\"};return \"\"}"
      },
      {
        "name": "Empty input",
        "code": "package main\nfunc Check()string{r:=Parallel(nil,func(v int)int{panic(\"unexpected work\")});if len(r)!=0 {return \"No workers for no inputs\"};return \"\"}"
      }
    ]
  },
  {
    "slug": "go-mutex",
    "title": "Guard Shared State",
    "goal": "Increment the Counter under its mutex. Concurrent Add calls must preserve every update. The supplied pause callback runs between reading and writing to expose missing synchronization.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "sync.Mutex",
      "shared state",
      "races"
    ],
    "description": "<p>Increment the Counter under its mutex. Concurrent Add calls must preserve every update. The supplied pause callback runs between reading and writing to expose missing synchronization.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "Lock the entire read-modify-write sequence.",
      "A mutex must not be copied after use; use a pointer receiver."
    ],
    "tests": [
      {
        "name": "Concurrent increments",
        "code": "package main\nimport \"sync\"\nimport \"time\"\nfunc Check()string{var c Counter;var wg sync.WaitGroup;for i:=0;i<8;i++{wg.Add(1);go func(){defer wg.Done();c.Add(func(){<-time.After(time.Millisecond)})}()};wg.Wait();if c.Value!=8 {return \"Hold the lock across the read-modify-write\"};return \"\"}"
      },
      {
        "name": "Repeated calls",
        "code": "package main\nfunc Check()string{var c Counter;c.Add(func(){});c.Add(func(){});if c.Value!=2 {return \"Increment each time and release the lock\"};return \"\"}"
      }
    ]
  },
  {
    "slug": "go-validation",
    "title": "Validate Before Execution",
    "goal": "Reject empty or whitespace-only names and duplicate names. Compare trimmed names; return nil for an empty list or distinct nonempty names. Do not modify the inputs.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "validation",
      "table-driven cases",
      "maps"
    ],
    "description": "<p>Reject empty or whitespace-only names and duplicate names. Compare trimmed names; return nil for an empty list or distinct nonempty names. Do not modify the inputs.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "Normalize before checking the seen map.",
      "Test both failures and valid boundary cases."
    ],
    "tests": [
      {
        "name": "Invalid table",
        "code": "package main\nfunc Check()string{cases:=[][]string{{\"\"},{\"  \"},{\"a\",\"a\"},{\" a \",\"a\"}};for _,names:=range cases {if Validate(names)==nil {return \"Reject blank and duplicate normalized names\"}};return \"\"}"
      },
      {
        "name": "Valid table",
        "code": "package main\nfunc Check()string{cases:=[][]string{nil,{\"a\"},{\"a\",\"b\"}};for _,names:=range cases {if Validate(names)!=nil {return \"Accept distinct nonempty names\"}};return \"\"}"
      }
    ]
  },
  {
    "slug": "go-core-capstone",
    "title": "Execute and Save a Step",
    "goal": "Check context cancellation before starting. Execute once. If execution fails, wrap its error with the step name and do not save. Otherwise save once, propagate any save error, and return the output only on full success.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "interfaces",
      "context",
      "errors",
      "state boundary"
    ],
    "description": "<p>Check context cancellation before starting. Execute once. If execution fails, wrap its error with the step name and do not save. Otherwise save once, propagate any save error, and return the output only on full success.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "Keep execution and persistence failures separate.",
      "These small interfaces are teaching fixtures, not exact Markov APIs."
    ],
    "tests": [
      {
        "name": "Success and saved fields",
        "code": "package main\nimport \"context\"\ntype E struct{Calls int};func(e *E)Execute(ctx context.Context)(string,error){e.Calls++;return \"output\",nil};type S struct{Calls int;Name,Value string};func(s *S)Save(ctx context.Context,n,v string)error{s.Calls++;s.Name=n;s.Value=v;return nil};func Check()string{e:=&E{};s:=&S{};v,err:=RunStep(context.Background(),\"build\",e,s);if err!=nil || v!=\"output\" || e.Calls!=1 || s.Calls!=1 || s.Name!=\"build\" || s.Value!=\"output\" {return \"Execute and save exactly once with correct fields\"};return \"\"}"
      },
      {
        "name": "Failure and cancellation boundaries",
        "code": "package main\nimport \"context\"\nimport (\"errors\";\"strings\")\nvar cause=errors.New(\"failed\");type E struct{Fail bool;Calls int};func(e *E)Execute(ctx context.Context)(string,error){e.Calls++;if e.Fail{return \"\",cause};return \"out\",nil};type S struct{Calls int};func(s *S)Save(ctx context.Context,n,v string)error{s.Calls++;return cause};func Check()string{e:=&E{Fail:true};s:=&S{};v,err:=RunStep(context.Background(),\"build\",e,s);if v!=\"\" || !errors.Is(err,cause) || !strings.Contains(err.Error(),\"build\") || s.Calls!=0 {return \"Wrap execution failure; skip save\"};e.Fail=false;v,err=RunStep(context.Background(),\"build\",e,s);if v!=\"\" || err!=cause || s.Calls!=1 {return \"Propagate save failure\"};ctx,cancel:=context.WithCancel(context.Background());cancel();before:=e.Calls;_,err=RunStep(ctx,\"build\",e,s);if err!=context.Canceled || e.Calls!=before || s.Calls!=1 {return \"Cancelled work must not start\"};return \"\"}"
      }
    ]
  }
];
