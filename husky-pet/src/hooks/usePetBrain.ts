import { useCallback, useEffect, useRef, useState } from 'react';
import type { Bubble, ExpressionKey, PetSettings, TrickKey } from '../types';
import { EXPRESSIONS, TRICK_KEYS, pick } from '../pet/expressions';
import { deriveMood, isMessy } from '../pet/care';
import { useBattery } from './useBattery';
import { useCare } from './useCare';

const SETTINGS_KEY = 'husky-pet-settings';
const DEFAULT_SETTINGS: PetSettings = { naughty: true, size: 120 };

const BATTERY_LOW = 0.2;
const BATTERY_CRITICAL = 0.1;
const BATTERY_NAG_MS = 45_000;

const TRICK_MS: Record<TrickKey, number> = { sock: 3800, howl: 3800, zoomies: 2800, shred: 3800, ignore: 3800 };

function loadSettings(): PetSettings {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}');
    return { naughty: saved.naughty ?? DEFAULT_SETTINGS.naughty, size: saved.size ?? DEFAULT_SETTINGS.size };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function batteryLines(level: number) {
  const pct = Math.round(level * 100);
  return level <= BATTERY_CRITICAL
    ? [`Battery ${pct}%... I'm fading... tell my sock I loved it`, `${pct}%!! This is the end, hooman!`]
    : [`Hooman! Battery is at ${pct}%! Plug me in!`, `Only ${pct}% battery... I'm getting weak`, `${pct}% battery. Charger. NOW. Please.`];
}

/**
 * The pet's "brain": which expression is showing, what he says, care actions,
 * naughty tricks on a timer, blinking, glancing and battery worries.
 * The resting mood comes from the care stats (see pet/care.ts).
 */
