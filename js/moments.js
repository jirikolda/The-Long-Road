// Which moment to show when the game is opened. Pure: the clock and the roll come from the caller.

import { eligible } from './events.js';

export const MOMENT_GAP_MS = 60 * 60 * 1000;

// memo: { at: ms of the last moment shown, seen: [ids] } or null. ctx as for `eligible`, plus `moving`.
// Returns { pick: { id, who, who2 } | null, memo }. No moment repeats until all that fit have been shown.
export function pickMoment(deck, ctx, memo, nowMs, rWho, rPick) {
  const seen = memo && Array.isArray(memo.seen) ? memo.seen : [];
  const at = memo && Number.isFinite(memo.at) ? memo.at : -Infinity;
  if (nowMs < at) return { pick: null, memo: { at: nowMs, seen } }; // clock went back: start the hour again
  if (nowMs - at < MOMENT_GAP_MS) return { pick: null, memo };
  const fit = eligible(deck, ctx, {}).filter((x) => ctx.moving || !x.ev.move);
  if (!fit.length) return { pick: null, memo };
  let pool = fit.filter((x) => !seen.includes(x.ev.id)), kept = seen;
  if (!pool.length) {
    const again = new Set(fit.map((x) => x.ev.id));
    pool = fit;
    kept = seen.filter((id) => !again.has(id));
  }
  // Texts about the land, weather, a trait or a keepsake are rarer to fit, so they weigh more when they do.
  const wt = (x) => (x.ev.when ? 3 : 1);
  let r = rPick * pool.reduce((a, x) => a + wt(x), 0), hit = pool[pool.length - 1];
  for (const x of pool) { r -= wt(x); if (r < 0) { hit = x; break; } }
  const [who, who2] = hit.cands[Math.min(hit.cands.length - 1, Math.floor(rWho * hit.cands.length))];
  return { pick: { id: hit.ev.id, who, who2 }, memo: { at: nowMs, seen: [...kept, hit.ev.id] } };
}
