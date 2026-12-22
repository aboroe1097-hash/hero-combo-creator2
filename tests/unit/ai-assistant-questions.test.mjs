import assert from 'node:assert/strict';
import test from 'node:test';

import { boundAiToolResults } from '../../js/ai/contracts.js';
import { executeAiToolCalls } from '../../js/ai/tool-registry.js';
import {
  repairToolArguments,
  validateToolArguments,
  validateToolPermission,
} from '../../workers/ai/tools.js';
import { ASSISTANT_QUESTIONS } from '../fixtures/assistant-questions.mjs';

test('the question set covers questions, counters, ideas and what-ifs', () => {
  const count = (kind) => ASSISTANT_QUESTIONS.filter((entry) => entry.kind === kind).length;
  assert.ok(ASSISTANT_QUESTIONS.length >= 40);
  for (const kind of ['question', 'counter', 'idea', 'what-if']) assert.ok(count(kind) >= 5, kind);
  assert.equal(
    new Set(ASSISTANT_QUESTIONS.map((entry) => entry.id)).size,
    ASSISTANT_QUESTIONS.length
  );
});

for (const question of ASSISTANT_QUESTIONS) {
  test(`"${question.ask}" has the evidence for an answer`, async () => {
    for (const [name, args] of question.calls) {
      const sent = repairToolArguments(name, args);
      assert.ok(validateToolArguments(name, sent), `the Worker accepts ${name}`);
      assert.ok(validateToolPermission(name, sent, ['static']), `${name} needs no saved data`);
    }
    const results = await executeAiToolCalls(
      question.calls.map(([name, args], index) => ({ callId: `q${index}`, name, arguments: args })),
      { allowedToolGroups: ['static'] }
    );
    const evidence = JSON.stringify(boundAiToolResults(results));
    for (const pattern of question.expect) assert.match(evidence, pattern);
  });
}
