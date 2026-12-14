const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('docs/index.html', 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const start = script.indexOf('  function hasAnswerEvidence(a){');
const end = script.indexOf('  function patchHTML(', start);
assert.notEqual(start, -1, 'evidence guard is present in the live-demo script');
assert.notEqual(end, -1, 'answer renderer boundary is present in the live-demo script');

const context = {
  esc: value => String(value),
  bold: () => 'rendered answer',
  chain: () => '',
  timingHTML: () => '',
};
vm.runInNewContext(`${script.slice(start, end)};this.answerHTML=answerHTML;`, context);

const fallback = `<div class="a">I don't know.</div><div class="meta"><span>Nothing in the graph answers that yet. Try a person, a place, a film or a company.</span></div>`;
const cases = [
  ['empty evidence', { text: 'untrusted answer', evidence: [] }],
  ['missing evidence', { text: 'untrusted answer' }],
  ['short evidence tuple', { text: 'untrusted answer', evidence: [['subject', 'relation', 'object']] }],
  ['null evidence value', { text: 'untrusted answer', evidence: [['subject', 'relation', 'object', null]] }],
  ['blank evidence value', { text: 'untrusted answer', evidence: [['subject', 'relation', 'object', '  ']] }],
];
for (const [label, answer] of cases) {
  assert.equal(context.answerHTML(answer, {}), fallback, `${label} uses the evidence-free fallback`);
}

const valid = {
  text: 'supported answer',
  evidence: [['subject', 'relation', 'object', 'source']],
  values: [{ id: 'Q1' }],
  ms: 1.2,
  timing: {},
};
context.wd = () => 'Q1';
assert.notEqual(context.answerHTML(valid, 2), fallback, 'complete evidence keeps the answer renderer');
console.log('PASS live-demo answer evidence regression (5 malformed cases + valid evidence control)');
