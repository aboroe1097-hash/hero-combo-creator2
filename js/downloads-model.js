// Pure helpers for the community downloads hub (js/downloads.js): the display
// groups, size formatting, search matching and grouping. No DOM, so the unit
// tests import it directly.

// Each group's icon is a 24x24 stroke path, drawn with currentColor.
export const DOWNLOAD_GROUPS = Object.freeze([
  {
    key: 'research',
    icon: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3',
    ids: ['research-costs'],
  },
  {
    key: 'unitSpecialisation',
    icon: 'M12 3l7 4v5c0 4.5-3 7.7-7 9-4-1.3-7-4.5-7-9V7l7-4Z',
    ids: ['unit-specialisation-medals', 'specialisation-towers'],
  },
  {
    key: 'eden',
    icon: 'M3 20h18M5 20V9l4-3 3 2 3-2 4 3v11M9 20v-5h6v5',
    ids: [
      'eden-honor-buildings',
      'eden-specialty-honor',
      'eden-siege-structures',
      'eden-tile-levels',
      'eden-map-structures',
    ],
  },
  {
    key: 'dragonMaster',
    icon: 'M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5L12 3Z',
    ids: ['dragon-master-enhancement', 'dragon-master-crafting'],
  },
  {
    key: 'heroesSkins',
    icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0',
    ids: ['heroes-by-season', 'skin-catalogue'],
  },
  {
    key: 'reference',
    icon: 'M5 4h10l4 4v12H5zM15 4v4h4M8 13h8M8 17h8',
    ids: ['artifacts', 'combos-and-counters'],
  },
]);

export function formatBytes(bytes) {
  const value = Number(bytes) || 0;
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(0)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

/** Lower-cased search text for one document: title, description, category, facts. */
export function searchableText(entry, groupLabel = '') {
  const facts = (entry.meta || []).map((item) => `${item.label} ${item.value}`).join(' ');
  return [entry.title, entry.subtitle, entry.eyebrow, groupLabel, facts]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

/** Every word of the query must appear somewhere in the document's text. */
export function matchesQuery(entry, query, groupLabel = '') {
  const words = String(query || '')
    .toLowerCase()
    .split(/\s+/u)
    .filter(Boolean);
  if (!words.length) return true;
  const haystack = searchableText(entry, groupLabel);
  return words.every((word) => haystack.includes(word));
}

/** The manifest's exports in display groups; ungrouped exports land in "more". */
export function groupExports(exports) {
  const byId = new Map(exports.map((entry) => [entry.id, entry]));
  const grouped = new Set(DOWNLOAD_GROUPS.flatMap((group) => group.ids));
  const groups = DOWNLOAD_GROUPS.map((group) => ({
    ...group,
    entries: group.ids.map((id) => byId.get(id)).filter(Boolean),
  }));
  const ungrouped = exports.filter((entry) => !grouped.has(entry.id));
  if (ungrouped.length) {
    groups.push({ key: 'more', icon: DOWNLOAD_GROUPS[5].icon, ids: [], entries: ungrouped });
  }
  return groups.filter((group) => group.entries.length);
}

/** The four PDF builders. Each opens the PDFs tab of its own hub. */
export const PDF_BUILDERS = Object.freeze([
  { key: 'heroes', href: 'index.html#heroesCombos?subtab=pdfs', icon: DOWNLOAD_GROUPS[4].icon },
  { key: 'research', href: 'index.html#researchTowers?subtab=pdfs', icon: DOWNLOAD_GROUPS[0].icon },
  { key: 'eden', href: 'index.html#edenHub?subtab=pdfs', icon: DOWNLOAD_GROUPS[2].icon },
  { key: 'class', href: 'index.html#classDevelopment?subtab=pdfs', icon: DOWNLOAD_GROUPS[1].icon },
]);

/** The tools a player can send something from, and what each one gives. */
export const SHARE_TOOLS = Object.freeze([
  { key: 'generator', href: 'index.html#heroesCombos?subtab=generator', ways: ['image', 'text'] },
  { key: 'manual', href: 'index.html#heroesCombos?subtab=manual', ways: ['link'] },
  { key: 'map', href: 'index.html#edenMap', ways: ['link', 'image', 'file'] },
  { key: 'routes', href: 'index.html#edenHub?subtab=pathing', ways: ['link', 'image'] },
  {
    key: 'operations',
    href: 'index.html#edenHub?subtab=operations',
    ways: ['link', 'image', 'file'],
  },
  { key: 'materials', href: 'index.html#materials', ways: ['link', 'file'] },
  { key: 'towers', href: 'specialization-towers.html', ways: ['file'] },
  { key: 'battle', href: 'battle-simulator.html', ways: ['text', 'file'] },
]);

/**
 * Send one ready-made PDF: the file itself where the phone can take one, else a
 * link to its card. Resolves to 'copied' when the link went to the clipboard.
 */
export async function shareDocument({ id, filename, title }) {
  const url = new URL(`downloads.html#doc-${id}`, location.href).href;
  if (navigator.share && navigator.canShare) {
    const response = await fetch(`downloads/${filename}`);
    const file = new File([await response.blob()], filename, { type: 'application/pdf' });
    const files = response.ok && navigator.canShare({ files: [file] });
    await navigator.share(files ? { files: [file], title } : { title, url });
    return 'shared';
  }
  await navigator.clipboard.writeText(url);
  return 'copied';
}
