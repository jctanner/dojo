intro=reading('map','Start with a concrete execution, not a vocabulary list',
 f'''This course is for someone who works on Fullsend but wants to explain what the implementation actually does. The working example is a code run requested for an issue. By the end, you should be able to follow the event, find the responsible functions, predict a failure outcome, and write a regression at the right boundary.

The source snapshots are fullsend {PINS['fullsend']} and agents {PINS['agents']}. Links below point to those exact commits. They are separate main-branch snapshots, not a claim that these two commits form a tested production release pair. Production may run another version. Record its revision before comparing behavior.

fullsend is the platform: Go CLI commands, event handling, configuration, harness composition, runtime adapters, sandbox integration, credential plumbing, and status reporting. agents supplies concrete agent prompts, harness YAML, skills, schemas, and runner scripts. A prompt is only one input to execution. The harness connects that prompt to an image, policies, scripts, environment, and validation behavior.

Keep three places separate: the CI runner or host, the sandbox workspace where the agent can edit local files and make commits, and the remote forge repository. “The agent cannot write the repo” is too vague: the code agent edits a local checkout, while runner-side post-scripts govern publication to the forge. A local commit, a pushed branch, and an opened PR are three different observations.

Read the linked code harness from top to bottom and locate its prompt, pre-script, validation script/schema, and post-script. Then locate each file in agents. Do not execute fullsend run as a source-reading shortcut: it can perform inference and external operations. The browser exercises are original Python models; the final native lab exercises a small real cross-repository contract with temporary files only.

Reading method: predict the behavior first, cite a function or branch that supports it, then look for a counterexample. Some architecture documents describe target or partially migrated contracts. Treat the pinned implementation and its tests as evidence of current behavior rather than assuming every design document is already implemented.''',
 [('fullsend','README.md','Platform repository overview'),('agents','README.md','Agent repository layout and pipeline'),('agents','harness/code.yaml','Start here: the concrete code harness'),('fullsend','internal/cli/run.go','Platform orchestration: runAgent and runPreScript')],
 'In the agents checkout:\n  rg -n "agent:|pre_script:|post_script:|validation_loop:|env:" harness/code.yaml\nIn the fullsend checkout:\n  rg -n "func runAgent|func runPreScript|func postScriptGate" internal/cli/run.go')

intro['lessons'][0]['resources'].append(dict(title='Execution map: platform, runner, sandbox, and forge (SVG)',url='/labs/fullsend-internals/execution-map.svg'))

m=reading('routing','From a forge event to an execution reference',
 '''A webhook payload is a forge-specific description of something that happened. A normalized event gives platform code a common vocabulary for the source, actor, entity, transition, and state. A trigger is a CEL expression selecting events of interest. Authorization answers a different question: whether this actor and context may cause the action. A true trigger does not grant permission.

In harnessdispatch.Dispatch, follow the checks in order: configuration and kill switch, authorization configuration, event authorization, candidate loading, per-harness authorization, trigger matching, GitHub built-in suppression, and projection into execution references. Denied or nonmatching events can return no references without an error. A resolver or projection failure can instead return an error. “Nothing ran” is not enough evidence to distinguish these paths.

For the code harness, read the actual trigger in agents/harness/code.yaml. It selects work items without a linked change proposal. A human /fs-code comment can match; adding ready-to-code can match for a human or bot, subject to separate platform authorization. PR/MR comments must not accidentally become ordinary issue-code requests. The source systems listed in the predicate are part of this pinned contract, not a universal list of every supported forge path.

There is more than one dispatch route. On GitHub, built-in stages already have routing in reusable-dispatch.yml. dropGitHubRoutedBuiltins removes those names from the harness-dispatch matches to avoid running an override twice. It asks the registry for the built-in names; do not maintain another static inventory. Jira is not filtered by that GitHub-specific rule.

ProjectExecutionRef then builds the execution description. It includes agent/role, source and status identity, legacy issue or pull-request-shaped fields, and the complete _normalized_event in the payload. That embedded event matters later for overlay evaluation. Trace a /fs-code event on paper and identify where selection ends and execution setup begins.''',
 [('fullsend','internal/harnessdispatch/core.go','Dispatch order and built-in duplicate suppression'),('fullsend','internal/harnessdispatch/project.go','ProjectExecutionRef and _normalized_event'),('agents','harness/code.yaml','Pinned code CEL trigger'),('fullsend','.github/workflows/reusable-dispatch.yml','GitHub reusable dispatch workflow')])
