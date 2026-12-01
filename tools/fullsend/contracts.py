m=reading('prescript','A small protocol controls whether a sandbox exists',
 '''The pre-script runs on the runner before sandbox creation. It can validate inputs and decide that there is nothing useful to do. In agents/scripts/pre-code.src.sh, follow the input checks and the conditions that report a skip. Validation failure and “already handled” are different outcomes.

The cross-repository protocol is concrete: fullsend prepares a file and exports its path as FULLSEND_PRESCRIPT_OUTPUT; the agents library appends key=value lines; fullsend's prescript.ParseFile reads them. An empty existing file means proceed. A missing file, malformed key, miscased reserved key, or invalid final skipped value is an error. Later assignments win. Values are single-line text, not shell expressions or JSON, and this is not the full GITHUB_OUTPUT grammar.

Notice the compatibility asymmetry. The shell helper does nothing if the output-path variable is absent. An old script under a new CLI leaves an empty file and proceeds. A new script under an old CLI cannot signal a file-based skip and may produce an unwanted duplicate run. “Backward compatible” does not mean all combinations preserve all behavior.

runPreScript adds process-exit semantics on top of parsing. Exit 78 means neutral skip, even if parsing the file fails or it says skipped=false. Other nonzero exits fail. Exit zero then requires valid protocol output. Follow this result through the relay and the early return in runAgent: skip occurs before sandbox creation. Relay failure is another error boundary, not a successful skip.

The exercises split parsing from exit-code arbitration because those responsibilities live in different functions. The native lab later connects the real shell producer and Go parser. Before running it, predict the result of skipped=true followed by skipped=false, SKIPPED=true, and reason=already=handled. Explain why parsing only the first equals sign matters.''',
 [('agents','scripts/pre-code.src.sh','Input checks and file-based skip producer'),('agents','scripts/lib/prescript-output.lib.sh','Actual prescript_output helper'),('fullsend','internal/prescript/prescript.go','Prepare, ParseFile, and output grammar'),('fullsend','internal/cli/run.go','runPreScript exit arbitration and early skip'),('fullsend','docs/normative/prescript-output/v1/README.md','Normative pre-script contract')])
exercise(m,'prescript-parse','Parse the Skip Contract',
 'data is ASCII file content under 64 KiB. Ignore blank/comment lines after trimming whitespace. Other lines must be key=value, split at the first =; trim key/value. Keys match [A-Za-z_][A-Za-z0-9_-]*. Reject heredoc key<<..., miscased reserved keys skipped/reason, and interior value controls below 32 or equal to 127. Later assignments win. Final skipped must be true/false if present. Return {status:"ok",skipped:boolean,reason:string,outputs:dict}, or only {status:"error"}. Missing skipped means false; missing reason means empty string. File absence/size/I/O are outside this browser model.',
 r'''def solve(data):
     import re
     outputs={}
     for line in data.split('\n'):
         line=line.strip(' \t\r\v\f')
         if not line or line.startswith('#'): continue
         if re.match(r'^[A-Za-z_][A-Za-z0-9_-]*<<',line) or '=' not in line: return {'status':'error'}
         key,value=line.split('=',1); key=key.strip(' \t\r\v\f'); value=value.strip(' \t\r\v\f')
         if not re.fullmatch(r'[A-Za-z_][A-Za-z0-9_-]*',key): return {'status':'error'}
         if key.lower() in ['skipped','reason'] and key!=key.lower(): return {'status':'error'}
         if any(ord(c)<32 or ord(c)==127 for c in value): return {'status':'error'}
         outputs[key]=value
     if 'skipped' in outputs and outputs['skipped'] not in ['true','false']: return {'status':'error'}
     return {'status':'ok','skipped':outputs.get('skipped')=='true','reason':outputs.get('reason',''),'outputs':outputs}''',
 [('Skip with equals in reason','skipped=true\nreason=already=handled\n',{'status':'ok','skipped':True,'reason':'already=handled','outputs':{'skipped':'true','reason':'already=handled'}}),('Last assignment wins','skipped=true\nskipped=false',{'status':'ok','skipped':False,'reason':'','outputs':{'skipped':'false'}}),('Empty file',' # comment\n',{'status':'ok','skipped':False,'reason':'','outputs':{}}),('Miscased reserved','SKIPPED=true',{'status':'error'}),('Empty reserved value','skipped=',{'status':'error'}),('Heredoc','reason<<EOF\nhello\nEOF',{'status':'error'}),('Not shell quoting','skipped="true"',{'status':'error'}),('Interior tab','reason=a\tb',{'status':'error'}),('Value contains shift','reason=left << 2',{'status':'ok','skipped':False,'reason':'left << 2','outputs':{'reason':'left << 2'}}),('Final valid assignment','skipped=invalid\nskipped=true',{'status':'ok','skipped':True,'reason':'','outputs':{'skipped':'true'}})],
 ['Validate the final skipped value after collecting assignments.','Quoting is not removed; this format is not dotenv.'])
