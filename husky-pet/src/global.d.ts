import type { MenuAction, MenuState } from './types';

interface PetAPI {
  setIgnoreMouse(ignore: boolean): void;
  moveBy(dx: number, dy: number): void;
  zoomies(): void;
  showMenu(state: MenuState): void;
  onMenuAction(callback: (action: MenuAction) => void): () => void;
}

interface BatteryManager extends EventTarget {
  readonly level: number;
  readonly charging: boolean;
}

declare global {
  interface Window {
    /** Present when running inside the Electron desktop shell. */
    petAPI?: PetAPI;
  }
  interface Navigator {
    getBattery?: () => Promise<BatteryManager>;
  }
}

export {};