export function usePetBrain() {
  const [settings, setSettings] = useState<PetSettings>(loadSettings);
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [blinking, setBlinking] = useState(false);
  const [look, setLook] = useState<[number, number]>([0, 0]);
  const [testBattery, setTestBattery] = useState(false);

  // ---------- speech ----------
  const bubbleTimer = useRef<number>(undefined);
  const say = useCallback((text: string, alert = false, ms = 2800) => {
    setBubble({ id: Date.now(), text, alert });
    window.clearTimeout(bubbleTimer.current);
    bubbleTimer.current = window.setTimeout(() => setBubble(null), ms);
  }, []);

  const { care, careRef, act } = useCare((a) => {
    window.setTimeout(() => say(`Achievement unlocked: ${a.label}!`, false, 3500), 1200);
  });
  const base = deriveMood(care);
  const [expression, setExpression] = useState<ExpressionKey>(base);

  const realBattery = useBattery();
  const battery = testBattery ? { level: 0.15, charging: false } : realBattery;
  const batteryLow = battery.level !== null && battery.level <= BATTERY_LOW && !battery.charging;

  // refs so timers always see the latest values
  const settingsRef = useRef(settings);
  const baseRef = useRef(base);
  const expressionRef = useRef(expression);
  const busyRef = useRef(false);
  const lowRef = useRef(false);
  const levelRef = useRef(battery.level);
  const actionTimer = useRef<number>(undefined);
  const lastTrick = useRef<TrickKey | null>(null);
  settingsRef.current = settings;
  baseRef.current = base;
  levelRef.current = battery.level;

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  // ---------- core ----------
  const show = useCallback((key: ExpressionKey, talk = true) => {
    const expr = EXPRESSIONS[key];
    expressionRef.current = key;
    setExpression(key);
    if (expr.look) setLook(expr.look);
    if (talk && expr.say.length) say(pick(expr.say));
  }, [say]);

  const warnBattery = useCallback(() => {
    if (levelRef.current !== null) say(pick(batteryLines(levelRef.current)), true, 4500);
  }, [say]);

  /** Go back to the resting mood (or the worried face if battery is low). */
  const rest = useCallback(() => {
    busyRef.current = false;
    if (lowRef.current) {
      show('battery', false);
      warnBattery();
    } else {
      show(baseRef.current, false);
    }
  }, [show, warnBattery]);

  /** Play a temporary expression, then rest (or run `then`). */
  const perform = useCallback((key: ExpressionKey, ms: number, then?: () => void, line?: string) => {
    window.clearTimeout(actionTimer.current);
    busyRef.current = true;
    show(key, !line);
    if (line) say(line);
    actionTimer.current = window.setTimeout(then ?? rest, ms);
  }, [show, rest, say]);

  // when the stats change the resting mood, show it (and say something)
  const prevBase = useRef(base);
  useEffect(() => {
    const was = prevBase.current;
    if (was === base) return;
    prevBase.current = base;
    if (busyRef.current || lowRef.current) return;
    if (was === 'sleeping') {
      show(base, false);
      say(pick(['Fully recharged! Let\'s play!', 'Best nap ever!']));
    } else {
      show(base, base !== 'sleeping'); // "night night" is said by toggleSleep
    }
  }, [base, show, say]);

  // ---------- care actions ----------
  const asleep = () => careRef.current.asleep;
  const snore = () => say(pick(['Zzz... *happy snore*', 'Zzz... five more minutes...', '*sleepy tail wag*']));

  const feed = useCallback(() => {
    if (asleep()) return snore();
    const full = careRef.current.stats.food >= 95;
    act('feed');
    if (full) perform('cheeky', 2200, undefined, "I'm stuffed! ...okay, one tiny treat.");
    else perform('eating', 3000);
  }, [act, perform]); // eslint-disable-line react-hooks/exhaustive-deps

  const play = useCallback(() => {
    if (asleep()) return snore();
    if (careRef.current.stats.energy < 15) return perform('sleepy', 2500, undefined, 'Too tired... nap first?');
    act('play');
    perform('playing', 3200);
  }, [act, perform]); // eslint-disable-line react-hooks/exhaustive-deps

  const pet = useCallback(() => {
    act('pet');
    if (asleep()) return snore();
    perform('petted', 2600);
  }, [act, perform]); // eslint-disable-line react-hooks/exhaustive-deps

  const groom = useCallback(() => {
    if (asleep()) return snore();
    act('groom');
    perform('grooming', 3200);
  }, [act, perform]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleSleep = useCallback(() => {
    window.clearTimeout(actionTimer.current);
    if (asleep()) {
      act('wake');
      perform('sleepy', 2200, undefined, pick(['Huh? Whuzzat? I was awake!', "Good mornin'... *yawn*"]));
    } else {
      act('sleep');
      busyRef.current = false;
      say(pick(['Night night, hooman...', 'Just resting my eyes...', 'Tuck me in?']));
    }
  }, [act, perform, say]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- naughty ----------
  const doTrick = useCallback((key?: TrickKey) => {
    if (asleep()) return snore();
    const trick = key ?? pick(TRICK_KEYS.filter((k) => k !== lastTrick.current));
    lastTrick.current = trick;
    act('trick', trick);
    if (trick === 'zoomies') window.petAPI?.zoomies();
    // after every trick: the innocent "who, me?" face
    perform(trick, TRICK_MS[trick], () => perform('cheeky', 2200));
  }, [act, perform]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let id: number;
    const loop = () => {
      // high happiness + energy = more mischief
      const delay = baseRef.current === 'excited' ? 7_000 + Math.random() * 5_000 : 10_000 + Math.random() * 8_000;
      id = window.setTimeout(() => {
        const playful = ['idle', 'happy', 'excited'].includes(baseRef.current);
        if (settingsRef.current.naughty && playful && !busyRef.current && !lowRef.current) doTrick();
        loop();
      }, delay);
    };
    loop();
    return () => window.clearTimeout(id);
  }, [doTrick]);

  // ---------- being carried ----------
  const pickUp = useCallback(() => {
    window.clearTimeout(actionTimer.current);
    busyRef.current = true;
    show('carried');
  }, [show]);

  const putDown = useCallback(() => {
    perform('happy', 1500, undefined, pick(['Nice spot!', 'I like it here.', 'Again! Again!']));
  }, [perform]);

  // ---------- settings ----------
  const toggleNaughty = useCallback(() => {
    const naughty = !settingsRef.current.naughty;
    say(naughty ? 'Hehehe... freedom!' : "Fine. I'll be good. For now.");
    setSettings((s) => ({ ...s, naughty }));
  }, [say]);

  const setSize = useCallback((size: number) => setSettings((s) => ({ ...s, size })), []);
  const toggleTestBattery = useCallback(() => setTestBattery((t) => !t), []);

  // ---------- battery watching ----------
  useEffect(() => {
    const wasLow = lowRef.current;
    lowRef.current = batteryLow;
    if (batteryLow && !wasLow) {
      window.clearTimeout(actionTimer.current); // interrupt whatever he's doing
      busyRef.current = false;
      show('battery', false);
      warnBattery();
    } else if (!batteryLow && wasLow) {
      if (battery.charging) perform('excited', 2600, undefined, "Charger! I'm saved! Thank you hooman!");
      else { rest(); say('Phew... false alarm.'); }
    }
  }, [batteryLow, battery.charging, show, warnBattery, perform, rest, say]);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (lowRef.current && !busyRef.current) warnBattery();
    }, BATTERY_NAG_MS);
    return () => window.clearInterval(id);
  }, [warnBattery]);

  // ---------- blinking ----------
  useEffect(() => {
    let id: number;
    const loop = () => {
      id = window.setTimeout(() => {
        setBlinking(true);
        window.setTimeout(() => setBlinking(false), 140);
        loop();
      }, 2200 + Math.random() * 3800);
    };
    loop();
    return () => window.clearTimeout(id);
  }, []);

  // ---------- idle glances ----------
  useEffect(() => {
    const id = window.setInterval(() => {
      const key = expressionRef.current;
      if (EXPRESSIONS[key].look) return;
      setLook([Math.random() * 8 - 4, Math.random() * 5 - 2]);
    }, 2500);
    return () => window.clearInterval(id);
  }, []);

  // ---------- hello ----------
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (careRef.current.asleep) say('Zzz...');
      else say(careRef.current.activity.length ? 'You came back! I missed you!' : 'Hi hooman! I live here now.');
    }, 600);
    return () => window.clearTimeout(id);
  }, [say]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    settings, expression, bubble, blinking, look, testBattery,
    care, mood: base, messy: isMessy(care),
    feed, play, pet, groom, toggleSleep, doTrick, pickUp, putDown,
    toggleNaughty, setSize, toggleTestBattery,
  };
}