exercise(m,'prescript-exit','Combine Exit Status and Protocol Output',
 'data has exit_code (integer), parse_ok (boolean), and skipped (boolean parsed result, meaningful only if parse_ok). Return skip for exit 78 regardless of parse outcome; error for any other nonzero exit; on exit 0 return error if parsing failed, otherwise skip or proceed according to skipped. This excludes later relay failures.',
 '''def solve(data):
     if data['exit_code']==78: return 'skip'
     if data['exit_code']!=0 or not data['parse_ok']: return 'error'
     return 'skip' if data['skipped'] else 'proceed' ''',
 [('Neutral overrides false',{'exit_code':78,'parse_ok':True,'skipped':False},'skip'),('Neutral overrides malformed',{'exit_code':78,'parse_ok':False,'skipped':False},'skip'),('Failure is not skip',{'exit_code':1,'parse_ok':True,'skipped':True},'error'),('Malformed successful process',{'exit_code':0,'parse_ok':False,'skipped':False},'error'),('Proceed',{'exit_code':0,'parse_ok':True,'skipped':False},'proceed'),('File skip',{'exit_code':0,'parse_ok':True,'skipped':True},'skip')],
 ['Process exit and file parsing are two inputs to the decision.','A zero exit alone does not establish a successful agent run.'])

m=reading('results','Structured output is a contract, not proof of success',
 '''The code agent changes a local checkout and writes structured output for downstream consumers. At this snapshot, schemas/code-result.schema.json requires target_branch, permits a small set of optional fields, and rejects additional properties. pr_body describes a proposed PR; no_pr_reason explains why publication may be unnecessary. Neither field alone proves the work was implemented, tested, committed, or published.

JSON syntax, JSON Schema validation, repository validation, and publication policy are separate checks. A JSON object can parse yet violate the schema. A schema-valid target_branch can still be an unacceptable publication target. JSON Schema's default annotations do not automatically insert missing fields. An explicit false boolean is data, not absence.

The code harness declares validation_loop with a schema, validation script, iteration budget, and feedback mode. The validator is agents/scripts/validate-code-output.src.sh; its generated .sh bundle is what the harness references. Read the source header carefully: schema checking is followed by repository pre-commit handling, and failure categories are not all sent back to the model as repairable mistakes. Secret-scan and infrastructure handling do not mean “keep asking the model until green.”

The retry exercise is an intentionally smaller loop: supplied validation results, a maximum number of invocations, and no infrastructure failures or cleanup sweeps. Use it to reason about attempt counting, then find the additional branches in run.go. Production includes timeout, transcript, output, and final-sweep behavior that the model does not reproduce.

A useful debugging question is “Which contract failed, and who owns its enforcement?” If the schema and prompt disagree, inspect agents. If validated output is lost while crossing runtime/artifact boundaries, inspect platform orchestration. If the output proposes a forbidden branch, inspect publication validation rather than weakening the schema merely to get past the error.''',
 [('agents','schemas/code-result.schema.json','Exact code result JSON Schema'),('agents','scripts/validate-code-output.src.sh','Editable validation script'),('agents','harness/code.yaml','Validation-loop wiring and iteration limit'),('fullsend','internal/cli/run.go','Runtime iteration and validation orchestration')])
