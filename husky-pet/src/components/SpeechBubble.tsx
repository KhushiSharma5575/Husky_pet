import { AnimatePresence, motion } from 'framer-motion';
import type { Bubble } from '../types';

/** Speech bubble that pops in above the puppy's head. */
export function SpeechBubble({ bubble }: { bubble: Bubble | null }) {
  return (
    <div className="pointer-events-none absolute bottom-full left-1/2 mb-1 flex w-[270px] -translate-x-1/2 justify-center">
      <AnimatePresence mode="wait">
        {bubble && (
          <motion.div
            key={bubble.id}
            initial={{ opacity: 0, y: 8, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            className={`relative max-w-[260px] rounded-2xl px-3 py-1.5 text-center text-[13px] font-semibold leading-snug shadow-[0_6px_16px_rgba(40,55,90,0.25)] ${
              bubble.alert ? 'bg-rose-50 text-rose-600' : 'bg-white text-slate-700'
            }`}
          >
            {bubble.text}
            <span
              className={`absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 rounded-[2px] ${
                bubble.alert ? 'bg-rose-50' : 'bg-white'
              }`}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
