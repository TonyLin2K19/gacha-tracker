import type { Track } from './model.js';

export function sameAccount(a: Track, b: Track) {
  return a.gameId === b.gameId && a.server === b.server && a.account === b.account;
}

export function orderedTracks(tracks: Track[], saved: unknown) {
  const rank = new Map((Array.isArray(saved) ? saved : []).map((id, i) => [id, i]));
  const position = (t: Track) => rank.get(t.id) ?? Infinity;
  return [...tracks].sort(
    (a, b) =>
      a.server.localeCompare(b.server) ||
      a.account.localeCompare(b.account) ||
      (position(a) === position(b) ? 0 : position(a) - position(b)),
  );
}

// Only replace visible slots in the source account. Hidden pools keep their positions.
export function moveTrack(tracks: Track[], visible: Track[], source: Track, target: Track) {
  if (!sameAccount(source, target) || source.id === target.id) return;
  const ids = visible.filter((t) => sameAccount(t, source)).map((t) => t.id);
  const from = ids.indexOf(source.id),
    to = ids.indexOf(target.id);
  if (from < 0 || to < 0) return;
  const slots = new Set(ids);
  ids.splice(from, 1);
  ids.splice(to, 0, source.id);
  let index = 0;
  return tracks.map((t) => (slots.has(t.id) ? ids[index++] : t.id));
}