exercise(m,'code-schema','Validate the Code Result Shape',
 'data is a JSON value. Return whether it satisfies this pinned code-result shape: object, required target_branch matching ^[a-zA-Z0-9._/-]+$, optional pr_body string length<=60000, no_pr_reason string length 1..4000, closes_issue and inject_issue_scope booleans, and no other keys. Do not insert defaults or enforce Git branch/publication policy here. Inputs use ASCII strings.',
 '''def solve(data):
     import re
     if not isinstance(data,dict) or set(data)-{'target_branch','pr_body','no_pr_reason','closes_issue','inject_issue_scope'}: return False
     branch=data.get('target_branch')
     if not isinstance(branch,str) or re.search(r'^[a-zA-Z0-9._/-]+$',branch) is None: return False
     for key,minimum,maximum in [('pr_body',0,60000),('no_pr_reason',1,4000)]:
         if key in data and (not isinstance(data[key],str) or not minimum<=len(data[key])<=maximum): return False
     return all(key not in data or type(data[key]) is bool for key in ['closes_issue','inject_issue_scope'])''',
 [('Minimal shape',{'target_branch':'main'},True),('False is valid',{'target_branch':'release/1','closes_issue':False},True),('Missing required',{},False),('Unknown field',{'target_branch':'main','approved':True},False),('Wrong boolean type',{'target_branch':'main','closes_issue':0},False),('Empty reason',{'target_branch':'main','no_pr_reason':''},False),('Not an object',[],False),('Shape is not Git policy',{'target_branch':'../branch'},True),('Invalid characters',{'target_branch':'bad branch'},False)],
 ['Check booleans by type; Python treats bool as an int subclass.','Schema validity is narrower than “safe to publish.”'])
exercise(m,'validation-budget','Count Invocations, Not Just Retries',
 'data has max_invocations>=1 and valid (a list of booleans with at least max_invocations entries). In this deliberately simplified loop, invoke then validate; stop at first true or after the budget. Return {invocations,validated,post_allowed}; post_allowed equals validated for this validation-gated model. Extra outcomes after stopping are ignored. Real Fullsend has additional timeout, failure, and sweep paths.',
 '''def solve(data):
     for i,valid in enumerate(data['valid'][:data['max_invocations']],1):
         if valid: return {'invocations':i,'validated':True,'post_allowed':True}
     return {'invocations':data['max_invocations'],'validated':False,'post_allowed':False}''',
 [('Repair on second invocation',{'max_invocations':2,'valid':[False,True]},{'invocations':2,'validated':True,'post_allowed':True}),('Budget exhausted',{'max_invocations':2,'valid':[False,False,True]},{'invocations':2,'validated':False,'post_allowed':False}),('First passes',{'max_invocations':2,'valid':[True,False]},{'invocations':1,'validated':True,'post_allowed':True}),('Single invocation',{'max_invocations':1,'valid':[False]},{'invocations':1,'validated':False,'post_allowed':False})],
 ['A budget of two invocations includes the first attempt.','Do not use a success observed after the stopping point.'])

m=reading('publication','Publication is a separate, authoritative phase',
 '''The agent's last message is not the final authority for a remote mutation. Follow post-code.src.sh from reading the result through branch checks, secret scanning, pre-commit handling, push, and PR/MR operations. Distinguish branches that report no work from ones that publish work. An exit-zero post-script may represent a no-op rather than a newly opened PR.

The platform decides whether to invoke a post-script at all. In postScriptGate, a configured validation loop without a validated result blocks it. An agentFailedError can still allow post-script reporting when a bounded result file contains a JSON object; the run still fails. Other orchestration errors block it. A transcript-reported error without that failed-agent reporting path also blocks it. --no-post-script is checked by the caller, and it does not turn the entire run into a dry run: inference still occurs.

Within post-code, closes_issue and inject_issue_scope default to true unless the output explicitly opts out with false. The source explains why jq's // fallback would be wrong here: it treats false like a missing value. This is an excellent example of a tiny language-semantic detail changing product behavior. A partial implementation could accidentally close the whole issue if its false flag is discarded.

Read editable .src.sh files and scripts/lib/*.lib.sh when changing behavior. The harness fetches the generated standalone .sh bundle, so editing only the source without rebuilding can leave production running old logic. Conversely, editing only a generated file loses the change at the next build. make script-build and make check-bundle connect those two representations.

For a change at work, identify the final mutation owner and its tests before editing a prompt. Prompt compliance is useful but does not replace deterministic checks at publication boundaries. The exercises model the gate and boolean semantics; they never scan, push, create a PR, or call a forge.''',
 [('fullsend','internal/cli/run.go','postScriptGate and bounded agentResultFile'),('agents','scripts/post-code.src.sh','Publication gates and boolean opt-outs'),('agents','README.md','Source versus generated runner scripts'),('agents','scripts/post-code-test.sh','Post-code test entry point')])
