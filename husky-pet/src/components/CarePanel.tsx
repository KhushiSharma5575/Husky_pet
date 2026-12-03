import { motion } from 'framer-motion';
import { Award, Bone, Brush, Drumstick, Hand, Heart, Moon, Sparkles, Sun, Volleyball, X, Zap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { CareState, MoodKey, StatKey } from '../types';
import { ACHIEVEMENTS, timeAgo } from '../pet/care';
import { MOOD_LABELS } from '../pet/expressions';

const METERS: { key: StatKey; label: string; icon: LucideIcon; bar: string }[] = [
  { key: 'food', label: 'Hunger', icon: Drumstick, bar: 'from-amber-300 to-orange-400' },
  { key: 'happiness', label: 'Happiness', icon: Heart, bar: 'from-pink-300 to-rose-400' },
  { key: 'energy', label: 'Energy', icon: Zap, bar: 'from-sky-300 to-indigo-400' },
  { key: 'cleanliness', label: 'Clean', icon: Sparkles, bar: 'from-teal-200 to-emerald-400' },
];

interface Props {
  care: CareState;
  mood: MoodKey;
  messy: boolean;
  onFeed: () => void;
  onPlay: () => void;
  onPet: () => void;
  onGroom: () => void;
  onSleep: () => void;
  onClose: () => void;
  onHover: (hovered: boolean) => void;
}

function Meter({ label, icon: Icon, value, bar }: { label: string; icon: LucideIcon; value: number; bar: string }) {
  const low = value < 25;
  return (
    <div className="flex items-center gap-2">
      <Icon size={14} className={low ? 'text-rose-500' : 'text-slate-500'} strokeWidth={2.4} />
      <span className="w-[62px] text-[11px] font-semibold text-slate-600">{label}</span>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200/70">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${low ? 'from-rose-300 to-rose-500' : bar}`}
          initial={false}
          animate={{ width: `${Math.max(3, value)}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        />
      </div>
      <span className={`w-6 text-right text-[11px] font-bold tabular-nums ${low ? 'text-rose-500' : 'text-slate-500'}`}>
        {Math.round(value)}
      </span>
    </div>
  );
}

function ActionButton({ icon: Icon, label, onClick, tint, disabled }: {
  icon: LucideIcon; label: string; onClick: () => void; tint: string; disabled?: boolean;
}) {
  return (
    <motion.button
      type="button"
      whileHover={disabled ? undefined : { y: -2 }}
      whileTap={disabled ? undefined : { scale: 0.88 }}
      onClick={onClick}
      disabled={disabled}
      className="flex w-[44px] flex-col items-center gap-1 disabled:opacity-35"
    >
      <span className={`flex h-10 w-10 items-center justify-center rounded-2xl shadow-sm ${tint}`}>
        <Icon size={18} strokeWidth={2.4} />
      </span>
      <span className="text-[10px] font-semibold text-slate-600">{label}</span>
    </motion.button>
  );
}

/** Small floating care card that appears above the puppy. */
export function CarePanel({ care, mood, messy, onFeed, onPlay, onPet, onGroom, onSleep, onClose, onHover }: Props) {
  const moodLabel = MOOD_LABELS[mood];
  const asleep = care.asleep;
  const unlocked = new Set(care.achievements);
  const recent = care.activity.slice(0, 2);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 380, damping: 26 }}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      className="w-[260px] rounded-3xl border border-white/70 bg-gradient-to-b from-white/95 to-[#f1efff]/95 p-3.5 shadow-[0_12px_30px_rgba(60,75,130,0.28)]"
    >
      {/* header */}
      <div className="mb-2.5 flex items-center gap-2">
        <span className="text-[15px] font-extrabold text-slate-700">Husky</span>
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${moodLabel.tone}`}>{moodLabel.text}</span>
        {messy && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">Messy</span>}
        <button type="button" onClick={onClose} className="ml-auto rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
          <X size={14} strokeWidth={2.6} />
        </button>
      </div>

      {/* meters */}
      <div className="space-y-1.5">
        {METERS.map((m) => (
          <Meter key={m.key} label={m.label} icon={m.icon} value={care.stats[m.key]} bar={m.bar} />
        ))}
      </div>

      {/* actions */}
      <div className="mt-3 flex justify-between">
        <ActionButton icon={Bone} label="Feed" onClick={onFeed} disabled={asleep} tint="bg-amber-100 text-amber-600" />
        <ActionButton icon={Volleyball} label="Play" onClick={onPlay} disabled={asleep} tint="bg-pink-100 text-pink-500" />
        <ActionButton icon={Hand} label="Pet" onClick={onPet} tint="bg-rose-100 text-rose-500" />
        <ActionButton icon={Brush} label="Groom" onClick={onGroom} disabled={asleep} tint="bg-teal-100 text-teal-600" />
        <ActionButton
          icon={asleep ? Sun : Moon}
          label={asleep ? 'Wake' : 'Sleep'}
          onClick={onSleep}
          tint="bg-indigo-100 text-indigo-500"
        />
      </div>

      {/* activity + achievements */}
      <div className="mt-3 border-t border-slate-200/70 pt-2">
        {recent.length > 0 ? (
          recent.map((a) => (
            <div key={a.at + a.text} className="flex justify-between text-[10.5px] text-slate-500">
              <span>{a.text}</span>
              <span className="text-slate-400">{timeAgo(a.at)}</span>
            </div>
          ))
        ) : (
          <div className="text-[10.5px] text-slate-400">No adventures yet. Try feeding him!</div>
        )}
        <div className="mt-1.5 flex items-center gap-1">
          {ACHIEVEMENTS.map((a) => (
            <span
              key={a.id}
              title={unlocked.has(a.id) ? a.label : `${a.label}: ${a.hint}`}
              className={`flex h-5 w-5 items-center justify-center rounded-full ${
                unlocked.has(a.id) ? 'bg-gradient-to-br from-amber-200 to-amber-400 text-amber-800' : 'bg-slate-100 text-slate-300'
              }`}
            >
              <Award size={11} strokeWidth={2.6} />
            </span>
          ))}
          <span className="ml-1 text-[10px] font-semibold text-slate-400">
            {care.achievements.length}/{ACHIEVEMENTS.length} badges
          </span>
        </div>
      </div>
    </motion.div>
  );
}
