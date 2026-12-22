import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ASSISTANT_TEMPERATURE,
  SYSTEM_INSTRUCTION,
  buildSystemInstruction,
  describeToday,
} from '../../workers/ai/prompt.js';
import { buildDeepseekRequest } from '../../workers/ai/deepseek.js';
import { buildGeminiRequest } from '../../workers/ai/gemini.js';
import { splitVeloFollowups } from '../../js/ai/followup-marker.js';

const NOW = new Date('2026-12-15T01:42:10Z');

test('Velo knows today in UTC and game time, to the hour', () => {
  assert.equal(
    describeToday(NOW),
    'Tuesday 2026-12-15, 01:00 UTC (game time Monday 2026-12-14, 23:00, UTC−2). Accurate to the hour.'
  );
  assert.equal(describeToday(new Date('not a date')), '');
  // Stable within the hour, so prompt caching survives a conversation.
  const at = (iso) =>
    buildSystemInstruction({ locale: 'en', allowedToolGroups: ['static'], now: new Date(iso) });
  assert.equal(at('2026-12-15T01:00:00Z'), at('2026-12-15T01:59:59Z'));
  assert.notEqual(at('2026-12-15T01:59:59Z'), at('2026-12-15T02:00:00Z'));
});

test('both providers send the same instruction, with TODAY, and the livelier temperature', () => {
  const input = [{ type: 'user_input', content: [{ type: 'text', text: 'hi' }] }];
  const common = { providerInput: input, allowedToolGroups: ['static'], locale: 'de', now: NOW };
  const deepseek = buildDeepseekRequest({ model: 'deepseek-flash', ...common });
  const gemini = buildGeminiRequest({ model: 'gemini-3.5-flash', ...common });
  assert.equal(deepseek.messages[0].content, gemini.system_instruction);
  assert.match(gemini.system_instruction, /\n\nTODAY\nTuesday 2026-12-15, 01:00 UTC/);
  assert.match(gemini.system_instruction, /CURRENT UI LANGUAGE\nde\n\nTODAY/);
  assert.equal(deepseek.temperature, ASSISTANT_TEMPERATURE);
  assert.equal(gemini.generation_config.temperature, ASSISTANT_TEMPERATURE);
  assert.ok(ASSISTANT_TEMPERATURE > 0.25 && ASSISTANT_TEMPERATURE <= 1);
});

test('the instruction covers casual talk, creative help, thinking ahead and next questions', () => {
  for (const section of [
    'TALKING WITH MEMBERS',
    'CREATIVE HELP',
    'THINKING AHEAD',
    'NEXT QUESTIONS',
  ]) {
    assert.match(SYSTEM_INSTRUCTION, new RegExp(`\\n${section}\\n`), section);
  }
  assert.match(SYSTEM_INSTRUCTION, /never correct their spelling/);
  assert.match(SYSTEM_INSTRUCTION, /recruitment posts/);
  assert.match(SYSTEM_INSTRUCTION, /placeholder such as \[time\]/);
  assert.match(SYSTEM_INSTRUCTION, /wildcard option/);
  assert.match(
    SYSTEM_INSTRUCTION,
    /\[\[next: first question \| second question \| third question\]\]/
  );
  // The old closing-offer rule is replaced, not duplicated.
  assert.doesNotMatch(SYSTEM_INSTRUCTION, /Offer at most three useful follow-ups/);
});

test('Velo follow-up line becomes chips and never reaches the answer text', () => {
  assert.deepEqual(
    splitVeloFollowups(
      'Front Arthur, Middle Theodora.\n\n[[next: Free-only version? | Counter for cavalry | Compare with Cleo]]'
    ),
    {
      text: 'Front Arthur, Middle Theodora.',
      followups: ['Free-only version?', 'Counter for cavalry', 'Compare with Cleo'],
    }
  );
  // Bounded: at most three, deduplicated, markdown stripped.
  assert.deepEqual(splitVeloFollowups('x\n[[NEXT: **a** | a | b | c | d]]  ').followups, [
    'a',
    'b',
    'c',
  ]);
  // A marker cut off mid-stream is removed without inventing chips.
  assert.deepEqual(splitVeloFollowups('Answer\n[[next: one | tw'), {
    text: 'Answer',
    followups: [],
  });
  // Brackets inside an answer are left alone.
  assert.deepEqual(splitVeloFollowups('See [[note]] here.\nMore.'), {
    text: 'See [[note]] here.\nMore.',
    followups: [],
  });
  assert.deepEqual(splitVeloFollowups('plain'), { text: 'plain', followups: [] });
});