exercise(m,'post-gate','Decide Whether the Post-script Runs',
 'data has no_post, has_loop, validated, transcript_error, result_object (booleans), and error in none/agent/other. Return boolean: false for no_post; false for has_loop without validated; for error agent return result_object; for error other return false; otherwise return not transcript_error. result_object means the real bounded result-file checks already succeeded. Running a post-script does not turn an agent failure into success.',
 '''def solve(data):
     if data['no_post'] or (data['has_loop'] and not data['validated']): return False
     if data['error']=='agent': return data['result_object']
     if data['error']=='other': return False
     return not data['transcript_error']''',
 [('Validated success',dict(no_post=False,has_loop=True,validated=True,transcript_error=False,result_object=True,error='none'),True),('Unvalidated result',dict(no_post=False,has_loop=True,validated=False,transcript_error=False,result_object=True,error='agent'),False),('Report failed agent',dict(no_post=False,has_loop=False,validated=False,transcript_error=True,result_object=True,error='agent'),True),('Other orchestration failure',dict(no_post=False,has_loop=False,validated=False,transcript_error=False,result_object=True,error='other'),False),('No result after failure',dict(no_post=False,has_loop=False,validated=False,transcript_error=False,result_object=False,error='agent'),False),('Caller disables post',dict(no_post=True,has_loop=False,validated=False,transcript_error=False,result_object=True,error='none'),False),('Transcript override',dict(no_post=False,has_loop=False,validated=False,transcript_error=True,result_object=True,error='none'),False)],
 ['Preserve the branch order from the source.','The failed-agent reporting exception is not a success verdict.'])
exercise(m,'false-defaults','Preserve an Explicit Opt-out',
 'data is an already schema-valid code-result object. Return {closes_issue,inject_issue_scope}; each field defaults to true only when absent. An explicit false must remain false.',
 '''def solve(data):
     return {key:data.get(key,True) for key in ['closes_issue','inject_issue_scope']}''',
 [('Partial implementation',{'target_branch':'main','closes_issue':False},{'closes_issue':False,'inject_issue_scope':True}),('Defaults',{'target_branch':'main'},{'closes_issue':True,'inject_issue_scope':True}),('Both opt out',{'target_branch':'main','closes_issue':False,'inject_issue_scope':False},{'closes_issue':False,'inject_issue_scope':False}),('Explicit true',{'target_branch':'main','closes_issue':True,'inject_issue_scope':False},{'closes_issue':True,'inject_issue_scope':False})],
 ['Use absence, not truthiness, to select a default.','value or True silently erases false.'])

m=reading('debugging','Incomplete evidence, evaluation attempts, and finding the right test',
 '''Not every “did not run” outcome is a rejection. The entity-source path has an explicit decision vocabulary in DecideEntityEligibility: eligible, non-match, deferred, and denied. Only eligible permits sandbox launch. Unresolved or unavailable entity evidence stays retryable; it must not silently become a known false predicate. Invalid configuration or a failed authorization gate has a different meaning. This is a separate path from event-only trigger matching.

Read the function's branches rather than guessing from the outcome names. Predicate validation occurs before acquisition; cancellation and resource-envelope conditions can defer; an unknown predicate result is not false. Source comments and normative documents also identify migration limits. Do not infer that every deployed webhook or poller uses the same path merely because the package exists.

Evaluation introduces another set of outcomes. The agents eval harness can create temporary forge repositories and run real models; it is not the same as an offline shell unit test. Its attempt artifacts preserve repeated attempts, while final.json identifies the attempt that counts. Keeping the latest captured attempt is different from selecting the best score. A later failed attempt must not disappear just because an earlier run looked good.

Use a test ladder. For scalar merge behavior, start with harness Go unit tests. For the pre-script wire format, use producer/parser contract tests. For post-script behavior, inspect script tests and their fake forge commands. Use native repository tests for actual implementation behavior. Live behaviour/eval tests answer integration and model-quality questions and require explicit resources and credentials; this course does not launch them.

When investigating a failure, first locate the earliest boundary with contradictory evidence: event input, dispatch decision, resolved harness, pre-script result, sandbox/runtime launch, structured output, validation, publication, or status reporting. Save a minimal redacted fixture, write the smallest regression that demonstrates the distinction, then explain what the test does not cover.''',
 [('fullsend','internal/harnessdispatch/eligibility.go','Four entity eligibility outcomes'),('fullsend','internal/harnessdispatch/eligibility_test.go','Unknown, denied, and deferred cases'),('agents','eval/README.md','Live eval effects and final-attempt artifact layout'),('agents','Makefile','Script and behaviour test entry points'),('fullsend','internal/prescript/prescript_test.go','Native parser regression tests')])
