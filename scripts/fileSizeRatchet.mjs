/**
 * Shrink-only ceiling table for production logic/script files exceeding
 * `MAX_PRODUCTION_FILE_LINES` (600 LOC) in linear-encyclopedia.
 * Catalog data shards under `src/` are excluded from the logic ceiling.
 *
 * Re-seed with: `node scripts/check-arch.mjs --print-ratchet`
 */
export const MAX_PRODUCTION_FILE_LINES = 600;

export const FILE_SIZE_RATCHET = {};
