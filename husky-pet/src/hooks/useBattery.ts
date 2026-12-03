import { useEffect, useState } from 'react';

export interface BatteryStatus {
  /** 0..1, or null when the device reports no battery info */
  level: number | null;
  charging: boolean;
}

/** Live laptop battery status (Chromium Battery Status API). */
export function useBattery(): BatteryStatus {
  const [status, setStatus] = useState<BatteryStatus>({ level: null, charging: true });

  useEffect(() => {
    let alive = true;
    let battery: Awaited<ReturnType<NonNullable<Navigator['getBattery']>>> | null = null;
    const sync = () => battery && setStatus({ level: battery.level, charging: battery.charging });

    navigator.getBattery?.().then((b) => {
      if (!alive) return;
      battery = b;
      b.addEventListener('levelchange', sync);
      b.addEventListener('chargingchange', sync);
      sync();
    });

    return () => {
      alive = false;
      battery?.removeEventListener('levelchange', sync);
      battery?.removeEventListener('chargingchange', sync);
    };
  }, []);

  return status;
}
