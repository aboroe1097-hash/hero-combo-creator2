// The assistant's own follow-up suggestions.
//
// The system prompt (workers/ai/prompt.js, NEXT QUESTIONS) lets it end an
// answer with one line such as
//
//   [[next: Compare it with Theodora | Build it Free-only | Which troop type?]]
//
// The assistant strips that line before it shows, copies or stores the answer
// and renders the questions as tap-to-ask chips. They replace the generic
// tool-based chips, so the next step follows what was actually discussed.
// The line is model output, so it is treated as plain text and bounded.

const MARKER_PATTERN = /\n?[ \t]*\[\[\s*next\s*:([^\]]*)(\]\])?[ \]]*\s*$/i;
const MAX_FOLLOWUPS = 3;
const MAX_FOLLOWUP_CHARACTERS = 90;

function cleanFollowup(value) {
  return String(value || '')
    .replace(/[*_`#>[\]]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_FOLLOWUP_CHARACTERS)
    .trim();
}

/**
 * Split a finished answer into the text to show and the suggested follow-up
 * questions. An answer without the marker comes back unchanged with no
 * follow-ups; a marker cut off by a length limit is still removed.
 */
export function splitFollowups(text) {
  const source = typeof text === 'string' ? text : '';
  const match = source.match(MARKER_PATTERN);
  if (!match) return { text: source, followups: [] };
  const followups = [];
  // An unclosed marker was cut off mid-question: remove it, suggest nothing.
  const parts = match[2] ? match[1].split('|') : [];
  for (const part of parts) {
    const followup = cleanFollowup(part);
    if (followup && !followups.includes(followup)) followups.push(followup);
    if (followups.length === MAX_FOLLOWUPS) break;
  }
  return { text: source.slice(0, match.index).trimEnd(), followups };
}

/**
 * The part of a half-written answer that is safe to show while it streams: the
 * follow-up line is held back from its first bracket on.
 */
export function streamingPreview(text) {
  return String(text || '')
    .replace(/\n?[ \t]*\[(?:\[[^\]]*(?:\][ \]]*)?)?$/u, '')
    .trimEnd();
}