exercise(m,'eligibility','Do Not Turn Unknown into False',
 'data has configured, predicate_valid, cancelled, authorized, resolved booleans, and evaluation in true/false/unknown/limit/malformed/error. Model these branches in order: missing configuration or invalid predicate -> denied; cancelled -> deferred; unauthorized -> denied; unresolved entity -> deferred; then true -> eligible, false -> non-match, unknown/limit/malformed -> deferred, error -> denied. Assume callbacks exist and event validation already passed; real source checks more conditions.',
 '''def solve(data):
     if not data['configured'] or not data['predicate_valid']: return 'denied'
     if data['cancelled']: return 'deferred'
     if not data['authorized']: return 'denied'
     if not data['resolved']: return 'deferred'
     return {'true':'eligible','false':'non-match','unknown':'deferred','limit':'deferred','malformed':'deferred','error':'denied'}[data['evaluation']]''',
 [('Known true',dict(configured=True,predicate_valid=True,cancelled=False,authorized=True,resolved=True,evaluation='true'),'eligible'),('Unknown evidence',dict(configured=True,predicate_valid=True,cancelled=False,authorized=True,resolved=True,evaluation='unknown'),'deferred'),('Known false',dict(configured=True,predicate_valid=True,cancelled=False,authorized=True,resolved=True,evaluation='false'),'non-match'),('Denied actor',dict(configured=True,predicate_valid=True,cancelled=False,authorized=False,resolved=False,evaluation='true'),'denied'),('Failed read',dict(configured=True,predicate_valid=True,cancelled=False,authorized=True,resolved=False,evaluation='false'),'deferred'),('Invalid before cancellation',dict(configured=True,predicate_valid=False,cancelled=True,authorized=True,resolved=True,evaluation='true'),'denied'),('Cancelled',dict(configured=True,predicate_valid=True,cancelled=True,authorized=True,resolved=True,evaluation='true'),'deferred'),('Over resource limit',dict(configured=True,predicate_valid=True,cancelled=False,authorized=True,resolved=True,evaluation='limit'),'deferred')],
 ['Unknown is not evidence for a non-match.','A true-looking result cannot override an earlier denial.'])
exercise(m,'final-attempt','Keep the Final Attempt, Not the Best Score',
 'data is captured attempt records {case,attempt,available,passed}. attempt is a positive integer unique within each case. available means the runner record/output was captured, not that the agent succeeded. Return a dict mapping each case to its greatest available attempt number. Omit cases without available attempts. passed must not influence selection. This models final-attempt selection, not eligibility for a retry.',
 '''def solve(data):
     result={}
     for record in data:
         if record['available']: result[record['case']]=max(result.get(record['case'],0),record['attempt'])
     return result''',
 [('Do not cherry-pick success',[{'case':'a','attempt':1,'available':True,'passed':True},{'case':'a','attempt':2,'available':True,'passed':False}],{'a':2}),('Uncaptured attempt',[{'case':'a','attempt':1,'available':True,'passed':False},{'case':'a','attempt':2,'available':False,'passed':False}],{'a':1}),('Independent cases unsorted',[{'case':'b','attempt':2,'available':True,'passed':False},{'case':'a','attempt':1,'available':True,'passed':True},{'case':'b','attempt':1,'available':True,'passed':True}],{'b':2,'a':1}),('Nothing captured',[{'case':'a','attempt':1,'available':False,'passed':False}],{})],
 ['Available is a record-capture condition, not a quality score.','Selecting the best score can hide a regression.'])

