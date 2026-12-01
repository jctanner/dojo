const reference = 'https://github.com/vokramd/markov/blob/718f611c2cba1b112d62382de6f2a63e1b7e94ba/docs/';
const exercise = problem => ({ id: problem, kind: 'exercise', problem });
const reading = (id,title,body,file,code) => ({ id,kind:'reading',title,body,code,resources:[{title:'Markov language reference',url:reference+file}] });
export const MARKOV_SETS = [
 {id:'markov-foundations',topic:'markov',title:'Markov foundations',problems:['markov-entrypoint','markov-variables','markov-register']},
 {id:'markov-control',topic:'markov',title:'Conditions and facts',problems:['markov-when','markov-facts','markov-assert']},
 {id:'markov-concurrency',topic:'markov',title:'Fan-out and item scope',problems:['markov-fanout','markov-item-filter']},
 {id:'markov-composition',topic:'markov',title:'Reusable workflows and steps',problems:['markov-subworkflow','markov-custom-type']},
 {id:'markov-reliability',topic:'markov',title:'Cleanup and decision gates',problems:['markov-cleanup','markov-gate']},
];
export const MARKOV_COURSE = {
 id:'markov-language',topic:'markov',title:'Learn the Markov Language',prerequisites:[],
 summary:'Write and debug YAML workflows: variables, conditions, fan-out, reusable workflows, cleanup, and rule-driven gates. Twelve focused authoring exercises.',
 modules:[
  {id:'foundations',title:'1. A workflow is a declaration',lessons:[
   reading('orientation','Meet Markov',
    'Markov is a declarative YAML workflow engine. You describe named workflows and ordered steps; the engine runs primitives such as shell_exec, http_request, and k8s_job. It is a different language from Claude’s JavaScript Workflow tool. You do not need to finish the JavaScript course first.\n\nIn these lessons, edit real YAML. Run checks the first requirement; Submit checks all requirements. Passing records the exercise as solved. These are authoring checks, not an execution simulator or a replacement for markov validate. Nothing you submit launches a shell, model, HTTP request, or Kubernetes job.\n\nThe examples and reference links are pinned to Markov commit 718f611. Every reference solution is checked against that revision’s CLI. No cluster or model credentials are needed. Start by fixing the entrypoint, then practice templates and named results.',
    'getting-started.md', 'entrypoint: main\nworkflows:\n  - name: main\n    steps:\n      - name: hello\n        type: shell_exec\n        params:\n          command: echo hello'),
   ...MARKOV_SETS[0].problems.map(exercise)]},
  {id:'control',title:'2. Data and control flow',lessons:[
   reading('conditions-and-facts','Conditions, facts, and preconditions',
    'Global vars belong at file scope; workflow vars belong inside a named workflow. A later step can use a registered result such as build.stdout. Strings in params support {{ expression }} interpolation.\n\nwhen takes an expression directly: when: enabled. Do not add interpolation braces around a boolean condition. A false condition skips the step. set_fact is special: computed values belong in its vars map, not params.\n\nAn assert step checks every expression in that and reports msg on failure. Put assertions before expensive or irreversible work. Markov evaluates expressions at runtime; Dojo checks the particular expression requested by each lesson, with whitespace tolerance rather than general expression equivalence.',
    'reference/variables-and-context.md'),...MARKOV_SETS[1].problems.map(exercise)]},
  {id:'concurrency',title:'3. Fan-out without shared state',lessons:[
   reading('fanout-semantics','Items, identity, and concurrency',
    'Steps are sequential unless a for_each introduces fan-out. for_each names a list expression; as binds each item. Each iteration has its own context. A concurrency value on the step overrides the global forks limit.\n\nwhen runs before the loop, so it cannot filter on the item that has not been bound yet. for_each_when runs after the item binding and filters individual iterations.\n\nUse a stable field such as id for for_each_key when list order may change between attempts. for_each_sort selects an input sort field; concurrent jobs can still finish in a different order. Neither field should contain {{ }} interpolation. Stable identities help checkpoint/resume track the same work.',
    'reference/for-each.md'),...MARKOV_SETS[2].problems.map(exercise)]},
  {id:'composition',title:'4. Explicit interfaces and reusable types',lessons:[
   reading('composition-semantics','Call a workflow; wrap a primitive',
    'A step either chooses type or calls workflow. A called workflow declares its inputs in vars. A null default marks a required parameter. Pass values explicitly with the call’s vars, or use pass for declared values that should retain their type. Caller-local registers and facts are not an implicit shared namespace.\n\nThe child’s changes do not silently update the parent. Register the call, then read the child’s results from that registered context.\n\nA custom step_type wraps a primitive base. It is not a subworkflow. Parameters merge in this order: job, defaults, type-level params, instance params. The last value wins. A custom base must be a primitive, not another custom type.',
    'reference/custom-step-types.md'),...MARKOV_SETS[3].problems.map(exercise)]},
  {id:'reliability',title:'5. Failure handling and decisions',lessons:[
   reading('reliability-semantics','Cleanup and gates',
    'rescue and always sit beside steps inside a workflow. rescue follows a normal-step failure; always follows terminal success or failure. Errors remain failures even after a rescue handler runs. An always error fails the run but does not invoke rescue. Step names must be unique across all three sections.\n\nA gate selects named rules from the top-level rules list. Use its facts map to make the data passed into rules explicit. Rules use salience priority and forward chaining: a rule can set a fact that enables another rule. Higher salience runs first; this is not a first-match switch.\n\nThe exercises wire declarations only; they do not evaluate gates, shell output, or templates.',
    'reference/rule-engine.md'),...MARKOV_SETS[4].problems.map(exercise)]},
  {id:'next',title:'6. From exercises to a real project',lessons:[
   reading('validate-and-resume','Validate, run, and resume deliberately',
    'Download or copy a workflow to your own development environment. Begin with markov validate workflow.yaml. Validation checks the language definition; it does not prove that a shell command, service URL, or Kubernetes permission will work. Inspect commands before running markov run workflow.yaml.\n\nMarkov records execution state so markov resume <run-id> can continue an interrupted run according to its checkpoint and resume rules. Check the pinned resume guide before changing inputs or workflow definitions. Stable fan-out keys matter when items move; repeated external side effects still require deliberate idempotency. Dojo does not simulate durable state or resume.\n\nLarger projects can split into meta.yaml, vars.yaml, rules.yaml, step_types.yaml (or step_types/), and workflows/*.yaml. Files under workflows contain one workflow object, without a wrapping workflows key. The workflow’s name, not its filename, is what calls and entrypoint reference.\n\nNext, choose a small task you already do manually. Declare its inputs, validate assumptions, keep side effects explicit, and add cleanup. Consult the reference for artifacts, Kubernetes jobs, directory layouts, pauses, and newer features.',
    'guides/resuming-workflows.md', 'markov validate workflow.yaml\n# Inspect the commands before executing:\nmarkov run workflow.yaml\nmarkov status <run-id> --steps\nmarkov resume <run-id>') ]},
 ],
};
