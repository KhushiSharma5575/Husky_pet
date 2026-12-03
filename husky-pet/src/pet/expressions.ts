import type { Expression, ExpressionKey, MoodKey, TrickKey } from '../types';

export const EXPRESSIONS: Record<ExpressionKey, Expression> = {
  // ---- resting moods ----
  idle:     { label: 'Idle',     eyes: ['open', 'open'],     mouth: 'smile',
              say: ['Hi hooman!', '*sniff sniff*', 'Is that... a squirrel?', 'Awoo?'] },
  happy:    { label: 'Happy',    eyes: ['open', 'open'],     mouth: 'open',
              say: ['Best day EVER!', 'I love youuu!', 'Wheee!'] },
  excited:  { label: 'Excited',  eyes: ['big', 'big'],       mouth: 'open',
              say: ['AWOOOO!!', 'Treat? TREAT?!', 'Yay!!'] },
  hungry:   { label: 'Hungry',   eyes: ['big', 'big'],       mouth: 'sad', look: [0, 6],
              say: ['My tummy is growling...', 'The bowl... it is EMPTY.', 'Feed me... pleeease?'] },
  lonely:   { label: 'Lonely',   eyes: ['big', 'big'],       mouth: 'sad', look: [0, -3],
              say: ['Nobody plays with me anymore...', 'Hooman? Are you there?', '*sad puppy eyes*'] },
  sleepy:   { label: 'Sleepy',   eyes: ['sleepy', 'sleepy'], mouth: 'yawn',
              say: ['*yaaawn*', 'Five more minutes...', 'So... sleepy...'] },
  sleeping: { label: 'Sleeping', eyes: ['closed', 'closed'], mouth: 'sleep',
              say: ['Zzz...', '*dreams of bacon*'] },
  cheeky:   { label: 'Cheeky',   eyes: ['open', 'happy'],    mouth: 'cheeky',
              say: ['Who, me?', 'I did nothing. Probably.', 'Hehe.'] },

  // ---- reactions ----
  petted:   { eyes: ['happy', 'happy'], mouth: 'open',
              say: ['More scritches pls', 'Right there!', '*happy wiggle*'] },
  carried:  { eyes: ['big', 'big'], mouth: 'open',
              say: ['Wheee! Where are we going?', 'Up up and away!', 'Hold me tight!'] },
  battery:  { eyes: ['big', 'big'], mouth: 'sad', say: [] },
  eating:   { eyes: ['happy', 'happy'], mouth: 'chomp',
              say: ['Nom nom nom!', 'Best. Food. EVER.', '*crunch crunch*'] },
  playing:  { eyes: ['big', 'big'], mouth: 'open',
              say: ['Throw it again!', 'Ball! BALL!', 'I got it! I got it!'] },
  grooming: { eyes: ['happy', 'happy'], mouth: 'smile',
              say: ['Ooh, that tickles!', 'Make me fluffy!', 'So fancy now.'] },

  // ---- naughty tricks ----
  sock:     { label: 'Steal a sock', eyes: ['sly', 'sly'], mouth: 'chomp', look: [5, 2],
              say: ['This is MY sock now.', 'Sock? What sock?', 'Finders keepers!'] },
  howl:     { label: 'Howl', eyes: ['happy', 'happy'], mouth: 'howl',
              say: ['AWOOOOOOOO!', "I'm singing! Don't stop me!", 'AWOO-WOO-WOO!'] },
  zoomies:  { label: 'Zoomies', eyes: ['big', 'big'], mouth: 'open',
              say: ['ZOOMIES!!!', "Can't stop, won't stop!", 'NYOOOOM!'] },
  shred:    { label: 'Shred paper', eyes: ['sly', 'open'], mouth: 'open', look: [-3, 3],
              say: ['Your homework? Never seen it.', 'I made confetti!', 'Paper is my enemy.'] },
  ignore:   { label: 'Ignore you', eyes: ['open', 'open'], mouth: 'hmph', look: [8, -5],
              say: ["Hmph. I'm not listening.", 'Did you say something?', "You're not the boss of me."] },
};

/** How each resting mood is described in the care panel. */
export const MOOD_LABELS: Record<MoodKey, { text: string; tone: string }> = {
  idle: { text: 'Content', tone: 'bg-sky-100 text-sky-700' },
  happy: { text: 'Happy', tone: 'bg-emerald-100 text-emerald-700' },
  excited: { text: 'Over the moon', tone: 'bg-amber-100 text-amber-700' },
  hungry: { text: 'Hungry', tone: 'bg-orange-100 text-orange-700' },
  sleepy: { text: 'Sleepy', tone: 'bg-indigo-100 text-indigo-700' },
  sleeping: { text: 'Asleep', tone: 'bg-indigo-100 text-indigo-700' },
  lonely: { text: 'Lonely', tone: 'bg-rose-100 text-rose-700' },
  cheeky: { text: 'Cheeky', tone: 'bg-fuchsia-100 text-fuchsia-700' },
};

export const TRICK_KEYS: TrickKey[] = ['sock', 'howl', 'zoomies', 'shred', 'ignore'];

export const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];
