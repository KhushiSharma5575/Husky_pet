import { useMemo, useRef } from 'react';
import type { PetPointerHandlers } from '../components/HuskySvg';
import type { MenuState } from '../types';

interface Options {
  onClick: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  getMenuState: () => MenuState;
}

const DRAG_THRESHOLD = 4;

/**
 * Desktop behaviour for the transparent window:
 * - clicks pass through everywhere except "zones" (the puppy, the care panel)
 * - drag the puppy to move the window
 * - right-click the puppy for the native menu
 */
export function useDesktopWindow({ onClick, onDragStart, onDragEnd, getMenuState }: Options) {
  const opts = useRef({ onClick, onDragStart, onDragEnd, getMenuState });
  opts.current = { onClick, onDragStart, onDragEnd, getMenuState };

  const drag = useRef({ down: false, moved: false, startX: 0, startY: 0, lastX: 0, lastY: 0 });
  const zones = useRef(new Set<string>());

  return useMemo(() => {
    const api = () => window.petAPI;
    const update = () => api()?.setIgnoreMouse(zones.current.size === 0 && !drag.current.down);

    /** Mark an interactive area as hovered / not hovered. */
    const setZone = (name: string, hovered: boolean) => {
      if (hovered) zones.current.add(name);
      else zones.current.delete(name);
      update();
    };

    const pet: PetPointerHandlers = {
      onPetEnter: () => setZone('pet', true),
      onPetLeave: () => setZone('pet', false),
      onPointerDown: (e) => {
        if (e.button !== 0 || !zones.current.has('pet')) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { down: true, moved: false, startX: e.screenX, startY: e.screenY, lastX: e.screenX, lastY: e.screenY };
      },
      onPointerMove: (e) => {
        const d = drag.current;
        if (!d.down) return;
        if (!d.moved && Math.hypot(e.screenX - d.startX, e.screenY - d.startY) > DRAG_THRESHOLD) {
          d.moved = true;
          opts.current.onDragStart();
        }
        if (d.moved) {
          api()?.moveBy(e.screenX - d.lastX, e.screenY - d.lastY);
          d.lastX = e.screenX;
          d.lastY = e.screenY;
        }
      },
      onPointerUp: (e) => {
        const d = drag.current;
        if (!d.down) return;
        d.down = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
        if (d.moved) opts.current.onDragEnd();
        else opts.current.onClick();
        update();
      },
      onContextMenu: (e) => {
        e.preventDefault();
        api()?.showMenu(opts.current.getMenuState());
      },
    };

    return { pet, setZone };
  }, []);
}
