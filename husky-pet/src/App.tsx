import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { HuskySvg } from './components/HuskySvg';
import { SpeechBubble } from './components/SpeechBubble';
import { CarePanel } from './components/CarePanel';
import { usePetBrain } from './hooks/usePetBrain';
import { useDesktopWindow } from './hooks/useDesktopWindow';
import { EXPRESSIONS, TRICK_KEYS } from './pet/expressions';
import type { MenuState } from './types';

const PANEL_AUTO_CLOSE_MS = 12_000;
const PET_ASPECT = 420 / 400; // svg viewBox height / width
const BUBBLE_ROOM = 64; // space kept between the pet and the panel for the speech bubble

export default function App() {
  const brain = usePetBrain();
  const [panelOpen, setPanelOpen] = useState(false);
  const panelHovered = useRef(false);
  const closeTimer = useRef<number>(undefined);

  const scheduleClose = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      if (!panelHovered.current) setPanelOpen(false);
    }, PANEL_AUTO_CLOSE_MS);
  }, []);

  const openPanel = useCallback(() => {
    setPanelOpen(true);
    scheduleClose();
  }, [scheduleClose]);

  const desktop = useDesktopWindow({
    onClick: () => { brain.pet(); openPanel(); },
    onDragStart: brain.pickUp,
    onDragEnd: brain.putDown,
    getMenuState: (): MenuState => ({
      ...brain.settings,
      testBattery: brain.testBattery,
      tricks: TRICK_KEYS.map((key) => ({ key, label: EXPRESSIONS[key].label! })),
    }),
  });

  const onPanelHover = useCallback((hovered: boolean) => {
    panelHovered.current = hovered;
    desktop.setZone('panel', hovered);
    if (!hovered) scheduleClose();
  }, [desktop, scheduleClose]);

  const closePanel = useCallback(() => {
    setPanelOpen(false);
    panelHovered.current = false;
    desktop.setZone('panel', false); // the panel vanishes under the cursor: no mouseleave will fire
  }, [desktop]);

  // actions chosen in the right-click menu
  useEffect(() => {
    return window.petAPI?.onMenuAction((action) => {
      switch (action.type) {
        case 'openPanel': return openPanel();
        case 'trick': return brain.doTrick(action.value);
        case 'naughty': return brain.toggleNaughty();
        case 'size': return brain.setSize(action.value);
        case 'testBattery': return brain.toggleTestBattery();
      }
    });
  }, [openPanel, brain.doTrick, brain.toggleNaughty, brain.setSize, brain.toggleTestBattery]);

  const size = brain.settings.size;

  return (
    <div className="relative h-full w-full">
      {/* care panel floats above the pet + speech bubble */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{ bottom: size * PET_ASPECT + BUBBLE_ROOM + 4 }}
      >
        <AnimatePresence>
          {panelOpen && (
            <CarePanel
              care={brain.care}
              mood={brain.mood}
              messy={brain.messy}
              onFeed={brain.feed}
              onPlay={brain.play}
              onPet={brain.pet}
              onGroom={brain.groom}
              onSleep={brain.toggleSleep}
              onClose={closePanel}
              onHover={onPanelHover}
            />
          )}
        </AnimatePresence>
      </div>

      {/* the puppy, sitting at the bottom of the window */}
      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 transition-[width] duration-300" style={{ width: size }}>
        <SpeechBubble bubble={brain.bubble} />
        <HuskySvg
          expression={brain.expression}
          messy={brain.messy}
          blinking={brain.blinking}
          look={brain.look}
          handlers={desktop.pet}
        />
      </div>
    </div>
  );
}
