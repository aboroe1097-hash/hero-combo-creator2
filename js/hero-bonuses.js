// js/hero-bonuses.js
// Manual rating adjustments for Hero Atlas rankings.
// Hero names must match heroes-data.js exactly.
// Values are added to the auto rating (positive or negative integers, clamped to 0–100).

export const heroBonusPoints = {
  'Sakura': 8,
  'Boudica': 6,
  'Hunk': 5,
  'King Arthur': 4,
  'Jade Eagle': 6,
  'Immortal Guardian': 11,
  'Cleopatra VII': 2,
  'Bleeding Steed': 3,
  'BeastQueen': 3,
};

// X8 catch-up ratings, set by hand before X8 heroes had ranked combos. Each one is
// the lowest rating the hero can show, not an amount to add: added on top of the
// auto rating, every X8 hero went past 100 and tied there.
export const heroRatingFloors = {
  'Cyrus': 90,
  'Warhammer': 88,
  'Warden': 87,
  'Bjorn': 85,
  'Ragnar': 83,
  'Scarlet Reaver': 81,
  'Skanda': 80,
};

/** The rating the Hero Atlas shows and sorts by, 0-100. */
export function heroFinalRating(heroName, autoRating) {
  const adjusted = autoRating + (heroBonusPoints[heroName] || 0);
  return Math.min(100, Math.max(0, adjusted, heroRatingFloors[heroName] || 0));
}
