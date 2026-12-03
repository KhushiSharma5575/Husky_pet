import type { CareAction, CareState, MoodKey, Stats, TrickKey } from '../types';

export const STORAGE_KEY = 'husky-pet-care-v1';

/** Change per minute. */
const AWAKE_RATES: Stats = { food: -0.6, happiness: -0.4, energy: -0.3, cleanliness: -0.25 };
const ASLEEP_RATES: Stats = { food: -0.3, happiness: 0, energy: 6, cleanliness: 0 };
/** Time away is counted, but only up to 6 hours, and never drops a stat below 10. */
const MAX_OFFLINE_MIN = 360;
const OFFLINE_FLOOR = 10;

export const clamp = (v: number) => Math.max(0, Math.min(100, v));

export function freshCare(): CareState {
  return {
    stats: { food: 80, happiness: 80, energy: 80, cleanliness: 85 },
    asleep: false,
    updatedAt: Date.now(),
    counts: { feeds: 0, plays: 0, pets: 0, grooms: 0, naps: 0, socks: 0 },
    achievements: [],
    activity: [],
  };
}

export function log(care: CareState, text: string): CareState {
  return { ...care, activity: [{ text, at: Date.now() }, ...care.activity].slice(0, 5) };
}

/** Let `minutes` of time pass. */
export function passTime(care: CareState, minutes: number, floor = 0): CareState {
  const rates = care.asleep ? ASLEEP_RATES : AWAKE_RATES;
  const s = care.stats;
  // a hungry or dirty puppy gets sad faster
  const extraSad = !care.asleep && (s.food < 25 || s.cleanliness < 20) ? -0.3 : 0;
  const next: Stats = {
    food: Math.max(floor, clamp(s.food + rates.food * minutes)),
    happiness: Math.max(floor, clamp(s.happiness + (rates.happiness + extraSad) * minutes)),
    energy: Math.max(care.asleep ? 0 : floor, clamp(s.energy + rates.energy * minutes)),
    cleanliness: Math.max(floor, clamp(s.cleanliness + rates.cleanliness * minutes)),
  };
  let out: CareState = { ...care, stats: next, updatedAt: Date.now() };

  if (out.asleep && next.energy >= 100) {
    out = log({ ...out, asleep: false, counts: { ...out.counts, naps: out.counts.naps + 1 } }, 'Woke up fully rested');
  } else if (!out.asleep && next.energy <= 3) {
    out = log({ ...out, asleep: true }, 'Fell asleep from exhaustion');
  }
  return out;
}

export function loadCare(): CareState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshCare();
    const saved = { ...freshCare(), ...JSON.parse(raw) } as CareState;
    const away = Math.min((Date.now() - saved.updatedAt) / 60_000, MAX_OFFLINE_MIN);
    return away > 0 ? passTime(saved, away, OFFLINE_FLOOR) : saved;
  } catch {
    return freshCare();
  }
}

const TRICK_LOG: Record<TrickKey, string> = {
  sock: 'Stole a sock',
  howl: 'Howled at nothing',
  zoomies: 'Had the zoomies',
  shred: 'Shredded some paper',
  ignore: 'Ignored you on purpose',
};

/** Apply a care action to the state. */
export function applyAction(care: CareState, action: CareAction, trick?: TrickKey): CareState {
  const s = care.stats;
  const c = care.counts;
  switch (action) {
    case 'feed': {
      const full = s.food >= 95;
      return log({
        ...care,
        stats: { ...s, food: clamp(s.food + (full ? 5 : 30)), happiness: clamp(s.happiness + 5) },
        counts: { ...c, feeds: c.feeds + 1 },
      }, full ? 'Ate one tiny extra treat' : 'Had a yummy meal');
    }
    case 'play':
      return log({
        ...care,
        stats: { food: clamp(s.food - 4), happiness: clamp(s.happiness + 25), energy: clamp(s.energy - 12), cleanliness: clamp(s.cleanliness - 6) },
        counts: { ...c, plays: c.plays + 1 },
      }, 'Played fetch');
    case 'pet':
      return { ...care, stats: { ...s, happiness: clamp(s.happiness + 8) }, counts: { ...c, pets: c.pets + 1 } };
    case 'groom':
      return log({
        ...care,
        stats: { ...s, cleanliness: clamp(s.cleanliness + 35), happiness: clamp(s.happiness + 5) },
        counts: { ...c, grooms: c.grooms + 1 },
      }, 'Got brushed');
    case 'sleep':
      return log({ ...care, asleep: true }, 'Went to bed');
    case 'wake':
      return log({ ...care, asleep: false }, 'Was woken up');
    case 'trick':
      return log({
        ...care,
        stats: { ...s, happiness: clamp(s.happiness + 3) },
        counts: { ...c, socks: c.socks + (trick === 'sock' ? 1 : 0) },
      }, trick ? TRICK_LOG[trick] : 'Was naughty');
  }
}

/** The resting mood follows the stats. */
export function deriveMood(care: CareState): MoodKey {
  const s = care.stats;
  if (care.asleep) return 'sleeping';
  if (s.food < 25) return 'hungry';
  if (s.energy < 20) return 'sleepy';
  if (s.happiness < 25) return 'lonely';
  if (s.happiness >= 95 && s.energy > 60) return 'excited';
  if (s.happiness > 65) return 'happy';
  return 'idle';
}

export const isMessy = (care: CareState) => care.stats.cleanliness < 30;

// ---------- achievements ----------
export interface Achievement {
  id: string;
  label: string;
  hint: string;
  test: (care: CareState) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-meal', label: 'First Meal', hint: 'Feed your Husky', test: (c) => c.counts.feeds >= 1 },
  { id: 'good-boy', label: 'Good Boy', hint: 'Pet him 10 times', test: (c) => c.counts.pets >= 10 },
  { id: 'best-friends', label: 'Best Friends', hint: 'Max out happiness', test: (c) => c.stats.happiness >= 100 },
  { id: 'squeaky', label: 'Squeaky Clean', hint: 'Max out cleanliness', test: (c) => c.stats.cleanliness >= 100 },
  { id: 'sweet-dreams', label: 'Sweet Dreams', hint: 'Let him finish a full nap', test: (c) => c.counts.naps >= 1 },
  { id: 'sock-thief', label: 'Sock Thief', hint: 'He steals 3 socks', test: (c) => c.counts.socks >= 3 },
];

export function newlyUnlocked(care: CareState): Achievement[] {
  return ACHIEVEMENTS.filter((a) => !care.achievements.includes(a.id) && a.test(care));
}

export function timeAgo(at: number): string {
  const min = Math.floor((Date.now() - at) / 60_000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min}m ago`;
  const h = Math.floor(min / 60);
  return h < 24 ? `${h}h ago` : `${Math.floor(h / 24)}d ago`;
}
