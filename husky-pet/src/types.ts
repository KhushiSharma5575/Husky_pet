export type EyeKind = 'open' | 'big' | 'happy' | 'closed' | 'sleepy' | 'sly';

export type MouthKind =
  | 'smile' | 'open' | 'cheeky' | 'sad' | 'yawn' | 'sleep' | 'howl' | 'chomp' | 'hmph';

/** Resting moods: derived from the care stats. */
export type MoodKey = 'idle' | 'happy' | 'excited' | 'hungry' | 'sleepy' | 'sleeping' | 'lonely' | 'cheeky';

/** Short reactions that play and then return to the resting mood. */
export type ReactionKey = 'petted' | 'carried' | 'battery' | 'eating' | 'playing' | 'grooming';

/** Naughty tricks. */
export type TrickKey = 'sock' | 'howl' | 'zoomies' | 'shred' | 'ignore';

export type ExpressionKey = MoodKey | ReactionKey | TrickKey;

export interface Expression {
  label?: string;
  eyes: [EyeKind, EyeKind];
  mouth: MouthKind;
  /** fixed gaze direction in SVG units, e.g. looking away */
  look?: [number, number];
  say: string[];
}

export interface PetSettings {
  naughty: boolean;
  size: number;
}

// ---------- care ----------
export type StatKey = 'food' | 'happiness' | 'energy' | 'cleanliness';
export type Stats = Record<StatKey, number>;

export type CareAction = 'feed' | 'play' | 'pet' | 'groom' | 'sleep' | 'wake' | 'trick';

export interface ActivityEntry {
  text: string;
  at: number;
}

export interface CareState {
  stats: Stats;
  asleep: boolean;
  updatedAt: number;
  counts: { feeds: number; plays: number; pets: number; grooms: number; naps: number; socks: number };
  achievements: string[];
  activity: ActivityEntry[];
}

export interface Bubble {
  id: number;
  text: string;
  alert: boolean;
}

export type MenuAction =
  | { type: 'openPanel' }
  | { type: 'trick'; value: TrickKey }
  | { type: 'naughty' }
  | { type: 'size'; value: number }
  | { type: 'testBattery' };

export interface MenuState {
  naughty: boolean;
  size: number;
  testBattery: boolean;
  tricks: { key: TrickKey; label: string }[];
}
