// Game icons for the PDF exports. Players recognise an item by its picture far
// sooner than by its name, so the sheets show these instead of words.
//
// Sources are the site's own assets; scripts/pdf/refresh-icons.mjs vendors each
// as a 48 px baseline JPEG in scripts/pdf/assets/icons (Chromium embeds JPEG
// as-is, where PNG/WebP is re-encoded large inside every PDF). A missing icon is
// not an error: callers fall back to a coloured token.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ICON_DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'assets',
  'icons'
);

const SPEC = 'docs/specialization/archer/assets/icons';
const DM = 'assets/dm';

export const ICON_SOURCES = Object.freeze({
  cm: 'images/CM.png',
  wb: 'images/WB.png',
  gems: `${DM}/resources/gems.png`,
  'super-dragonite': `${DM}/resources/super-dragonite.png`,
  'dm-weapon': `${DM}/equipment/dragon-master/weapon.png`,
  'dm-helmet': `${DM}/equipment/dragon-master/helmet.png`,
  'dm-armor': `${DM}/equipment/dragon-master/armor.png`,
  'dm-boots': `${DM}/equipment/dragon-master/boots.png`,
  'dm-amulet': `${DM}/equipment/dragon-master/amulet.png`,
  'dm-accessory': `${DM}/equipment/dragon-master/accessory.png`,
  'mat-claw': `${DM}/materials/gold/claw.png`,
  'mat-coil': `${DM}/materials/gold/coil.png`,
  'mat-feather': `${DM}/materials/gold/feather.png`,
  'mat-ingot': `${DM}/materials/gold/ingot.png`,
  soulstone: 'assets/artifact/artifact-soulstone.png',
  emblem: 'assets/artifact/redemption-grail-emblem.png',
  sword: 'assets/artifact/sword/Artifacts_icon_jian.png',
  'spec-training': `${SPEC}/research/archer-training.png`,
  'spec-encounter-battle': `${SPEC}/research/encounter-battle.png`,
  'spec-call-of-glory': `${SPEC}/research/call-of-glory.png`,
  'spec-enhanced-tactics': `${SPEC}/research/enhanced-tactics.png`,
  'spec-siege-skill': `${SPEC}/research/siege-skill.png`,
  'spec-defensive-skill': `${SPEC}/research/defensive-skill.png`,
  'spec-neat-formation': `${SPEC}/research/neat-formation.png`,
  'node-courage': `${SPEC}/nodes/crossed-swords.png`,
  'node-defense': `${SPEC}/nodes/resistance-shield.png`,
  'node-revival': `${SPEC}/nodes/revival-heart.png`,
  'node-tactical': `${SPEC}/nodes/tactical-burst.png`,
  'eden-gate': 'assets/eden-reference/icons/user-gate-marker.webp',
  'eden-town': 'assets/eden-reference/icons/user-town-marker.webp',
  'eden-stronghold': 'assets/eden-reference/icons/user-stronghold-marker.webp',
  'eden-capital': 'assets/eden-reference/icons/user-capital-marker.webp',
});

// Icons without a usable picture yet. Once a crop lands at the path, refresh-icons
// picks it up and the PDFs show it in place of the drawn token.
// - Skin cost items: the site has slots for these crops (assets/skins/items/README.md)
//   but no files yet.
// - Dragonite: assets/dm/resources/dragonite.png is a mis-cropped fragment, so the
//   PDFs draw a "DR" token until a clean crop is saved as dragonite-icon.png.
export const OPTIONAL_ICON_SOURCES = Object.freeze({
  dragonite: `${DM}/resources/dragonite-icon.png`,
  'skin-epic-hero-medal': 'assets/skins/items/epic-hero-medal.webp',
  'skin-legendary-hero-medal': 'assets/skins/items/legendary-hero-medal.webp',
  'skin-seasonal-legendary-hero-medal': 'assets/skins/items/seasonal-legendary-hero-medal.webp',
  'skin-biography-seal': 'assets/skins/items/biography-seal.webp',
  'skin-advanced-biography-seal': 'assets/skins/items/advanced-biography-seal.webp',
});

const cache = new Map();

export function iconDataUrl(id) {
  if (cache.has(id)) return cache.get(id);
  let url = '';
  try {
    const bytes = fs.readFileSync(path.join(ICON_DIR, `${id}.jpg`));
    url = `data:image/jpeg;base64,${bytes.toString('base64')}`;
  } catch {
    url = '';
  }
  cache.set(id, url);
  return url;
}
