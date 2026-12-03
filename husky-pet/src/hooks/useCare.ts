import { useCallback, useEffect, useRef, useState } from 'react';
import type { CareAction, CareState, TrickKey } from '../types';
import { STORAGE_KEY, applyAction, loadCare, newlyUnlocked, passTime } from '../pet/care';
import type { Achievement } from '../pet/care';

const TICK_MS = 10_000;

/** Care stats that drift over time, respond to actions and persist locally. */
export function useCare(onUnlock: (a: Achievement) => void) {
  const [care, setCare] = useState<CareState>(loadCare);
  const careRef = useRef(care);
  careRef.current = care;
  const unlockRef = useRef(onUnlock);
  unlockRef.current = onUnlock;

  // persist
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(care));
  }, [care]);

  // time passes
  useEffect(() => {
    const id = window.setInterval(() => setCare((c) => passTime(c, TICK_MS / 60_000)), TICK_MS);
    return () => window.clearInterval(id);
  }, []);

  // achievements
  const announced = useRef(new Set<string>());
  useEffect(() => {
    const fresh = newlyUnlocked(care).filter((a) => !announced.current.has(a.id));
    if (!fresh.length) return;
    fresh.forEach((a) => announced.current.add(a.id));
    setCare((c) => ({
      ...c,
      achievements: [...c.achievements, ...fresh.map((a) => a.id).filter((id) => !c.achievements.includes(id))],
    }));
    fresh.forEach((a) => unlockRef.current(a));
  }, [care]);

  const act = useCallback((action: CareAction, trick?: TrickKey) => {
    setCare((c) => applyAction(c, action, trick));
  }, []);

  return { care, careRef, act };
}