review('trace-review','Trace a code run across both repositories',
 'Choose a synthetic human /fs-code issue comment and trace it from event routing through publication. Write an evidence table with each boundary, producer, consumer, data shape, responsible file/function, and one failure mode. Include the GitHub built-in route caveat and a separate explanation of the entity-source path. Use the pinned links; cite specific functions instead of listing jargon.',
 ['Distinguish authorization from selection and show which path handles the built-in code stage.','Explain how effective harness fields differ from one source YAML file.','Separate runner, sandbox, runtime, local commit, remote branch, and PR creation.','Trace pre-script skip, invalid structured output, and post-script failure as different outcomes.','Include one observed source/doc mismatch or migration caveat, with the version and evidence.'])
lab=reading('native-lab','Native lab: connect the real producer to the real parser',
 '''The browser exercises taught bounded models. This lab crosses an actual repository boundary: agents/scripts/lib/prescript-output.lib.sh writes a protocol file, and fullsend/internal/prescript.ParseFile consumes it. It runs no model, sandbox service, mint request, or forge mutation.

Download the lab bundle below. Clone both repositories into disposable study directories and check out the exact commits recorded in sources.json. Read their AGENTS.md files. The runner refuses different revisions or changed contract source files, creates a temporary test package under the Fullsend checkout, and removes it after the run. Do not run it from a production service checkout.

First run the starter: it deliberately fails because the parser assertions are missing. Edit a copy of starter_test.go to assert the returned skip decision, reason, and output value. Use run-lab.py --test-file YOUR_FILE to run your version. The reference demonstrates the checks when you want to compare. The file protocol has an empty-file proceed case, a valid producer skip, a later assignment overriding it, malformed and miscased inputs, and a missing-file error. The producer is also invoked with the output variable absent to test its compatibility behavior.

Before each run, predict the result in writing. Then run the reference and the existing pure parser suites. Explain which cases are ParseFile semantics and which would require testing runPreScript instead: exit code 78, output relay, and sandbox creation are outside this native parser lab.

Finish by proposing one additional regression and naming its correct home. For a changed parser rule, test the Go consumer and its protocol docs; for changed producer behavior, test the shell helper and generated-script pipeline. Do not run eval/run-functional.sh as part of this lab: it performs live operations.''',
 [('fullsend','internal/prescript/prescript.go','Real Go consumer used by the native lab'),('agents','scripts/lib/prescript-output.lib.sh','Real shell producer used by the native lab')],
 'python3 run-lab.py --fullsend /path/to/study/fullsend --agents /path/to/study/agents --variant starter\npython3 run-lab.py --fullsend /path/to/study/fullsend --agents /path/to/study/agents --test-file /path/to/my_test.go\npython3 run-lab.py --fullsend /path/to/study/fullsend --agents /path/to/study/agents --variant reference\n# From the pinned fullsend checkout, optional broader pure parser checks:\ngo test ./internal/prescript ./internal/envfile')
lab['lessons'][0]['resources'] += [dict(title='Download native contract lab (.tar.gz)',url='/labs/fullsend-internals/lab.tar.gz'),dict(title='Lab instructions',url='/labs/fullsend-internals/README.txt'),dict(title='Pinned source manifest',url='/labs/fullsend-internals/sources.json')]
review('change-review','Plan a small internals change and its regression',
 'Choose one narrow hypothetical change: a new code-result flag, a harness field with inheritance, or a pre-script skip condition. This review is a design exercise; no repository changes are required. Specify the desired behavior, trace every producer/consumer, and identify the smallest native regression plus one integration check. Include a before/after example and a rollout/version-skew concern.',
 ['Name concrete files and functions in both repositories where relevant.','Describe omitted, empty, false, and invalid values rather than only the happy path.','Explain schema, validation, publication, and generated-bundle implications.','Give a failing regression before the change and the expected passing behavior afterward.','Separate offline checks from live tests requiring credentials/resources, and state what remains unverified.'])
