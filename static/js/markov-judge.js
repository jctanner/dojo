// YAML authoring checks only. No submitted commands, templates, or rules execute.
import { load, JSON_SCHEMA } from '../vendor/js-yaml-4.1.1.mjs';
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
export function parseMarkov(source) {
  if (source.length > 100000) throw new Error('Keep this exercise under 100 KB.');
  const doc = load(source, { schema: JSON_SCHEMA });
  if (!object(doc) || !Array.isArray(doc.workflows) || !doc.workflows.length) throw new Error('Define an entrypoint and a workflows list.');
  if (!doc.workflows.some(w => w?.name === doc.entrypoint)) throw new Error('entrypoint must name a workflow in workflows.');
  const names = new Set();
  const types = new Set(['shell_exec','http_request','k8s_job','script_exec','set_fact','assert','gate','load_artifact', ...Object.keys(doc.step_types || {})]);
  if (doc.rules !== undefined && !Array.isArray(doc.rules)) throw new Error('rules must be a list.');
  for (const key of ['vars','step_types']) if (doc[key] !== undefined && !object(doc[key])) throw new Error(`${key} must be a mapping.`);
  const ruleNames = new Set((doc.rules || []).map(r => r?.name));
  const allowed = new Set('name description type workflow when register timeout params vars artifacts for_each for_each_key for_each_sort as concurrency for_each_when that msg rules facts ignore_errors failed_when pass workflow_names'.split(' '));
  for (const workflow of doc.workflows) {
    if (!object(workflow) || typeof workflow.name !== 'string' || names.has(workflow.name)) throw new Error('Workflow names must be unique strings.');
    names.add(workflow.name);
    if (!Array.isArray(workflow.steps) || !workflow.steps.length) throw new Error(`${workflow.name}: define a nonempty steps list.`);
    const stepNames = new Set();
    for (const section of ['steps','rescue','always']) {
      if (workflow[section] !== undefined && !Array.isArray(workflow[section])) throw new Error(`${section} must be a list.`);
      for (const step of workflow[section] || []) {
        if (!object(step) || typeof step.name !== 'string' || stepNames.has(step.name)) throw new Error('Step names must be unique within a workflow, including handlers.');
        stepNames.add(step.name);
        for (const key of Object.keys(step)) if (!allowed.has(key)) throw new Error(`Unsupported field in these lessons: ${key}. Check the language reference.`);
        if (Boolean(step.type) === Boolean(step.workflow)) throw new Error(`${step.name}: choose type or workflow, not both.`);
        if (step.params !== undefined && !object(step.params)) throw new Error('params must be a mapping.');
        if (step.vars !== undefined && !object(step.vars)) throw new Error('vars must be a mapping.');
        if (step.type === 'shell_exec' && typeof step.params?.command !== 'string') throw new Error('shell_exec needs params.command as a string.');
        if (step.type === 'http_request' && typeof step.params?.url !== 'string') throw new Error('http_request needs params.url as a string.');
        if (step.type && !types.has(step.type)) throw new Error(`Unknown type ${step.type} in this course.`);
        if (step.workflow && !doc.workflows.some(w => w.name === step.workflow)) throw new Error(`Unknown workflow ${step.workflow}.`);
        if (step.for_each && (typeof step.for_each !== 'string' || !step.as)) throw new Error('for_each needs an expression string and an as binding.');
        if (step.for_each_when && !step.for_each) throw new Error('for_each_when requires for_each.');
        if (step.type === 'assert' && (!Array.isArray(step.that) || !step.that.length)) throw new Error('assert needs a nonempty that list.');
        if (step.type === 'gate' && (!Array.isArray(step.rules) || step.rules.some(r => !ruleNames.has(r)))) throw new Error('Gate rules must reference defined rules.');
      }
    }
  }
  return doc;
}
export async function judgeMarkov(problem, source, mode) {
  let doc, error;
  try { doc = parseMarkov(source); } catch (e) { error = { name: 'YAML Check Error', message: e.message, line: e.mark ? e.mark.line + 1 : undefined }; }
  const checks = mode === 'run' ? problem.tests.slice(0,1) : problem.tests;
  const results = checks.map(test => {
    let detail = null;
    if (!error) {
      try { detail = test.check(doc) || null; } catch { detail = 'A required field is missing or has the wrong shape. Check the lesson goal.'; }
    }
    return { name: test.name, verdict: error ? 'YAML Check Error' : detail ? 'Wrong Answer' : 'Accepted', detail,
      run: { kind: 'markov-yaml', ok: !error, error, result: error ? null : { entrypoint: doc.entrypoint, workflows: doc.workflows.map(w => w.name) },
        stats: { wallClock: 0, agents: 0, tokens: 0, peakConcurrency: 0, agentTime: 0 },
        trace: { agents: [], logs: [], phases: [], warnings: [] } } };
  });
  return { verdict: results.find(r => r.verdict !== 'Accepted')?.verdict || 'Accepted', results };
}
