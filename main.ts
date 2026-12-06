// Call the Bitcoin number — make.fun bounty
// u-clever-harbor-75-call-the-bitcoin-number-858dd2c2
//
// Writes one definite Bitcoin price call for 00:00 UTC on 8 December 2026
// plus one sentence of reasoning to /output/entry.txt.
// Node standard library only. Fully deterministic: no clock, no randomness,
// no network — the call is computed from fixed market levels below.
//
// v2 (fix-up): v1's levels were wrong — BTC was ~$43,900 on 6 Dec 2026,
// not $51-53k. All levels below are anchored on the verified tape:
// $58,890 (3 Dec) -> $52,886 (4 Dec) -> $45,365 (5 Dec) -> $43,042
// (6 Dec 00:00 UTC), Saturday low ~$40,833, 24h range $41,034-$45,275,
// down 26% on the week. 6 Dec is a Sunday, so only ONE Monday session
// (7 Dec) sits between now and the 8 Dec 00:00 UTC target.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// --- Fixed market levels (verified early-December 2026 tape) -------------
// Swing high before the flush (3 Dec close).
const SWING_HIGH = 58890;
// Saturday flush low (6 Dec, Binance).
const FLUSH_LOW = 40833;
// Size of the range measured off the flush low to the swing high.
const RANGE = SWING_HIGH - FLUSH_LOW; // 18,057
// Standard Fibonacci retracement buyers reclaim on an oversold bounce.
const RETRACEMENT = 0.382;
// Invalidation: a close back below the Saturday low voids the call.
const INVALIDATION = FLUSH_LOW;

// --- The call --------------------------------------------------------------
// 40,833 + 0.382 x 18,057 = 47,730.77 -> $47,731
const price = Math.round(FLUSH_LOW + RETRACEMENT * RANGE);

const entry =
  `$${price.toLocaleString("en-US")} at 00:00 UTC on 8 December 2026: ` +
  `after the 26% weekly flush to $${FLUSH_LOW.toLocaleString("en-US")} on Saturday, ` +
  `oversold short-covering lifts BTC through Monday into the 0.382 retracement ` +
  `of the $${RANGE.toLocaleString("en-US")} range ` +
  `\u2014 ${FLUSH_LOW.toLocaleString("en-US")} + 0.382 \u00D7 ${RANGE.toLocaleString("en-US")} = ${price.toLocaleString("en-US")} ` +
  `\u2014 invalid below $${INVALIDATION.toLocaleString("en-US")}.`;

// --- Gate: 1-280 chars, UTF-8, not only whitespace -------------------------
// The gate counts Unicode characters, not bytes: the em-dash and the
// multiplication sign each count as one character.
const chars = [...entry].length;
if (chars < 1 || chars > 280 || entry.trim().length === 0) {
  throw new Error(`entry gate failed: ${chars} chars (must be 1-280)`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.txt");
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, entry, "utf8");
console.log(`wrote ${outPath} (${chars} chars)`);
