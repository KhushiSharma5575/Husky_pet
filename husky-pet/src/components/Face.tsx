import type { EyeKind, MouthKind } from '../types';

const INK = '#1d2230';
const LID_FUR = '#f2f5f9';

function OpenEye({ cx, cy, big }: { cx: number; cy: number; big: boolean }) {
  return (
    <g className="eye" style={{ transformOrigin: `${cx}px ${cy}px` }}>
      <ellipse cx={cx} cy={cy} rx={22} ry={24} fill={INK} />
      <g className="look">
        <ellipse cx={cx} cy={cy + 1} rx={18.5} ry={20.5} fill="url(#iris)" />
        <circle cx={cx + 1} cy={cy + 4} r={big ? 10 : 9} fill="#0e1220" />
        <circle cx={cx - 6} cy={cy - 7} r={big ? 8 : 6.5} fill="#fff" />
        <circle cx={cx + 7} cy={cy + 9} r={big ? 3.6 : 2.6} fill="#fff" />
        {big && <circle cx={cx + 8} cy={cy - 8} r={2} fill="#fff" />}
      </g>
    </g>
  );
}

/** Upper eyelid: dy=0 sleepy, negative = only slightly closed (sly). */
function Lid({ cx, cy, dy }: { cx: number; cy: number; dy: number }) {
  return (
    <>
      <path
        d={`M${cx - 25},${cy - 27} L${cx + 25},${cy - 27} L${cx + 25},${cy - 1 + dy} Q${cx},${cy + 6 + dy} ${cx - 25},${cy - 1 + dy} Z`}
        fill={LID_FUR}
      />
      <path
        d={`M${cx - 22},${cy - 1 + dy} Q${cx},${cy + 6 + dy} ${cx + 22},${cy - 1 + dy}`}
        fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round"
      />
    </>
  );
}

export function Eye({ kind, cx, cy }: { kind: EyeKind; cx: number; cy: number }) {
  switch (kind) {
    case 'happy':
      return (
        <path d={`M${cx - 19},${cy + 6} Q${cx},${cy - 16} ${cx + 19},${cy + 6}`}
          fill="none" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
      );
    case 'closed':
      return (
        <path d={`M${cx - 18},${cy} Q${cx},${cy + 12} ${cx + 18},${cy}`}
          fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
      );
    default:
      return (
        <g>
          <OpenEye cx={cx} cy={cy} big={kind === 'big'} />
          {kind === 'sleepy' && <Lid cx={cx} cy={cy} dy={0} />}
          {kind === 'sly' && <Lid cx={cx} cy={cy} dy={-8} />}
        </g>
      );
  }
}

const line = { fill: 'none', stroke: '#2a2630', strokeWidth: 3.5, strokeLinecap: 'round' } as const;

function Tongue() {
  return (
    <>
      <path d="M186,234 Q200,228 214,234 Q216,262 200,266 Q184,262 186,234 Z" fill="url(#tongueG)" />
      <path d="M200,237 L200,252" stroke="#e0587b" strokeWidth={2} strokeLinecap="round" />
    </>
  );
}
const Smile = () => <path d="M200,219 Q189,231 177,222 M200,219 Q211,231 223,222" {...line} />;

export function Mouth({ kind }: { kind: MouthKind }) {
  return (
    <g>
      <path d="M200,211 L200,219" {...line} />
      {kind === 'smile' && <Smile />}
      {kind === 'open' && (
        <>
          <path d="M176,219 Q200,227 224,219 Q222,252 200,254 Q178,252 176,219 Z" fill="#5a2434" />
          <Tongue />
        </>
      )}
      {kind === 'cheeky' && (
        <>
          <path d="M205,224 Q215,221 221,227 Q224,244 213,247 Q204,242 205,224 Z" fill="url(#tongueG)" />
          <Smile />
        </>
      )}
      {kind === 'sad' && <path d="M185,233 Q200,222 215,233" {...line} />}
      {kind === 'yawn' && (
        <>
          <ellipse cx={200} cy={234} rx={12} ry={15} fill="#5a2434" />
          <ellipse cx={200} cy={242} rx={8} ry={5} fill="url(#tongueG)" />
        </>
      )}
      {kind === 'sleep' && <path d="M190,224 Q200,230 210,224" {...line} />}
      {kind === 'howl' && <ellipse cx={200} cy={232} rx={11} ry={14} fill="#5a2434" />}
      {kind === 'chomp' && <path d="M178,222 Q200,234 222,222" {...line} />}
      {kind === 'hmph' && <path d="M196,227 Q206,224 216,229" {...line} />}
    </g>
  );
}