exercise(m,'code-trigger','Predict the Code Trigger',
 'data has source, entity_kind, linked (boolean), actor_kind, and transition. transition has kind and optionally command, label, action. Return whether the code trigger matches: source in github/gitlab/jira; entity_kind work_item; not linked; and either comment_added with command /fs-code and human actor, or label_changed with label ready-to-code and action added. This models selection only, not authorization.',
 '''def solve(data):
     t=data['transition']
     return data['source'] in ['github','gitlab','jira'] and data['entity_kind']=='work_item' and not data['linked'] and ((t['kind']=='comment_added' and t.get('command')=='/fs-code' and data['actor_kind']=='human') or (t['kind']=='label_changed' and t.get('label')=='ready-to-code' and t.get('action')=='added'))''',
 [('Human command',dict(source='github',entity_kind='work_item',linked=False,actor_kind='human',transition=dict(kind='comment_added',command='/fs-code')),True),('Bot command',dict(source='github',entity_kind='work_item',linked=False,actor_kind='bot',transition=dict(kind='comment_added',command='/fs-code')),False),('Bot label selection',dict(source='jira',entity_kind='work_item',linked=False,actor_kind='bot',transition=dict(kind='label_changed',label='ready-to-code',action='added')),True),('Linked PR excluded',dict(source='github',entity_kind='work_item',linked=True,actor_kind='human',transition=dict(kind='comment_added',command='/fs-code')),False),('Removed label',dict(source='gitlab',entity_kind='work_item',linked=False,actor_kind='human',transition=dict(kind='label_changed',label='ready-to-code',action='removed')),False),('Different source',dict(source='other',entity_kind='work_item',linked=False,actor_kind='human',transition=dict(kind='comment_added',command='/fs-code')),False)],
 ['The human requirement belongs only to the command branch of this predicate.','Returning true does not bypass the platform actor gate.'])
exercise(m,'dispatch-dedup','Avoid Dispatching a GitHub Built-in Twice',
 'data has source, builtins (lowercase names supplied by registry), and matched (names in order). On source github, remove matched names whose lowercase form is in builtins. Other sources retain all names. Return the remaining original names in order.',
 '''def solve(data):
     return [name for name in data['matched'] if data['source']!='github' or name.lower() not in data['builtins']]''',
 [('Case-insensitive built-in',{'source':'github','builtins':['code','review'],'matched':['Code','custom-a','review','custom-b']},['custom-a','custom-b']),('Other route',{'source':'jira','builtins':['code'],'matched':['code','custom']},['code','custom']),('Registry evolves',{'source':'github','builtins':['new-stage'],'matched':['code','new-stage']},['code']),('No matches',{'source':'github','builtins':['code'],'matched':[]},[])],
 ['Use the supplied registry rather than a memorized agent list.','Preserve display names and ordering.'])

