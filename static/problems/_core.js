// Markov core exercises use pinned source contracts and explicit reduced fixtures.
export const CORE_PROBLEMS = [
  {
    "slug": "core-params",
    "title": "Validate the text_join Contract",
    "goal": "Implement Decode for the course primitive: items must be a non-nil []any containing only strings (empty list allowed). separator defaults to one space when absent and must be a string when present. Preserve whitespace and allow an explicitly empty separator. Return an error on invalid input; never mutate params.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "executor parameters",
      "validation",
      "YAML values"
    ],
    "description": "<p>Implement Decode for the course primitive: items must be a non-nil []any containing only strings (empty list allowed). separator defaults to one space when absent and must be a string when present. Preserve whitespace and allow an explicitly empty separator. Return an error on invalid input; never mutate params.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "Use comma-ok for values and map-key presence.",
      "Do not stringify invalid input or trim valid strings."
    ],
    "tests": [
      {
        "name": "Defaults and explicit empty",
        "code": "package main\nfunc Check()string{for _,sep:=range []string{\" \",\"\"} {p:=map[string]any{\"items\":[]any{\" a\",\"b \"}};if sep==\"\"{p[\"separator\"]=\"\"};v,s,e:=Decode(p);if e!=nil || len(v)!=2 || v[0]!=\" a\" || v[1]!=\"b \" || s!=sep {return \"Preserve strings and distinguish absent from empty separator\"}};v,_,e:=Decode(map[string]any{\"items\":[]any{}});if e!=nil || len(v)!=0 {return \"Empty list is valid\"};return \"\"}"
      },
      {
        "name": "Invalid table",
        "code": "package main\nfunc Check()string{cases:=[]map[string]any{nil,{\"items\":nil},{\"items\":\"a\"},{\"items\":[]any{\"a\",2}},{\"items\":[]any{\"a\"},\"separator\":false}};for _,p:=range cases{if _,_,e:=Decode(p);e==nil{return \"Reject missing, wrongly typed, or mixed parameters\"}};return \"\"}"
      }
    ]
  },
  {
    "slug": "core-executor",
    "title": "Implement the Actual Executor Signature",
    "goal": "Implement TextJoin.Execute(context.Context, map[string]any) (*Result, error). Check cancellation first, call the supplied Decode helper, and return Output with text and count. Return errors through the second result, with a nil Result on failure. This matches Markov\u2019s Executor and Result shapes.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "Executor",
      "context",
      "Result.Output"
    ],
    "description": "<p>Implement TextJoin.Execute(context.Context, map[string]any) (*Result, error). Check cancellation first, call the supplied Decode helper, and return Output with text and count. Return errors through the second result, with a nil Result on failure. This matches Markov\u2019s Executor and Result shapes.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "Return nil, err on failure.",
      "Do not set only Result.Error and return a nil Go error."
    ],
    "tests": [
      {
        "name": "Output and empty input",
        "code": "package main\nimport \"context\"\nfunc Check()string{ex:=&TextJoin{};r,e:=ex.Execute(context.Background(),map[string]any{\"items\":[]any{\"a\",\"b\"},\"separator\":\"/\"});if e!=nil || r==nil || r.Output[\"text\"]!=\"a/b\" || r.Output[\"count\"]!=2 {return \"Produce the public output contract\"};r,e=ex.Execute(context.Background(),map[string]any{\"items\":[]any{}});if e!=nil || r.Output[\"text\"]!=\"\" || r.Output[\"count\"]!=0 {return \"Handle empty input\"};return \"\"}"
      },
      {
        "name": "Error channel and cancellation",
        "code": "package main\nimport \"context\"\nfunc Check()string{ex:=&TextJoin{};r,e:=ex.Execute(context.Background(),nil);if e==nil || r!=nil{return \"Return validation errors, not only Result.Error\"};ctx,cancel:=context.WithCancel(context.Background());cancel();r,e=ex.Execute(ctx,nil);if e!=context.Canceled || r!=nil{return \"Cancellation takes precedence over decoding\"};return \"\"}"
      }
    ]
  },
  {
    "slug": "core-regression",
    "title": "Write a Regression That Catches the Bug",
    "goal": "Write Verify(run) to test the supplied text_join-like function. It must accept a correct implementation, and return an error for implementations that mishandle an explicit empty separator or silently accept a non-string item. Use separate valid/invalid probes; do not reject every implementation.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "regression tests",
      "negative tests",
      "behavior probes"
    ],
    "description": "<p>Write Verify(run) to test the supplied text_join-like function. It must accept a correct implementation, and return an error for implementations that mishandle an explicit empty separator or silently accept a non-string item. Use separate valid/invalid probes; do not reject every implementation.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "First assert the exact successful output.",
      "Then pass invalid data and require a non-nil error. This is the same idea as a native regression test."
    ],
    "tests": [
      {
        "name": "Correct implementation",
        "code": "package main\nimport \"fmt\"\nfunc Check()string{calls:=0;e:=Verify(func(p map[string]any)(string,error){calls++;items:=p[\"items\"].([]any);out:=\"\";for _,v:=range items{s,ok:=v.(string);if !ok{return \"\",fmt.Errorf(\"invalid item\")};out+=s};return out,nil});if e!=nil || calls<2{return \"Accept the correct implementation and exercise both paths\"};return \"\"}"
      },
      {
        "name": "Mutated implementations",
        "code": "package main\nimport \"fmt\"\nfunc Check()string{badEmpty:=func(p map[string]any)(string,error){if _,ok:=p[\"items\"].([]any)[1].(string);!ok{return \"\",fmt.Errorf(\"invalid\")};return \"a b\",nil};badType:=func(p map[string]any)(string,error){return \"ab\",nil};if Verify(badEmpty)==nil || Verify(badType)==nil{return \"Catch both independent regressions\"};return \"\"}"
      }
    ]
  },
  {
    "slug": "core-defaults",
    "title": "Resolve Custom-Type Parameters",
    "goal": "Merge four scalar parameter layers in Markov order: job, defaults, type params, step params. Later layers win, including false, zero, and empty string. Allocate a fresh map. This exercise excludes the special headers merge.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "ResolveStepType",
      "precedence",
      "ownership"
    ],
    "description": "<p>Merge four scalar parameter layers in Markov order: job, defaults, type params, step params. Later layers win, including false, zero, and empty string. Allocate a fresh map. This exercise excludes the special headers merge.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "A zero value can be an intentional override.",
      "The real parser also merges headers; do not replace it with this reduced helper."
    ],
    "tests": [
      {
        "name": "All layers and zero values",
        "code": "package main\nfunc Check()string{r:=Resolve(map[string]any{\"x\":\"job\",\"a\":1},map[string]any{\"x\":\"default\",\"b\":2},map[string]any{\"x\":\"type\",\"c\":3},map[string]any{\"x\":\"\",\"enabled\":false,\"count\":0});if r[\"x\"]!=\"\" || r[\"a\"]!=1 || r[\"b\"]!=2 || r[\"c\"]!=3 || r[\"enabled\"]!=false || r[\"count\"]!=0{return \"Use exact precedence, not truthiness\"};return \"\"}"
      },
      {
        "name": "Isolate maps",
        "code": "package main\nfunc Check()string{d:=map[string]any{\"x\":\"default\"};r:=Resolve(nil,d,nil,nil);r[\"x\"]=\"changed\";if d[\"x\"]!=\"default\" || Resolve(nil,nil,nil,nil)==nil{return \"Allocate independent map storage\"};return \"\"}"
      }
    ]
  },
  {
    "slug": "core-limits",
    "title": "Preserve Explicit Unlimited Output",
    "goal": "Choose the first explicitly set limit in step, type, file, engine order; otherwise use fallback. Set=true with Bytes=0 means unlimited and must win over lower layers.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "output limits",
      "presence flags",
      "precedence"
    ],
    "description": "<p>Choose the first explicitly set limit in step, type, file, engine order; otherwise use fallback. Set=true with Bytes=0 means unlimited and must win over lower layers.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "Inspect Set, not Bytes > 0.",
      "This mirrors Engine.outputLimit without needing an Engine instance."
    ],
    "tests": [
      {
        "name": "Most specific explicit setting",
        "code": "package main\nfunc Check()string{if Limit(Size{true,7},Size{true,8},Size{true,9},Size{true,10},11)!=7{return \"Step wins\"};if Limit(Size{},Size{},Size{true,9},Size{true,10},11)!=9{return \"File wins over engine\"};if Limit(Size{},Size{},Size{},Size{},11)!=11{return \"Use fallback only when unset\"};return \"\"}"
      },
      {
        "name": "Explicit zero",
        "code": "package main\nfunc Check()string{if Limit(Size{true,0},Size{true,8},Size{},Size{},11)!=0{return \"Zero is unlimited, not missing\"};return \"\"}"
      }
    ]
  },
  {
    "slug": "core-result",
    "title": "Respect the Engine Error Channel",
    "goal": "Extract Output from a non-nil Result. Preserve a returned execution error and skip checkOutput in that case. Otherwise call checkOutput even for nil output and return its error. Do not use Result.Error as a substitute: this exercise follows the inspected engine call site, before failed_when and ignore_errors.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "executor errors",
      "output validation",
      "engine order"
    ],
    "description": "<p>Extract Output from a non-nil Result. Preserve a returned execution error and skip checkOutput in that case. Otherwise call checkOutput even for nil output and return its error. Do not use Result.Error as a substitute: this exercise follows the inspected engine call site, before failed_when and ignore_errors.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "Read the real call site instead of guessing from a struct field name.",
      "Later engine branches drop over-limit output and apply failure policy; those are outside this helper."
    ],
    "tests": [
      {
        "name": "Execution error wins",
        "code": "package main\nimport \"errors\"\nfunc Check()string{cause:=errors.New(\"execute\");calls:=0;o,e:=Finish(&Result{Output:map[string]any{\"partial\":true}},cause,func(m map[string]any)error{calls++;return nil});if e!=cause || calls!=0 || o[\"partial\"]!=true{return \"Preserve execution failure and partial output\"};return \"\"}"
      },
      {
        "name": "Validate successful output",
        "code": "package main\nimport \"errors\"\nfunc Check()string{cause:=errors.New(\"over limit\");calls:=0;_,e:=Finish(nil,nil,func(m map[string]any)error{calls++;if m!=nil{panic(\"expected nil\")};return cause});if e!=cause || calls!=1{return \"Check even nil output\"};_,e=Finish(&Result{Error:cause},nil,func(m map[string]any)error{return nil});if e!=nil{return \"This engine uses the returned Go error, not Result.Error\"};return \"\"}"
      }
    ]
  },
  {
    "slug": "core-resume",
    "title": "Restore a Completed Register",
    "goal": "For an ordinary executor step, return true (skip execution) only when status is completed. If completed and both register and outputJSON are nonempty, decode outputJSON and restore that register into vars. Propagate corrupt JSON as an error in this exercise. Incomplete steps do not alter vars. This excludes set_fact, gate, force, source checks, and secret masking.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "resume",
      "state records",
      "register"
    ],
    "description": "<p>For an ordinary executor step, return true (skip execution) only when status is completed. If completed and both register and outputJSON are nonempty, decode outputJSON and restore that register into vars. Propagate corrupt JSON as an error in this exercise. Incomplete steps do not alter vars. This excludes set_fact, gate, force, source checks, and secret masking.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "Completion is a state status, not the mere presence of output.",
      "The native lab tests resume through the real engine rather than treating this helper as its complete policy."
    ],
    "tests": [
      {
        "name": "Completed restore",
        "code": "package main\nfunc Check()string{vars:=map[string]any{\"keep\":true};skip,e:=Restore(\"completed\",\"joined\",`{\"text\":\"a/b\"}`,vars);out,ok:=vars[\"joined\"].(map[string]any);if e!=nil || !skip || !ok || out[\"text\"]!=\"a/b\" || vars[\"keep\"]!=true{return \"Restore the saved output without losing other variables\"};return \"\"}"
      },
      {
        "name": "Incomplete and corrupt",
        "code": "package main\nfunc Check()string{vars:=map[string]any{};skip,e:=Restore(\"failed\",\"joined\",`{\"text\":\"old\"}`,vars);if skip || e!=nil || len(vars)!=0{return \"Do not replay failed output\"};_,e=Restore(\"completed\",\"joined\",\"bad json\",vars);if e==nil{return \"Report corrupt JSON\"};skip,e=Restore(\"completed\",\"\",\"\",vars);if !skip || e!=nil{return \"Completed steps without registers still skip\"};return \"\"}"
      }
    ]
  },
  {
    "slug": "core-callbacks",
    "title": "Keep Callback Failures Nonfatal",
    "goal": "Call every callback in order. Report each non-nil callback error to report and continue dispatching. Never stop delivery after the first failure. These callbacks are already masked fixture functions; the actual engine supplies maskedCallback before delivery.",
    "format": "go",
    "sourceExtension": "go",
    "category": "Build",
    "difficulty": "Medium",
    "concepts": [
      "callbacks",
      "best effort",
      "error isolation"
    ],
    "description": "<p>Call every callback in order. Report each non-nil callback error to report and continue dispatching. Never stop delivery after the first failure. These callbacks are already masked fixture functions; the actual engine supplies maskedCallback before delivery.</p><p>Edit the supplied Go file, keeping its declarations and function signature. Run checks the first case; Submit checks every case.</p><p>Behavior checks run locally in a browser Go interpreter with selected standard-library APIs. This is not the native Go compiler or the Markov engine. No commands, model calls, or network requests execute.</p>",
    "hints": [
      "Callback failure is an observation failure, not an executor failure.",
      "Do not bypass Markov\u2019s secret masking when adding an event."
    ],
    "tests": [
      {
        "name": "Continue after errors",
        "code": "package main\nimport \"errors\"\nfunc Check()string{first:=errors.New(\"one\");last:=errors.New(\"three\");order:=\"\";reported:=[]error{};Dispatch([]func()error{func()error{order+=\"1\";return first},func()error{order+=\"2\";return nil},func()error{order+=\"3\";return last}},func(e error){reported=append(reported,e)});if order!=\"123\" || len(reported)!=2 || reported[0]!=first || reported[1]!=last{return \"Deliver all callbacks and report each failure\"};return \"\"}"
      },
      {
        "name": "Empty dispatch",
        "code": "package main\nfunc Check()string{Dispatch(nil,func(e error){panic(\"unexpected report\")});return \"\"}"
      }
    ]
  }
];
