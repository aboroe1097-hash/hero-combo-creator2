#!/usr/bin/env node
// Scores the assistant on tests/fixtures/assistant-questions.mjs.
//
// Without flags it runs each question's lookups through the same tools the browser
// uses and checks that the evidence is there. That needs no AI and costs nothing.
// --baseline <folder> scores an older copy of the repository on the same questions.
// --live asks the real model, with the real instructions and tools, and prints every
// answer and the tokens used. It spends DeepSeek credit and needs DEEPSEEK_API_KEY.
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

import { ASSISTANT_QUESTIONS } from '../tests/fixtures/assistant-questions.mjs';

const args = process.argv.slice(2);
const option = (name) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
};
const root = path.resolve(option('--baseline') || path.join(import.meta.dirname, '..'));
const isBaseline = args.includes('--baseline');
const only = option('--only');
const load = (file) => import(pathToFileURL(path.join(root, file)).href);

const registry = await load('js/ai/tool-registry.js');
const { boundAiToolResults } = await load('js/ai/contracts.js');
const context = { allowedToolGroups: ['static'] };

export async function gatherEvidence(calls) {
  const results = await registry.executeAiToolCalls(
    calls.map(([name, callArguments], index) => ({
      callId: `q${index}`,
      name,
      arguments: callArguments,
    })),
    context
  );
  return boundAiToolResults(results);
}

async function scoreEvidence(questions) {
  const rows = [];
  for (const question of questions) {
    const known = (question.calls || []).every(([name]) => registry.AI_TOOL_NAMES.includes(name));
    const calls = !known && question.old ? question.old : question.calls;
    const evidence = JSON.stringify(await gatherEvidence(calls));
    rows.push({
      id: question.id,
      kind: question.kind,
      ok: question.expect.every((pattern) => pattern.test(evidence)),
    });
  }
  return rows;
}

function printScore(rows) {
  for (const row of rows)
    console.log(`${row.ok ? 'ok  ' : 'MISS'}  ${row.kind.padEnd(9)} ${row.id}`);
  const kinds = [...new Set(rows.map((row) => row.kind))];
  console.log('');
  for (const kind of kinds) {
    const group = rows.filter((row) => row.kind === kind);
    console.log(`${kind}: ${group.filter((row) => row.ok).length}/${group.length}`);
  }
  console.log(`total: ${rows.filter((row) => row.ok).length}/${rows.length}`);
}

async function askModel(question) {
  const { buildDeepseekRequest, ProviderStreamAssembler, buildContinuationProviderInput } =
    await load('workers/ai/deepseek.js');
  const { parseSseStream } = await load('workers/ai/sse.js');
  const { DEEPSEEK_CHAT_URL, LIMITS } = await load('workers/ai/constants.js');
  let steps = [{ type: 'user_input', content: [{ type: 'text', text: question.ask }] }];
  let fingerprints = [];
  const tokens = { input: 0, cached: 0, output: 0 };
  const used = [];
  for (let round = 0; round < LIMITS.upstreamInteractions; round += 1) {
    const response = await fetch(DEEPSEEK_CHAT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify(
        buildDeepseekRequest({
          model: process.env.AI_MODEL || 'deepseek-flash',
          providerInput: steps,
          allowedToolGroups: ['static'],
          locale: 'en',
          round,
        })
      ),
    });
    if (!response.ok) throw new Error(`DeepSeek answered ${response.status}`);
    const assembler = new ProviderStreamAssembler({
      allowedToolGroups: ['static'],
      priorFingerprints: fingerprints,
    });
    for await (const event of parseSseStream(response.body)) {
      if (event.data && event.data !== '[DONE]') assembler.accept(JSON.parse(event.data));
    }
    assembler.finalize();
    tokens.input += assembler.usage.inputTokens;
    tokens.cached += assembler.usage.cachedTokens;
    tokens.output += assembler.usage.outputTokens;
    if (!assembler.calls.length) return { text: assembler.currentText, used, tokens };
    used.push(...assembler.calls.map((call) => call.name));
    fingerprints = assembler.priorFingerprints;
    const results = boundAiToolResults(await registry.executeAiToolCalls(assembler.calls, context));
    steps = buildContinuationProviderInput(
      {
        version: 1,
        startedAt: Date.now(),
        steps: [...steps, ...assembler.steps],
        callFingerprints: fingerprints,
      },
      results
    );
  }
  return { text: '(no answer within the tool limit)', used, tokens };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const questions = ASSISTANT_QUESTIONS.filter((question) => !only || question.id.includes(only));
  if (args.includes('--live')) {
    if (!process.env.DEEPSEEK_API_KEY) {
      console.error('Set DEEPSEEK_API_KEY first. A live run spends DeepSeek credit.');
      process.exit(1);
    }
    const total = { input: 0, cached: 0, output: 0 };
    for (const question of questions) {
      try {
        const reply = await askModel(question);
        for (const key of Object.keys(total)) total[key] += reply.tokens[key];
        console.log(
          `\n## ${question.ask}\n(${reply.used.join(', ') || 'no tools'})\n${reply.text}`
        );
      } catch (error) {
        console.log(`\n## ${question.ask}\nFAILED: ${error.message}`);
      }
      console.log(`Look for: ${question.answer}`);
    }
    console.log(`\nTokens: ${JSON.stringify(total)} for ${questions.length} questions`);
  } else {
    if (isBaseline) console.log(`Scoring ${root}\n`);
    const rows = await scoreEvidence(questions);
    printScore(rows);
    if (!isBaseline && rows.some((row) => !row.ok)) process.exitCode = 1;
  }
}
