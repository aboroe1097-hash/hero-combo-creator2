// Community-sourced hero skills for the heroes js/heroes-info.js has no skill text for.
//
// These are short summaries in our own words, read from the public hero pages on
// rocmeta.com. They are NOT the site's own verified data: every place that shows
// them labels them "community" with the date they were read. Once a hero gets
// verified skills in heroes-info.js, delete the hero here; the site's data always
// wins (see getHeroDetailsAdapter and js/ai/lineup-analysis.js).
//
// `range` follows the in-game number. Skill numbers are the ones shown in game.

export const COMMUNITY_HERO_SOURCE = Object.freeze({
  name: 'rocmeta.com hero pages',
  readDate: '2026-12-22',
  confidence: 'community',
});

const skill = (id, type, range, target, desc) => Object.freeze({ id, type, range, target, desc });
const PRE = 'Pre-Battle Skills';
const COMBAT = 'Combat Skill';
const ACTIVE = 'Prep Skill';
const EXTRA = 'Additional Attack';
const STATUS = 'Status Skill';

export const COMMUNITY_HERO_SKILLS = Object.freeze({
  'The Boneless': [
    skill(
      2,
      COMBAT,
      4,
      '2 Random Enemy',
      '30% chance to deal 251.5% damage to 2 enemies, who then take 21% more skill damage for 1 round.'
    ),
    skill(
      5,
      PRE,
      4,
      '2 Random Enemy',
      'For the first 4 rounds, 2 enemies deal 35% less combat-skill damage.'
    ),
    skill(
      8,
      EXTRA,
      5,
      '1 Random Enemy',
      'After a normal attack, 50% chance to deal 369% damage, then 80% chance to disarm the target for 1 round.'
    ),
  ],
  'Demon Spear': [
    skill(
      2,
      ACTIVE,
      2,
      '2 Random Enemy',
      '35% chance, after 1 round of preparation, to deal 545% damage to 2 enemies and cut their Might by 80% for 2 rounds.'
    ),
    skill(
      5,
      COMBAT,
      2,
      '2 Random Ally',
      '75% chance to make 2 allies take 35% less damage for 2 rounds.'
    ),
    skill(8, PRE, 4, '2 Random Enemy', 'In rounds 3 to 5, 85% chance to silence 2 enemies.'),
  ],
  Kublai: [
    skill(2, COMBAT, 2, '1 Random Enemy', '55% chance to deal 357.5% damage to 1 enemy.'),
    skill(5, COMBAT, 3, '2 Random Enemy', '40% chance to deal 241% damage to 2 enemies.'),
    skill(
      8,
      ACTIVE,
      5,
      '3 Random Enemy',
      '40% chance, after preparation, to deal 282% damage to all enemies.'
    ),
  ],
  'The Heroine': [
    skill(
      2,
      COMBAT,
      2,
      '1 Random Ally',
      '40% chance to raise damage dealt by the hero and 1 ally by 35% for 2 rounds.'
    ),
    skill(5, COMBAT, 4, '1 Random Enemy', '50% chance to deal 420% damage to 1 enemy.'),
    skill(
      8,
      ACTIVE,
      4,
      '3 Random Enemy',
      '50% chance, after preparation, to deal 230% damage to all enemies.'
    ),
  ],
  'Queen Anne': [
    skill(2, COMBAT, 3, '2 Random Enemy', '50% chance to deal 224% damage to 2 enemies.'),
    skill(
      5,
      ACTIVE,
      3,
      '2 Random Enemy',
      '50% chance, after preparation, to deal 354% damage to 2 enemies.'
    ),
    skill(
      8,
      COMBAT,
      3,
      '1 Random Enemy',
      '30% chance to deal 400% damage and suppress the target for 1 round.'
    ),
  ],
  "North's Rage": [
    skill(2, COMBAT, 2, '1 Random Enemy', '40% chance to deal 525% damage to 1 enemy.'),
    skill(
      5,
      ACTIVE,
      3,
      '1 Random Enemy',
      '60% chance, after preparation, to deal 646% damage to 1 enemy.'
    ),
    skill(
      8,
      COMBAT,
      2,
      '1 Random Enemy',
      '30% chance to deal 441% damage and suppress the target.'
    ),
  ],
  'William Wallace': [
    skill(2, COMBAT, 4, '2 Random Enemy', '40% chance to deal 249% damage to 2 enemies.'),
    skill(5, COMBAT, 5, '2 Random Enemy', '80% chance to deal 130% damage to 2 enemies.'),
    skill(
      8,
      ACTIVE,
      5,
      '1 Random Enemy',
      '50% chance, after preparation, to deal 667% damage to 1 enemy.'
    ),
  ],
  'Yukimura Sanada': [
    skill(
      2,
      COMBAT,
      2,
      '1 Random Enemy',
      '40% chance to deal 405% damage and make the target deal 20% less damage.'
    ),
    skill(
      5,
      COMBAT,
      3,
      '1 Random Enemy',
      '25% chance to deal 540% damage and silence the target for 2 rounds.'
    ),
    skill(8, COMBAT, 2, '1 Random Enemy', '30% chance to deal 644% damage to 1 enemy.'),
  ],
  "Heaven's Justice": [
    skill(2, COMBAT, 5, '1 Random Enemy', '45% chance to deal 450% damage to 1 enemy.'),
    skill(
      5,
      ACTIVE,
      5,
      '3 Random Enemy',
      '35% chance, after preparation, to deal 200% damage to all enemies and cut their Resistance by 30% for 2 rounds.'
    ),
    skill(
      8,
      COMBAT,
      5,
      '2 Random Enemy',
      'On rounds 3, 5 and 8, 55% chance to deal 506% damage to 2 enemies.'
    ),
  ],
  'William the Conqueror': [
    skill(
      2,
      ACTIVE,
      5,
      '1 Random Enemy',
      '50% chance, after preparation, to deal 641% damage to the enemy with the lowest power.'
    ),
    skill(
      5,
      COMBAT,
      4,
      '2 Random Enemy',
      '50% chance to deal 136% damage to 2 enemies and raise own damage by 30% for 2 rounds.'
    ),
    skill(
      8,
      COMBAT,
      5,
      '1 Random Enemy',
      '40% chance to deal 394% damage to the enemy with the fewest units, which takes 18% more damage for 2 rounds.'
    ),
  ],
  Healer: [
    skill(
      2,
      PRE,
      2,
      '1 Random Ally',
      'A front-row Footmen squad heals for 40% of the damage it deals, and half of the damage it takes is redirected to Healer.'
    ),
    skill(5, COMBAT, 5, '3 Random Ally', '100% chance to heal all allies at a 50% recovery rate.'),
    skill(
      8,
      PRE,
      5,
      '2 Random Enemy',
      'Each round, 50% chance to make 2 enemies deal 10% less damage and 50% chance to make them take 30% more.'
    ),
  ],
  Hellfire: [
    skill(
      2,
      PRE,
      0,
      "Hero's Squad",
      'Depends on the troop he leads: Footmen take 35% less damage; Cavalry stack an 8% cut to enemy damage, up to 8 times; Archers get 65% evasion for the first 3 rounds.'
    ),
    skill(
      5,
      COMBAT,
      2,
      '1 Random Ally',
      '50% chance to heal the weakest ally at a 270% rate and clear 2 negative effects.'
    ),
    skill(
      8,
      PRE,
      2,
      '2 Random Ally',
      'Allies take 10% less from being countered; from round 4 the other two squads deal 40% more damage.'
    ),
  ],
  Belisarius: [
    skill(
      2,
      COMBAT,
      5,
      '1 Random Enemy',
      '75% chance to deal 207% damage, cause 238% bleeding and stop the target acting for 1 round. Casts again if the target is slower.'
    ),
    skill(
      5,
      COMBAT,
      5,
      '1 Random Enemy',
      '70% chance to deal 279% damage to the weakest enemy and steal 40 speed; hits everyone if the target is poisoned, bleeding or panicked.'
    ),
    skill(
      8,
      PRE,
      0,
      "Hero's Squad",
      'Skill damage grows 25% every round, or 50% when he acts first.'
    ),
  ],
  Pepin: [
    skill(
      2,
      COMBAT,
      4,
      '2 Random Enemy',
      '60% chance to deal 225% damage to 2 enemies and cut their Resistance by 150% for 2 rounds.'
    ),
    skill(
      5,
      PRE,
      5,
      '3 Random Ally',
      'After every 6 combat skills your side casts, Footmen gain 35% combat-skill damage and 15% life steal.'
    ),
    skill(
      8,
      PRE,
      5,
      "Hero's Squad",
      'Rounds 1 to 3: heals 40% with a shield that cuts damage taken by 80%. From round 4: casts his second skill on a disarmed enemy.'
    ),
  ],
  'El Cid': [
    skill(
      2,
      COMBAT,
      3,
      '1 Random Enemy',
      '80% chance to deal 500% damage to 1 enemy and heal 2 allies from the damage.'
    ),
    skill(
      5,
      ACTIVE,
      3,
      '2 Random Enemy',
      '45% chance, after preparation, to deal 177% damage to 2 enemies, who take 30% more skill damage for 2 rounds.'
    ),
    skill(
      8,
      PRE,
      5,
      '2 Random Ally',
      'Each round, 70% chance to give 2 allies 15% more prep-skill chance and 35% less damage taken for 2 hits.'
    ),
  ],
  Arslan: [
    skill(2, STATUS, 5, '1 Random Enemy', 'When hit, deals 250% damage back to 1 enemy.'),
    skill(
      5,
      STATUS,
      0,
      "Hero's Squad",
      'Takes 25% less damage and gains 30% Might each time he is hit, up to 10 times.'
    ),
    skill(
      8,
      PRE,
      5,
      '2 Random Enemy',
      'Each round burns 1 or 2 enemies for 150% damage, and deals another 350% to enemies already burning.'
    ),
  ],
  Farah: [
    skill(
      2,
      PRE,
      2,
      '3 Random Ally',
      'For the first 3 rounds, Cavalry deal 80% more normal and additional attack damage and ignore dodging.'
    ),
    skill(
      5,
      PRE,
      5,
      '2 Random Enemy',
      'For the first 3 rounds, normal attacks have an 80% chance to add 260% damage to 2 other enemies.'
    ),
    skill(
      8,
      EXTRA,
      5,
      '1 Random Enemy',
      'After a normal attack, deals 300% damage to the enemy with the fewest soldiers, with a bonus that stacks by 80%.'
    ),
  ],
  'Poison Master': [
    skill(
      2,
      PRE,
      5,
      '1 Random Enemy',
      'When allies cast skills, 50% chance to poison an enemy for 100% damage over 2 rounds, stacking up to 3 times.'
    ),
    skill(
      5,
      PRE,
      5,
      '3 Random Enemy',
      'Each layer of poison cuts enemy damage by 10% (30% at most) and enemy healing by 35% (100% at most).'
    ),
    skill(
      8,
      COMBAT,
      5,
      '1 Random Enemy',
      '50% chance to poison for 180% damage over 2 rounds, with a 50% chance to suppress for 1 round.'
    ),
  ],
  Lilith: [
    skill(
      2,
      COMBAT,
      5,
      '2 Random Enemy',
      '35% chance to deal 300% damage to 2 enemies and poison them for 150%.'
    ),
    skill(
      5,
      ACTIVE,
      5,
      '2 Random Enemy',
      '50% chance, after preparation, to deal 450% damage to 2 enemies and confuse them for 1 round.'
    ),
    skill(
      8,
      PRE,
      5,
      '3 Random Enemy',
      'Ignores 2 confusion effects, and each round deals 250% damage to enemies that are under control.'
    ),
  ],
  'Al-Hawra': [
    skill(
      2,
      PRE,
      5,
      '1 Random Enemy',
      'Each round, 90% chance that 1 enemy deals no damage for the round, while 1 ally deals 50% more, takes 50% less, gains 100 speed and 15% Fatal Blow and Destructive Strike.'
    ),
    skill(
      5,
      PRE,
      5,
      '3 Random Enemy',
      'From round 3, deals 300% damage to enemies, plus 400% when the weakest is below half strength.'
    ),
    skill(
      8,
      PRE,
      5,
      '3 Random Ally',
      'When an Archers squad casts a combat skill: 30% chance of 23% more skill damage and 23% chance to cast it again.'
    ),
  ],
  Achilles: [
    skill(
      2,
      STATUS,
      0,
      "Hero's Squad",
      'Starts taking 60% less damage, immune to control and gaining 30% damage each round. This ends around rounds 5 to 6, after which he takes 20% more.'
    ),
    skill(
      5,
      COMBAT,
      4,
      '1 Random Enemy',
      '80% chance to deal 625% damage and heal 2 allies for 65% of it. While his opening state lasts, 80% chance of an extra target with a 50% chance to silence for 2 rounds.'
    ),
    skill(
      8,
      PRE,
      5,
      '3 Random Ally',
      'All allies are immune to Fatal Blow and Destructive Strike. The first ally to fall below half is healed at a 500% rate and buffed for 3 rounds.'
    ),
  ],
});