m=reading('composition','Read the effective harness, not just one YAML file',
 '''A harness can inherit through base composition and specialize for a forge or event through conditional configuration. The configuration you see in one file may not be the configuration used to run the agent. To debug an unexpected model, script, environment variable, or skill, ask which layer supplied it and which merge rule applies to its type.

In the pinned implementation, each base layer resolves its forge/overlays into top-level fields before it is merged into its child. mergeBaseIntoChild explicitly requires the base to be flat. Within a layer, matching conditional values specialize that layer; across layers, a child can override inherited values. Nonzero scalar fields inherit differently from maps or keyed lists. An empty string is not automatically an instruction to erase a parent's scalar value.

mergeHostFiles indexes by destination: a child entry for the same destination replaces the base entry in its slot; a new destination appends. That is not concatenation and not deduplication by source filename. A file from a different source may intentionally occupy the same sandbox destination.

Skills have their own identity rules. At this snapshot, mergeSkills uses a valid declared SKILL.md name when available, with fallback behavior for unresolved paths. Child entries can replace matching base identities; sibling collisions are not simply erased and can fail later during bootstrap. File-level overrides and pinned-URL ambiguity introduce additional branches. Do not reduce this to “last basename always wins.”

The exercises isolate scalar precedence and host-file replacement. After solving them, inspect mergeBaseIntoChild, mergeForgeConfig, and their tests. If you add a harness field at work, list every composition and validation path that must understand it. Updating one struct or one merge function is not enough.''',
 [('fullsend','internal/harness/compose.go','Base flattening, scalar inheritance, skills, and host files'),('fullsend','internal/harness/forge.go','Conditional forge/overlay resolution'),('fullsend','docs/contributing/harness-composition.md','Paired merge functions and field-change checklist'),('fullsend','internal/harness/compose_test.go','Composition regression tests')])
exercise(m,'scalar-layers','Resolve Before You Inherit',
 'data is a list of layers from oldest base to final child. Each layer has top (dict of string scalar values) and matching (ordered list of already-matched conditional dicts). Within each layer apply nonempty values from top then matching in order. Overlay that resolved layer onto inherited state. Empty strings inherit rather than clear. Return the effective dict. This excludes list/map/pointer fields and does not evaluate CEL.',
 '''def solve(data):
     effective={}
     for layer in data:
         flat={}
         for block in [layer['top']]+layer['matching']:
             flat.update({k:v for k,v in block.items() if v!=''})
         effective.update(flat)
     return effective''',
 [('Child beats base condition',[{'top':{'model':'base','script':'base.sh'},'matching':[{'model':'base-forge'}]},{'top':{'model':'child'},'matching':[]}],{'model':'child','script':'base.sh'}),('Later matching override',[{'top':{'model':'a'},'matching':[{'model':'b'},{'model':'c'}]}],{'model':'c'}),('Empty inherits',[{'top':{'model':'a'},'matching':[]},{'top':{'model':''},'matching':[]}],{'model':'a'}),('No layers',[],{})],
 ['Flatten one layer at a time; do not apply all base conditionals after the child.','The rules here cover only nonempty string scalars.'])
exercise(m,'host-files','Merge by Sandbox Destination',
 'data has base and child lists of {src,dest} entries. Base destinations are unique. Start with base order. For each child entry, replace the existing slot with that dest, or append a new slot. Repeated child destinations replace that same slot. Return the effective list.',
 '''def solve(data):
     result=[dict(x) for x in data['base']]; positions={x['dest']:i for i,x in enumerate(result)}
     for entry in data['child']:
         if entry['dest'] in positions: result[positions[entry['dest']]]=dict(entry)
         else: positions[entry['dest']]=len(result); result.append(dict(entry))
     return result''',
 [('Replace one destination',{'base':[{'src':'a','dest':'/x'},{'src':'b','dest':'/y'}],'child':[{'src':'new','dest':'/x'}]},[{'src':'new','dest':'/x'},{'src':'b','dest':'/y'}]),('Same source different destination',{'base':[{'src':'a','dest':'/x'}],'child':[{'src':'a','dest':'/y'}]},[{'src':'a','dest':'/x'},{'src':'a','dest':'/y'}]),('Repeated child',{'base':[],'child':[{'src':'a','dest':'/x'},{'src':'b','dest':'/x'}]},[{'src':'b','dest':'/x'}]),('Empty',{'base':[],'child':[]},[])],
 ['The destination, not source, is the key.','Replacing should not move a base entry to the end.'])

