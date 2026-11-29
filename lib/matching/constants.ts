// Matching threshold constants
// IMPORTANT: Fuse.js returns score where 0 = perfect match, 1 = no match.
// We invert: matchScore = 1 - fuseScore, so our thresholds are intuitive (higher = better).

/** Lines with matchScore >= this are "matched" and shown with a green indicator */
export const THRESHOLD_MATCHED = 0.85;

/** Lines with matchScore >= this but < THRESHOLD_MATCHED are "needs_review" with top-3 suggestions */
export const THRESHOLD_REVIEW = 0.5;

/** Maximum suggestions provided for review / ambiguous lines */
export const MAX_SUGGESTIONS = 3;

export const FUSE_OPTIONS = {
  includeScore: true,
  threshold: 1, // We handle thresholding ourselves using the constants above
  keys: [
    { name: "name", weight: 0.65 },
    { name: "aliasesArray", weight: 0.35 },
    { name: "sku", weight: 0.2 },
  ],
  minMatchCharLength: 2,
  distance: 120,
  ignoreLocation: true,
  shouldSort: true,
};
