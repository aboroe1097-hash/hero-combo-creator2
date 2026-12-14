// js/royal-institute-data.js
// Royal Institute research books (Royal Tech), from the community workbook
// "Royal Tech + Tech + Artifact + Dragon" maintained by Ivan & CrazyDD
// (ΜΟΛΩΝ ΛΑΒΕ, YouTube @TheRocNoobs). Read from its public tabs
// "RT - Glorious Gala" and "RT - Vanguard's Arrival" on 2026-12-14.
//
// Every value is copied as the sheet shows it: names and buff text keep the
// sheet's own spelling ("Gold Cos", "Strenghthened", "Specilization"), and
// duplicated rows are kept rather than merged. Each node's level costs add up
// to the sheet's TOTAL column and the running sum matches its cumulative
// column (tests/unit/royal-institute-data.test.mjs checks both).
//
// Section labels: the sheet names Glorious Gala's first block "Royal
// Institute" and leaves the other three blank, so the UI numbers them. The
// Vanguard's Arrival blocks are named by troop in the sheet.

export const ROYAL_INSTITUTE_PROGRESS_KEY = 'vts_royal_institute_v1';

export const ROYAL_INSTITUTE_SOURCE = Object.freeze({
  workbook: 'Royal Tech + Tech + Artifact + Dragon',
  workbookId: '1b6vZo20rXYCYDENSW0r1YAJ8di9DuHZ5Xfphoala8RU',
  credit: 'Ivan & CrazyDD / ΜΟΛΩΝ ΛΑΒΕ (YouTube @TheRocNoobs)',
  observed: '2026-12-14',
});

function node(id, number, name, buff, costs) {
  return Object.freeze({
    id,
    number,
    name,
    buff,
    maxLevel: costs.length,
    costs: Object.freeze(costs),
  });
}