/** Row each of these heroes is usually placed in, where the community page says so. */
export const COMMUNITY_HERO_PLACEMENT = Object.freeze({
  Healer: 'Middle Row',
  Hellfire: 'Front Row',
  Belisarius: 'Back Row',
  'El Cid': 'Back Row',
  Arslan: 'Front Row',
  Farah: 'Middle Row',
  'Poison Master': 'Middle Row',
  Lilith: 'Back Row',
  'Al-Hawra': 'Front Row',
});

/**
 * Places where public sources disagree with the site's own hero data. The site's
 * value is always the one used; the assistant mentions the disagreement when it
 * matters. The full list for an admin to judge is in docs/ASSISTANT_KNOWLEDGE.md.
 */
export const HERO_DATA_CONFLICTS = Object.freeze({
  Ragnar:
    'Skill 2 and troop type differ on community pages: they describe a pre-battle heal with stacking evasion, and a hero who can lead any troop. The site says a combat skill and Cavalry.',
  Hellfire: 'Release season differs: the site says X10, a community list says X9.',
  Lilith: 'Release season differs: the site groups Lilith with X12, a community list says X9.',
  'Poison Master':
    'Release season differs: the site groups Poison Master with X12, a community list says X10.',
  Arslan: 'Release season differs: the site groups Arslan with X12, a community list says X11.',
  Farah: 'Release season differs: the site groups Farah with X12, a community list says X11.',
});
