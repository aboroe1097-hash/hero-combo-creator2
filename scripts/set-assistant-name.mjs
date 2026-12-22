#!/usr/bin/env node
// Gives the assistant another name everywhere a player can read it:
//   node scripts/set-assistant-name.mjs Aquila
// It changes js/ai/brand.js, the translated sentences and the few page fallbacks, then
// lists the files it touched. It leaves Velo the dragon alone: he is still the hero
// of "Velo's Rampart" and the face of the loading screens. It never edits the changelog.
//
// The name has to have a line in ASSISTANT_LORE. Korean particles follow the last
// sound of a name, so ask a Korean reader to look once after switching to a name that
// ends in a consonant.
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

import { ASSISTANT_LORE, ASSISTANT_NAME } from '../js/ai/brand.js';

const root = path.join(import.meta.dirname, '..');
const args = process.argv.slice(2).filter((entry) => !entry.startsWith('--'));
const next = args[0];
const from = args[1] || ASSISTANT_NAME;
if (!next || !Object.hasOwn(ASSISTANT_LORE, next)) {
  console.error(`Pick one of: ${Object.keys(ASSISTANT_LORE).join(', ')}`);
  process.exit(1);
}

function filesIn(folder) {
  return fs.readdirSync(path.join(root, folder), { withFileTypes: true }).flatMap((entry) => {
    const file = path.posix.join(folder, entry.name);
    if (entry.isDirectory()) return filesIn(file);
    return entry.name.endsWith('.js') ? [file] : [];
  });
}

const FILES = [
  ...filesIn('js/i18n'),
  'js/ai/brand.js',
  'js/ai/toolkit-map.js',
  'js/ai/vts-guide-knowledge.js',
  'js/ai-assistant.js',
  'js/ai-drawer.js',
  'js/ai-launcher.js',
  'js/command-palette.js',
  'tabs/ai-assistant.html',
];
// Keys about the Arcade game and the loading screens, where Velo keeps his own name.
const GAME_KEY = /^\s*(?:'?(?:tabEdenSiege|arcadeSiege\w*|siege[\w.]*|edenX1NavLoading)'?\s*:)/iu;
const ANY_KEY = /^\s*(?:'[\w.-]+'|"[\w.-]+"|[\w$]+)\s*:/u;
const GAME_TEXT = /Rampart|Eden Siege|Play (?:as )?Velo/u;
// Korean particles and German compounds join straight onto the name, so only Latin
// letters and digits (as in "Velocidad") rule a match out.
const word = new RegExp(
  `(?<![\\p{Script=Latin}\\p{N}_/-])${from}(?![\\p{Script=Latin}\\p{N}_])`,
  'gu'
);

let touched = 0;
for (const file of FILES) {
  const full = path.join(root, file);
  const before = fs.readFileSync(full, 'utf8');
  let insideGameKey = false;
  const after = before
    .split('\n')
    .map((line) => {
      if (file === 'js/ai/brand.js') {
        return line.startsWith('export const ASSISTANT_NAME =') ? line.replace(from, next) : line;
      }
      if (ANY_KEY.test(line)) insideGameKey = GAME_KEY.test(line);
      return insideGameKey || GAME_TEXT.test(line) ? line : line.replace(word, next);
    })
    .join('\n');
  if (after === before) continue;
  fs.writeFileSync(full, after);
  touched += 1;
  console.log(file);
}
console.log(`${from} is now ${next} in ${touched} files.`);