export const ROYAL_INSTITUTE_BOOKS = Object.freeze([
  Object.freeze({
    id: 'glorious-gala',
    order: 1,
    name: 'Glorious Gala',
    sheetTab: 'RT - Glorious Gala',
    sheetGid: 1812418281,
    // The tab does not name the currency its costs are paid in.
    currency: null,
    notes: Object.freeze([
      'Section 4 lists "Lofty Bandage" (Footmen, Archer, Cavalry) twice and ends with a second "Glorious Fortress - Cavalry" row with 5 levels. Both are kept as the sheet shows them.',
    ]),
    sections: Object.freeze([
      Object.freeze({
        id: 'gg_s1',
        section: 1,
        sheetLabel: 'Royal Institute',
        sheetTotal: 19836,
        nodes: Object.freeze([
          node('gg_s1_01', 1, 'Royal Institute I', 'Increase Royal Institute lvl cap to 5', [593]),
          node(
            'gg_s1_02',
            2,
            'Energy Saving',
            'Reduce the Food/Lumber/Marble/Iron cost for Royal Tech research (-15%)',
            [296, 370, 444, 519, 593]
          ),
          node(
            'gg_s1_03',
            3,
            'Royal Knowledge I',
            'Increase the research speed of Royal Techs (+15%)',
            [296, 370, 444, 519, 593]
          ),
          node(
            'gg_s1_04',
            4,
            'Royal Institute II',
            "Increase Royal Institute's level cap to 10",
            [889]
          ),
          node(
            'gg_s1_05',
            5,
            'Intelligence Surge I',
            'Reduce all Royal Techs research time by a fixed amount (unit: minutes) (+30)',
            [296, 370, 444, 519, 593]
          ),
          node(
            'gg_s1_06',
            6,
            'Budget Control',
            'Reduce the Gold cost for Royal Tech research (-15%)',
            [296, 370, 444, 519, 593]
          ),
          node(
            'gg_s1_07',
            7,
            'Royal Knowledge II',
            'Increase the research speed of Royal Techs (+15%)',
            [296, 370, 444, 519, 593]
          ),
          node(
            'gg_s1_08',
            8,
            'Royal Institute III',
            "Increase Royal Institute's level cap to 20",
            [1400]
          ),
          node(
            'gg_s1_09',
            9,
            'Intelligence Surge II',
            'Reduce all Royal Techs research time by a fixed amount (unit: minutes) (+30)',
            [296, 370, 444, 519, 593]
          ),
          node(
            'gg_s1_10',
            10,
            'Royal Academy',
            'Enhance the effects of the Royal Institute (+50%)',
            [296, 370, 444, 519, 593]
          ),
          node(
            'gg_s1_11',
            11,
            'Royal Institute IV',
            "Increase Royal Institute's level cap to 30",
            [1400]
          ),
        ]),
      }),
      Object.freeze({
        id: 'gg_s2',
        section: 2,
        sheetLabel: null,
        sheetTotal: 19994,
        nodes: Object.freeze([
          node(
            'gg_s2_01',
            1,
            'Glorious Training',
            'Unlock White Crow mission (weekly training)',
            [632]
          ),
          node(
            'gg_s2_02',
            2,
            'Special Training: Lofty Soldiers',
            'Make significant progress in Glorious Training mission by training Lofty Soldiers',
            [421]
          ),
          node(
            'gg_s2_03',
            3,
            'Special Training: Glorious Soldiers',
            'Make massive progress in Glorious Training mission by training Lofty Soldiers',
            [421]
          ),
          node(
            'gg_s2_04',
            4,
            'Reward: Fearless Medal I',
            'Increase the number of Fearless Medals obtained from Glorious training missions (+10%)',
            [421, 526]
          ),
          node(
            'gg_s2_05',
            5,
            'Reward: Fearless Medal II',
            'Increase the number of Fearless Medals obtained from Glorious training missions (+10%)',
            [421, 526]
          ),
          node(
            'gg_s2_06',
            6,
            'Streamlined Training I',
            'Reduce the progress required to complete Glorious Training missions (+5%)',
            [421, 526]
          ),
          node(
            'gg_s2_07',
            7,
            'Streamlined Training II',
            'Reduce the progress required to complete Glorious Training missions (+5%)',
            [421, 526]
          ),
          node(
            'gg_s2_08',
            8,
            'Reward - Meteoric Iron I',
            'Increase the amount of Meteoric Iron obtained from Glorious Training missions (+10%)',
            [421, 526, 632, 737, 842]
          ),
          node(
            'gg_s2_09',
            9,
            'Reward - Meteoric Iron II',
            'Increase the amount of Meteoric Iron obtained from Glorious Training missions (+10%)',
            [421, 526, 632, 737, 842]
          ),
          node(
            'gg_s2_10',
            10,
            'Enhancement: Lofty Soldiers',
            'Increase the progress made through training Lofty Soldiers (+20%)',
            [421, 526, 632, 737, 842]
          ),
          node(
            'gg_s2_11',
            11,
            'Enhancement: Glorious Soldiers',
            'Increase the progress made through training Glorious Soldiers (+20%)',
            [421, 526, 632, 737, 842]
          ),
          node(
            'gg_s2_12',
            12,
            'More Special Training',
            'Unlock tier 4-6 rewards in Glorious Training missions',
            [2100]
          ),
        ]),
      }),
      Object.freeze({
        id: 'gg_s3',
        section: 3,
        sheetLabel: null,
        sheetTotal: 19992,
        nodes: Object.freeze([
          node(
            'gg_s3_01',
            1,
            'Imperium Streamlining I',
            'T10 Training Cost Reduced (-5%)',
            [190, 238, 286, 333, 381]
          ),
          node(
            'gg_s3_02',
            2,
            'Imperium Training I',
            'T10 Training Speed Increased (+5%)',
            [190, 238, 286, 333, 381]
          ),
          node(
            'gg_s3_03',
            3,
            'Imperium Bandage I',
            'T10 Healing Cost Reduced (-5%)',
            [190, 238, 286, 333, 381]
          ),
          node(
            'gg_s3_04',
            4,
            'Imperium Healing I',
            'T10 Healing Speed Increased (+5%)',
            [190, 238, 286, 333, 381]
          ),
          node(
            'gg_s3_05',
            5,
            'Imperium Streamlining II',
            'T10 Training Cost Reduced (-5%)',
            [190, 238, 286, 333, 381]
          ),
          node(
            'gg_s3_06',
            6,
            'Imperium Training II',
            'T10 Training Speed Increased (+5%)',
            [190, 238, 286, 333, 381]
          ),
          node(
            'gg_s3_07',
            7,
            'Imperium Bandage II',
            'T10 Healing Cost Reduced (-5%)',
            [190, 238, 286, 333, 381]
          ),
          node(
            'gg_s3_08',
            8,
            'Imperium Healing II',
            'T10 Healing Speed Increased (+5%)',
            [190, 238, 286, 333, 381]
          ),
          node(
            'gg_s3_09',
            9,
            'Elite Training I',
            'Reduced Gold Cos in training of all Strenghthened Soldiers (-5%)',
            [190, 238, 286, 333, 381]
          ),
          node(
            'gg_s3_10',
            10,
            'Elite Healing I',
            'Reduced Resource Cost in healing of All Strengthened Soldiers (-5%)',
            [190, 238, 286, 333, 381]
          ),
          node(
            'gg_s3_11',
            11,
            'Elite Training II',
            'Reduced Gold Cos in training of all Strenghthened Soldiers (-5%)',
            [190, 238, 286, 333, 381]
          ),
          node(
            'gg_s3_12',
            12,
            'Elite Healing II',
            'Reduced Resource Cost in healing of All Strengthened Soldiers (-5%)',
            [190, 238, 286, 333, 381]
          ),
          node(
            'gg_s3_13',
            13,
            'Elite Tutorial I',
            'Increased Training Speed for All Strengthened Soldiers (+5%)',
            [190, 238, 286, 333, 381]
          ),
          node(
            'gg_s3_14',
            14,
            'Elite Tutorial II',
            'Increased Training Speed for All Strengthened Soldiers (+5%)',
            [190, 238, 286, 333, 381]
          ),
        ]),
      }),
      Object.freeze({
        id: 'gg_s4',
        section: 4,
        sheetLabel: null,
        sheetTotal: 49892,
        nodes: Object.freeze([
          node(
            'gg_s4_01',
            1,
            'Lofty Streamlining - Footmen',
            'Lofty Reduced Training Cost (-10%)',
            [247, 309, 371, 432, 494]
          ),
          node(
            'gg_s4_02',
            2,
            'Lofty Streamlining - Archer',
            'Lofty Reduced Training Cost (-10%)',
            [247, 309, 371, 432, 494]
          ),
          node(
            'gg_s4_03',
            3,
            'Lofty Streamlining - Cavalry',
            'Lofty Reduced Training Cost (-10%)',
            [247, 309, 371, 432, 494]
          ),
          node(
            'gg_s4_04',
            4,
            'Lofty Training - Footmen',
            'Lofty Footmen - Training Speed Increased (+10%)',
            [247, 309, 371, 432, 494]
          ),
          node(
            'gg_s4_05',
            5,
            'Lofty Training - Archer',
            'Lofty Archer - Training Speed Increased (+10%)',
            [247, 309, 371, 432, 494]
          ),
          node(
            'gg_s4_06',
            6,
            'Lofty Training - Cavalry',
            'Lofty Cavalry - Training Speed Increased (+10%)',
            [247, 309, 371, 432, 494]
          ),
          node(
            'gg_s4_07',
            7,
            'Lofty Bandage - Footmen',
            'Lofty Footmen - Higher Healing Speed (+15%)',
            [247, 309, 371, 432, 494]
          ),
          node(
            'gg_s4_08',
            8,
            'Lofty Bandage - Archer',
            'Lofty Archer - Higher Healing Speed (+15%)',
            [247, 309, 371, 432, 494]
          ),
          node(
            'gg_s4_09',
            9,
            'Lofty Bandage - Cavalry',
            'Lofty Cavalry - Higher Healing Speed (+15%)',
            [247, 309, 371, 432, 494]
          ),
          node(
            'gg_s4_10',
            10,
            'Lofty Healing - Footmen',
            'Lofty Footmen - Reduced Healing Cost (-10%)',
            [247, 309, 371, 432, 494]
          ),
          node(
            'gg_s4_11',
            11,
            'Lofty Healing - Archer',
            'Lofty Archer - Reduced Healing Cost (-10%)',
            [247, 309, 371, 432, 494]
          ),
          node(
            'gg_s4_12',
            12,
            'Lofty Healing - Cavalry',
            'Lofty Cavalry - Reduced Healing Cost (-10%)',
            [247, 309, 371, 432, 494]
          ),
          node(
            'gg_s4_13',
            13,
            'Lofty Recruitment: Heroes',
            'Allows to recruit Lofty Footmen in Barracks',
            [1200]
          ),
          node(
            'gg_s4_14',
            14,
            'Lofty Recruitment: Sharpshooter',
            'Allows to recruit Lofty Archers in Archery Range',
            [1200]
          ),
          node(
            'gg_s4_15',
            15,
            'Lofty Recruitment: Apocalypse Herald',
            'Allows to recruit Lofty Cavalry in Stable',
            [1200]
          ),
          node(
            'gg_s4_16',
            16,
            'Command - Heroes',
            'Lofty Footmen - Cap increased +1M',
            [247, 309, 371, 432, 494]
          ),
          node(
            'gg_s4_17',
            17,
            'Command - Sharpshooter',
            'Lofty Archer - Cap increased +1M',
            [247, 309, 371, 432, 494]
          ),
          node(
            'gg_s4_18',
            18,
            'Command - Apocalypse Herald',
            'Lofty Cavalry - Cap increased +1M',
            [247, 309, 371, 432, 494]
          ),
          node(
            'gg_s4_19',
            19,
            'Lofty Bandage - Footmen',
            'Lofty Footmen - Higher Healing Speed (+15%)',
            [247, 309, 371, 432, 494]
          ),
          node(
            'gg_s4_20',
            20,
            'Lofty Bandage - Archer',
            'Lofty Archer - Higher Healing Speed (+15%)',
            [247, 309, 371, 432, 494]
          ),
          node(
            'gg_s4_21',
            21,
            'Lofty Bandage - Cavalry',
            'Lofty Cavalry - Higher Healing Speed (+15%)',
            [247, 309, 371, 432, 494]
          ),
          node(
            'gg_s4_22',
            22,
            'Glorious Fortress - Footmen',
            'Lofty Footmen - Cap increased +800.000',
            [247, 274, 301, 329, 356, 383, 410, 437, 464, 494]
          ),
          node(
            'gg_s4_23',
            23,
            'Glorious Fortress - Archer',
            'Lofty Archer - Cap increased +800.000',
            [247, 274, 301, 329, 356, 383, 410, 437, 464, 494]
          ),
          node(
            'gg_s4_24',
            24,
            'Glorious Fortress - Cavalry',
            'Lofty Cavalry - Cap increased +800.000',
            [247, 274, 301, 329, 356, 383, 410, 437, 464, 494]
          ),
          node(
            'gg_s4_25',
            25,
            'Glorious Fortress - Cavalry',
            'Lofty Cavalry - Cap increased +800.000',
            [247, 309, 371, 432, 494]
          ),
        ]),
      }),
    ]),
  }),
  Object.freeze({
    id: 'vanguards-arrival',
    order: 2,
    name: "Vanguard's Arrival",
    sheetTab: "RT - Vanguard's Arrival",
    currency: 'Fearless Medals',
    notes: Object.freeze([
      "From the sheet: to unlock a troop type's SSS soldiers you don't need every level. Nodes that go to level 5 need level 2, and nodes that go to level 10 need level 5. The sheet gives that as 27.794 Fearless Medals per troop type.",
    ]),
    sections: Object.freeze([
      Object.freeze({
        id: 'va_s1',
        section: 1,
        sheetLabel: 'Footman',
        sheetTotal: 79076,
        nodes: Object.freeze([
          node(
            'va_s1_01',
            1,
            'Frontier - Perseverance',
            "Front-row Footman squad's resistance increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s1_02',
            2,
            'Frontier - Full of Courage',
            "Front-row Footman squad's might increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s1_03',
            3,
            'Siege Horn - Footmen',
            "Footman's Tactical Resistance in siege attacks increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s1_04',
            4,
            'Siege Banner - Footmen',
            "Footman's Tactical Might in siege attacks increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s1_05',
            5,
            'Chaos Healing',
            "In Reign of Chaos, all soldier's Healing Speed increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s1_06',
            6,
            'Dragon Blood Boost',
            "Footman's HP Increases (+5%)",
            [572, 635, 698, 760, 823, 886, 949, 1000, 1000, 1100]
          ),
          node(
            'va_s1_07',
            7,
            'Flank - Full of Courage',
            "Mid-row Footman squad's Might increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s1_08',
            8,
            'Flank - Perseverance',
            "Mid-row Footman squad's Resistance increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s1_09',
            9,
            "Defender's Warhorn - Footmen",
            "Footman's Tactical Might in siege defense increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s1_10',
            10,
            "Defender's Banner - Footmen",
            "Footman's Tactical Resistance in siege defense increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s1_11',
            11,
            'Chaos Healing',
            "In Reign of Chaos, all soldier's Healing Speed increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s1_12',
            12,
            'Command - Heroes',
            "Lofty Footmen's amount cap increases +1M",
            [572, 635, 698, 760, 823, 886, 949, 1000, 1000, 1100]
          ),
          node(
            'va_s1_13',
            13,
            'Reserve - Full of Courage',
            "Back-row Footman squad's Might increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s1_14',
            14,
            'Reserve - Perseverance',
            "Back-row Footman squad's Resistance increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s1_15',
            15,
            'Formation Trap - Footmen',
            "Footman's Might in non-siege battles increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s1_16',
            16,
            'Iron Caltrop - Footmen',
            "Footman's Resistance in non-siege battles increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node('va_s1_17', 17, 'Calamity Withstander', 'Unlock Glorious Footman (SSS)', [2800]),
        ]),
      }),
      Object.freeze({
        id: 'va_s2',
        section: 2,
        sheetLabel: 'Archer',
        sheetTotal: 79076,
        nodes: Object.freeze([
          node(
            'va_s2_01',
            1,
            'Assault - Perseverance',
            "Front-row Archer squad's resistance increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s2_02',
            2,
            'Assault - Full of Courage',
            "Front-row Archer squad's might increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s2_03',
            3,
            'Siege Horn - Archer',
            "Archer's Tactical Resistance in siege attacks increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s2_04',
            4,
            'Siege Banner - Archer',
            "Archer's Tactical Might in siege attacks increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s2_05',
            5,
            'Chaos Healing',
            "In Reign of Chaos, all soldier's Healing Speed increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s2_06',
            6,
            'Dragonblood Blessing',
            "Archer's HP Increases (+5%)",
            [572, 635, 698, 760, 823, 886, 949, 1000, 1000, 1100]
          ),
          node(
            'va_s2_07',
            7,
            'Center - Full of Courage',
            "Mid-row Archer squad's Might increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s2_08',
            8,
            'Center - Perseverance',
            "Mid-row Archer squad's Resistance increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s2_09',
            9,
            "Defender's Warhorn - Archer",
            "Archer's Tactical Might in siege defense increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s2_10',
            10,
            "Defender's Banner - Archer",
            "Archer's Tactical Resistance in siege defense increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s2_11',
            11,
            'Chaos Healing',
            "In Reign of Chaos, all soldier's Healing Speed increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s2_12',
            12,
            'Command - Sharpshooter',
            "Lofty Archer's amount cap increases +1M",
            [572, 635, 698, 760, 823, 886, 949, 1000, 1000, 1100]
          ),
          node(
            'va_s2_13',
            13,
            'Rear - Full of Courage',
            "Back-row Archer squad's Might increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s2_14',
            14,
            'Rear - Perseverance',
            "Back-row Archer squad's Resistance increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s2_15',
            15,
            'Formation Trap - Archer',
            "Archer's Might in non-siege battles increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s2_16',
            16,
            'Iron Caltrop - Archer',
            "Archer's Resistance in non-siege battles increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node('va_s2_17', 17, 'Destroyer', 'Unlock Glorious Archer (SSS)', [2800]),
        ]),
      }),
      Object.freeze({
        id: 'va_s3',
        section: 3,
        sheetLabel: 'Cavalry',
        sheetTotal: 79076,
        nodes: Object.freeze([
          node(
            'va_s3_01',
            1,
            'Strike - Perseverance',
            "Front-row Cavalry squad's resistance increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s3_02',
            2,
            'Strike - Full of Courage',
            "Front-row Cavalry squad's might increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s3_03',
            3,
            'Siege Horn - Cavalry',
            "Cavalry's Tactical Resistance in siege attacks increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s3_04',
            4,
            'Siege Banner - Cavalry',
            "Cavalry's Tactical Might in siege attacks increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s3_05',
            5,
            'Chaos Healing',
            "In Reign of Chaos, all soldier's Healing Speed increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s3_06',
            6,
            'Dragonblood Nurturing',
            "Cavalry's HP Increases (+5%)",
            [572, 635, 698, 760, 823, 886, 949, 1000, 1000, 1100]
          ),
          node(
            'va_s3_07',
            7,
            'Advance - Full of Courage',
            "Mid-row Cavalry squad's Might increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s3_08',
            8,
            'Advance - Perseverance',
            "Mid-row Cavalry squad's Resistance increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s3_09',
            9,
            "Defender's Warhorn - Cavalry",
            "Cavalry's Tactical Might in siege defense increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s3_10',
            10,
            "Defender's Banner - Cavalry",
            "Cavalry's Tactical Resistance in siege defense increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s3_11',
            11,
            'Chaos Healing',
            "In Reign of Chaos, all soldier's Healing Speed increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s3_12',
            12,
            'Command - Apocalypse Herald',
            "Lofty Cavalry's amount cap increases +1M",
            [572, 635, 698, 760, 823, 886, 949, 1000, 1000, 1100]
          ),
          node(
            'va_s3_13',
            13,
            'Backer - Full of Courage',
            "Back-row Cavalry squad's Might increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s3_14',
            14,
            'Backer - Perseverance',
            "Back-row Cavalry squad's Resistance increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s3_15',
            15,
            'Formation Trap - Cavalry',
            "Cavalry's Might in non-siege battles increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node(
            'va_s3_16',
            16,
            'Iron Caltrop - Cavalry',
            "Cavalry's Resistance in non-siege battles increases (+5%)",
            [572, 715, 858, 1000, 1100]
          ),
          node('va_s3_17', 17, 'Terminator', 'Unlock Glorious Cavalry (SSS)', [2800]),
        ]),
      }),
      Object.freeze({
        id: 'va_s4',
        section: 4,
        sheetLabel: 'Glorious (SSS)',
        sheetTotal: 119666,
        nodes: Object.freeze([
          node(
            'va_s4_01',
            1,
            'Siege Horn - Footman',
            "Footman's Tactical Might in siege attacks increases (+5%)",
            [552, 690, 829, 967, 1100]
          ),
          node(
            'va_s4_02',
            2,
            'Siege Banner - Footman',
            "Footman's Tactical Resistance in siege attacks increases (+5%)",
            [552, 690, 829, 967, 1100]
          ),
          node(
            'va_s4_03',
            3,
            'Dragon Blood Boost',
            "Footman's HP increases (+5%)",
            [552, 613, 674, 735, 795, 856, 917, 978, 1000, 1100]
          ),
          node(
            'va_s4_04',
            4,
            'Glorious Command - Footman',
            'Glorious Footman (SSS) amount cap increases +100k',
            [552, 690, 829, 967, 1100]
          ),
          node(
            'va_s4_05',
            5,
            "Defender's Warhorn - Footman",
            "Footman's Tactical Might in siege defense increases (+5%)",
            [552, 690, 829, 967, 1100]
          ),
          node(
            'va_s4_06',
            6,
            "Defender's Banner - Footman",
            "Footman's Tactical Resistance in siege defense increases (+5%)",
            [552, 690, 829, 967, 1100]
          ),
          node(
            'va_s4_07',
            7,
            'Siege Horn - Cavalry',
            "Cavalry's Tactical Might in siege attacks increases (+5%)",
            [552, 690, 829, 967, 1100]
          ),
          node(
            'va_s4_08',
            8,
            'Siege Banner - Cavalry',
            "Cavalry's Tactical Resistance in siege attacks increases (+5%)",
            [552, 690, 829, 967, 1100]
          ),
          node(
            'va_s4_09',
            9,
            'Dragonblood Nurturing',
            "Cavalry's HP increases (+5%)",
            [552, 613, 674, 735, 795, 856, 917, 978, 1000, 1100]
          ),
          node(
            'va_s4_10',
            10,
            'Glorious Command - Cavalry',
            'Glorious Cavalry (SSS) amount cap increases +100k',
            [552, 690, 829, 967, 1100]
          ),
          node(
            'va_s4_11',
            11,
            "Defender's Warhorn - Cavalry",
            "Cavalry's Tactical Might in siege defense increases (+5%)",
            [552, 690, 829, 967, 1100]
          ),
          node(
            'va_s4_12',
            12,
            "Defender's Banner - Cavalry",
            "Cavalry's Tactical Resistance in siege defense increases (+5%)",
            [552, 690, 829, 967, 1100]
          ),
          node(
            'va_s4_13',
            13,
            'Siege Horn - Archer',
            "Archer's Tactical Might in siege attacks increases (+5%)",
            [552, 690, 829, 967, 1100]
          ),
          node(
            'va_s4_14',
            14,
            'Siege Banner - Archer',
            "Archer's Tactical Resistance in siege attacks increases (+5%)",
            [552, 690, 829, 967, 1100]
          ),
          node(
            'va_s4_15',
            15,
            'Dragonblood Blessing',
            "Archer's HP increases (+5%)",
            [552, 613, 674, 735, 795, 856, 917, 978, 1000, 1100]
          ),
          node(
            'va_s4_16',
            16,
            'Glorious Command - Archer',
            'Glorious Archer (SSS) amount cap increases +100k',
            [552, 690, 829, 967, 1100]
          ),
          node(
            'va_s4_17',
            17,
            "Defender's Warhorn - Archer",
            "Archer's Tactical Might in siege defense increases (+5%)",
            [552, 690, 829, 967, 1100]
          ),
          node(
            'va_s4_18',
            18,
            "Defender's Banner - Archer",
            "Archer's Tactical Resistance in siege defense increases (+5%)",
            [552, 690, 829, 967, 1100]
          ),
          node(
            'va_s4_19',
            19,
            'Formation Trap',
            "Increase troop's Might in non-siege battles (+5%)",
            [552, 690, 829, 967, 1100]
          ),
          node(
            'va_s4_20',
            20,
            'Iron Caltrop',
            "Increase troop's Resistance in non-siege battles (+5%)",
            [552, 690, 829, 967, 1100]
          ),
          node(
            'va_s4_21',
            21,
            'Fine Sword & Shield',
            "Increase Footman's Combat Speed +10",
            [552, 613, 674, 735, 795, 856, 917, 978, 1000, 1100]
          ),
          node(
            'va_s4_22',
            22,
            'Rider Specilization',
            "Increase Cavalry's Combat Speed +10",
            [552, 613, 674, 735, 795, 856, 917, 978, 1000, 1100]
          ),
          node(
            'va_s4_23',
            23,
            'Archery Specilization',
            "Increase Archer's Combat Speed +10",
            [552, 613, 674, 735, 795, 856, 917, 978, 1000, 1100]
          ),
        ]),
      }),
    ]),
  }),
]);

export function getRoyalInstituteBook(bookId) {
  return ROYAL_INSTITUTE_BOOKS.find((book) => book.id === bookId) || ROYAL_INSTITUTE_BOOKS[0];
}

export function getRoyalInstituteNodes(book) {
  return (book?.sections || []).flatMap((section) => section.nodes);
}

const NODE_INDEX = new Map(
  ROYAL_INSTITUTE_BOOKS.flatMap((book) => getRoyalInstituteNodes(book)).map((entry) => [
    entry.id,
    entry,
  ])
);

export function getRoyalInstituteNode(nodeId) {
  return NODE_INDEX.get(nodeId);
}

/** Drops unknown ids and clamps levels to 0..maxLevel, keeping only levels above 0. */
export function normalizeRoyalInstituteProgress(value) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const normalized = {};
  for (const [id, raw] of Object.entries(source)) {
    const entry = NODE_INDEX.get(id);
    const level = Number(raw);
    if (!entry || !Number.isFinite(level)) continue;
    const clamped = Math.max(0, Math.min(entry.maxLevel, Math.trunc(level)));
    if (clamped > 0) normalized[id] = clamped;
  }
  return Object.freeze(normalized);
}

export function parseRoyalInstituteProgress(text) {
  try {
    return normalizeRoyalInstituteProgress(JSON.parse(String(text || '{}')));
  } catch {
    return normalizeRoyalInstituteProgress({});
  }
}

function sumCosts(costs, from, to) {
  return costs.slice(from, to).reduce((sum, cost) => sum + cost, 0);
}

/** Totals for a list of nodes (a section or a whole book) at the given levels. */
export function calculateRoyalInstituteTotals(nodes, levels = {}) {
  let total = 0;
  let invested = 0;
  let levelsTotal = 0;
  let levelsDone = 0;
  let maxed = 0;
  for (const entry of nodes) {
    const level = Math.max(0, Math.min(entry.maxLevel, Number(levels[entry.id]) || 0));
    total += sumCosts(entry.costs, 0, entry.maxLevel);
    invested += sumCosts(entry.costs, 0, level);
    levelsTotal += entry.maxLevel;
    levelsDone += level;
    if (level >= entry.maxLevel) maxed += 1;
  }
  return {
    total,
    invested,
    remaining: total - invested,
    levelsTotal,
    levelsDone,
    nodes: nodes.length,
    maxed,
    percent: levelsTotal > 0 ? (levelsDone / levelsTotal) * 100 : 0,
  };
}

// SSS unlock path (Vanguard's Arrival). The sheet's note: nodes that go to
// level 5 need level 2 and nodes that go to level 10 need level 5, then the
// section's unlock node ("Unlock Glorious … (SSS)", one level) opens that troop
// type. From zero that is 27,794 Fearless Medals per troop type, the figure the
// sheet gives.
const SSS_TARGET_BY_MAX = Object.freeze({ 5: 2, 10: 5 });

function isSssUnlockNode(entry) {
  return entry.maxLevel === 1 && /^Unlock Glorious .*\(SSS\)/.test(entry.buff || '');
}

/** Node id -> level needed to unlock SSS, or null when the section has no unlock node. */
export function getSssUnlockTargets(section) {
  const nodes = section?.nodes || [];
  if (!nodes.some(isSssUnlockNode)) return null;
  const targets = {};
  for (const entry of nodes) {
    const target = isSssUnlockNode(entry) ? 1 : SSS_TARGET_BY_MAX[entry.maxLevel];
    if (target) targets[entry.id] = target;
  }
  return Object.freeze(targets);
}

/** Cost of the SSS unlock path from zero, and what is left at the given levels. */
export function calculateSssUnlock(section, levels = {}) {
  const targets = getSssUnlockTargets(section);
  if (!targets) return null;
  let total = 0;
  let left = 0;
  for (const entry of section.nodes) {
    const target = targets[entry.id];
    if (!target) continue;
    const level = Math.max(0, Math.min(entry.maxLevel, Number(levels[entry.id]) || 0));
    total += sumCosts(entry.costs, 0, target);
    if (level < target) left += sumCosts(entry.costs, level, target);
  }
  return { total, left, done: left === 0 };
}