m=reading('execution-boundary','Runner, sandbox, runtime, and credential scope',
 '''The runner is the host process coordinating the operation. The sandbox is the restricted execution environment it creates. The runtime is the adapter for the agent tool-use loop inside that environment. These are different abstractions: changing a runtime is not the same as changing the container image or network policy.

Find runtime.Runtime in internal/runtime/runtime.go. Bootstrap prepares runtime-specific files; Run executes an invocation; artifact handling and iteration cleanup connect execution to later validation and reporting. Then follow runAgent to the sandbox creation and runtime invocation. A high-level CLI call crosses many setup steps before any model token is spent.

The code harness separates env.runner from env.sandbox. Runner pre/post scripts receive infrastructure inputs that are not automatically appropriate for an agent process. In this harness, PUSH_TOKEN is a runner mapping. Network profiles, provider bindings, host files, environment channels, and filesystem/process policy address different boundaries; no single one is a synonym for “all security.” Our projection exercise only routes named values into explicit channels. It does not validate the real reserved-key, expansion, or provider rules.

Mint-related roles and privilege levels also differ. The role names a configured identity/policy selection; a privilege level selects a stage's access level. A stage-specific level overrides default; validation_loop inherits runtime. The pinned PrivilegeLevelForStage compatibility fallback is write when nothing is configured. Do not assume an omitted value means read-only. This function selects a name; it does not itself mint a token or prove the sandbox can perform a remote write.

When debugging authorization, distinguish the triggering actor's permission, the selected agent role, the mint service's trusted request/identity checks, and the capabilities exposed at each stage. This course never needs real credentials. Trace the names and call boundaries without printing environment values or calling a live mint endpoint.''',
 [('fullsend','internal/runtime/runtime.go','Runtime interface and invocation parameters'),('fullsend','internal/cli/run.go','Orchestration and stage credential lifecycle'),('fullsend','internal/harness/privilege.go','PrivilegeLevelForStage compatibility rules'),('agents','harness/code.yaml','Runner versus sandbox environment'),('fullsend','docs/normative/authorization/v2/README.md','Authorization target contract and migration caveats')])
exercise(m,'privilege-stage','Resolve a Stage’s Privilege Level',
 'data has stage and levels (dict of stage to strings). Treat validation_loop as runtime. Return the nonblank trimmed stage value if set, else nonblank trimmed default, else write. Inputs represent already validated configuration; this resolves a name, not a permission check or token.',
 '''def solve(data):
     stage='runtime' if data['stage']=='validation_loop' else data['stage']
     return data['levels'].get(stage,'').strip() or data['levels'].get('default','').strip() or 'write' ''',
 [('Validation inherits runtime',{'stage':'validation_loop','levels':{'runtime':'read','post_script':'write'}},'read'),('Default',{'stage':'pre_script','levels':{'default':'read'}},'read'),('Compatibility fallback',{'stage':'runtime','levels':{}},'write'),('Stage beats default',{'stage':'post_script','levels':{'post_script':'write','default':'read'}},'write'),('Blank falls back',{'stage':'runtime','levels':{'runtime':'  ','default':' read '}},'read')],
 ['The compatibility default is write in this source snapshot.','Validation shares the runtime stage rather than defining its own level.'])
exercise(m,'env-channels','Keep Runner and Sandbox Inputs Separate',
 'data has values (synthetic source values), runner and sandbox (lists of requested keys). Return {runner:{...},sandbox:{...}} with only explicitly requested keys present in values. Missing keys are omitted in this teaching model. Do not copy unrequested values or merge the channels. This is not the production environment expander.',
 '''def solve(data):
     return {channel:{key:data['values'][key] for key in data[channel] if key in data['values']} for channel in ['runner','sandbox']}''',
 [('Separate channels',{'values':{'PUBLISH_CAPABILITY':'fixture-only','TIMEOUT_SECONDS':'60','UNRELATED':'x'},'runner':['PUBLISH_CAPABILITY'],'sandbox':['TIMEOUT_SECONDS']},{'runner':{'PUBLISH_CAPABILITY':'fixture-only'},'sandbox':{'TIMEOUT_SECONDS':'60'}}),('Missing modeled input',{'values':{},'runner':['X'],'sandbox':[]},{'runner':{},'sandbox':{}}),('Explicit shared nonsecret',{'values':{'LANG':'C'},'runner':['LANG'],'sandbox':['LANG']},{'runner':{'LANG':'C'},'sandbox':{'LANG':'C'}})],
 ['Channel membership must be explicit.','Production validation can reject mappings that this small projection model merely represents.'])
