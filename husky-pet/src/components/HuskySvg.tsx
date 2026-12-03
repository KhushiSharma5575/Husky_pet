import type { CSSProperties, MouseEventHandler, PointerEventHandler } from 'react';
import type { ExpressionKey } from '../types';
import { EXPRESSIONS } from '../pet/expressions';
import { Eye, Mouth } from './Face';

export interface PetPointerHandlers {
  onPointerDown: PointerEventHandler<SVGSVGElement>;
  onPointerMove: PointerEventHandler<SVGSVGElement>;
  onPointerUp: PointerEventHandler<SVGSVGElement>;
  onContextMenu: MouseEventHandler<SVGSVGElement>;
  /** fired when the cursor enters / leaves the painted puppy */
  onPetEnter: () => void;
  onPetLeave: () => void;
}

interface Props {
  expression: ExpressionKey;
  messy: boolean;
  blinking: boolean;
  look: [number, number];
  handlers: PetPointerHandlers;
}

const EYE_L = { cx: 155, cy: 152 };
const EYE_R = { cx: 245, cy: 152 };

/**
 * The Husky, drawn as layered SVG. Each body part is its own group so CSS
 * (see styles/pet.css) can animate it per mood via the `m-<expression>` class.
 */
export function HuskySvg({ expression, messy, blinking, look, handlers }: Props) {
  const expr = EXPRESSIONS[expression];
  const { onPetEnter, onPetLeave, ...svgHandlers } = handlers;

  return (
    <svg
      id="pet"
      viewBox="0 0 400 420"
      className={`m-${expression}${messy ? ' messy' : ''}`}
      style={{ '--lx': `${look[0]}px`, '--ly': `${look[1]}px` } as CSSProperties}
      {...svgHandlers}
    >
      <defs>
        <radialGradient id="furGrey" cx=".4" cy=".28" r=".85">
          <stop offset="0" stopColor="#c7d0dc" /><stop offset=".55" stopColor="#97a2b2" /><stop offset="1" stopColor="#6c7787" />
        </radialGradient>
        <radialGradient id="furDark" cx=".4" cy=".3" r=".9">
          <stop offset="0" stopColor="#9aa5b4" /><stop offset="1" stopColor="#5b6576" />
        </radialGradient>
        <radialGradient id="furWhite" cx=".42" cy=".3" r=".85">
          <stop offset="0" stopColor="#ffffff" /><stop offset=".6" stopColor="#f4f7fb" /><stop offset="1" stopColor="#d9e1ec" />
        </radialGradient>
        <linearGradient id="earPink" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6a9bd" /><stop offset="1" stopColor="#ffd6e0" />
        </linearGradient>
        <radialGradient id="iris" cx=".5" cy=".38" r=".65">
          <stop offset="0" stopColor="#f3fcff" /><stop offset=".3" stopColor="#a9e2ff" /><stop offset=".72" stopColor="#55aef0" /><stop offset="1" stopColor="#2a6db4" />
        </radialGradient>
        <radialGradient id="noseG" cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#555a68" /><stop offset="1" stopColor="#13151b" />
        </radialGradient>
        <linearGradient id="collarG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b3d8f9" /><stop offset="1" stopColor="#6aa4e2" />
        </linearGradient>
        <linearGradient id="tagG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3c9" /><stop offset="1" stopColor="#e3bf66" />
        </linearGradient>
        <linearGradient id="tongueG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffa3b8" /><stop offset="1" stopColor="#ef6f8e" />
        </linearGradient>
        {/* fluffy fur edge */}
        <filter id="fur" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={4} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={7} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="blur6"><feGaussianBlur stdDeviation={6} /></filter>
      </defs>

      <ellipse cx={200} cy={398} rx={118} ry={13} fill="#3e5078" opacity={0.2} filter="url(#blur6)" />

      <g id="whole" onMouseEnter={onPetEnter} onMouseLeave={onPetLeave}>
        {/* TAIL */}
        <g id="tail" filter="url(#fur)">
          <path d="M262,338 C318,342 362,300 352,238 C346,200 318,184 300,196 C322,222 320,268 296,292 C282,306 268,312 258,318 Z" fill="url(#furGrey)" />
          <path d="M266,334 C312,334 344,298 340,252 C330,282 304,306 264,322 Z" fill="url(#furWhite)" />
          <ellipse cx={322} cy={206} rx={22} ry={13} transform="rotate(32 322 206)" fill="#f7f9fc" />
        </g>

        {/* BODY */}
        <g id="body" filter="url(#fur)">
          <ellipse cx={122} cy={352} rx={44} ry={36} fill="url(#furGrey)" />
          <ellipse cx={278} cy={352} rx={44} ry={36} fill="url(#furGrey)" />
          <ellipse cx={200} cy={315} rx={96} ry={80} fill="url(#furGrey)" />
          <ellipse cx={200} cy={326} rx={62} ry={72} fill="url(#furWhite)" />
          <path d="M150,300 Q147,360 150,386 L188,386 Q191,350 188,300 Z" fill="url(#furWhite)" />
          <path d="M212,300 Q209,350 212,386 L250,386 Q253,360 250,300 Z" fill="url(#furWhite)" />
          <ellipse cx={167} cy={387} rx={29} ry={17} fill="url(#furWhite)" />
          <ellipse cx={233} cy={387} rx={29} ry={17} fill="url(#furWhite)" />
          <path d="M148,258 L162,284 L172,266 L186,292 L200,270 L214,292 L228,266 L238,284 L252,258 Z" fill="#f6f8fb" />
        </g>
        <g stroke="#c4cedc" strokeWidth={2.6} strokeLinecap="round">
          <path d="M159,380 v10 M172,380 v10" />
          <path d="M228,380 v10 M241,380 v10" />
        </g>

        {/* COLLAR */}
        <g id="collar">
          <path d="M132,248 Q200,292 268,248 L270,265 Q200,311 130,265 Z" fill="url(#collarG)" stroke="#5b8fcc" strokeWidth={1.5} />
          <path d="M140,258 Q200,296 260,258" fill="none" stroke="#ffffff" strokeOpacity={0.45} strokeWidth={2} />
          <circle cx={200} cy={290} r={5} fill="none" stroke="#d4b058" strokeWidth={3} />
          <g transform="translate(200 305)">
            <g fill="url(#tagG)" stroke="#c9a24c" strokeWidth={1}>
              <circle cx={-16} cy={-6} r={7} /><circle cx={-16} cy={6} r={7} />
              <circle cx={16} cy={-6} r={7} /><circle cx={16} cy={6} r={7} />
              <rect x={-17} y={-8} width={34} height={16} rx={4} />
            </g>
            <text x={0} y={3} textAnchor="middle" fontSize={7.5} fontWeight={800} fill="#8a6a1f" fontFamily="Segoe UI, sans-serif">HUSKY</text>
          </g>
        </g>

        {/* body dirt */}
        <g id="mess2">
          <ellipse cx={160} cy={336} rx={16} ry={9} fill="#a07d58" opacity={0.5} />
          <ellipse cx={236} cy={390} rx={12} ry={6} fill="#a07d58" opacity={0.55} />
          <ellipse cx={290} cy={340} rx={10} ry={7} fill="#a07d58" opacity={0.45} />
          <g fill="none" stroke="#9fb08a" strokeWidth={3} strokeLinecap="round">
            <path className="stink" d="M330,300 q8,-8 0,-16 q-8,-8 0,-16" />
            <path className="stink" d="M348,310 q8,-8 0,-16 q-8,-8 0,-16" />
          </g>
        </g>

        {/* HEAD */}
        <g id="head">
          <g id="earL">
            <path d="M112,128 C98,80 104,40 126,20 C150,38 172,72 182,100 Z" fill="url(#furDark)" filter="url(#fur)" />
            <path d="M124,112 C118,80 122,54 132,40 C146,58 160,80 166,100 Z" fill="url(#earPink)" />
            <path d="M122,120 C130,104 142,100 152,108 C142,112 133,116 122,120 Z" fill="#fff" filter="url(#fur)" />
          </g>
          <g id="earR">
            <path d="M288,128 C302,80 296,40 274,20 C250,38 228,72 218,100 Z" fill="url(#furDark)" filter="url(#fur)" />
            <path d="M276,112 C282,80 278,54 268,40 C254,58 240,80 234,100 Z" fill="url(#earPink)" />
            <path d="M278,120 C270,104 258,100 248,108 C258,112 267,116 278,120 Z" fill="#fff" filter="url(#fur)" />
          </g>

          <g filter="url(#fur)">
            <ellipse cx={200} cy={165} rx={111} ry={95} fill="url(#furGrey)" />
            <path d="M102,212 C92,172 110,124 142,122 C166,120 186,136 191,160 Q200,186 209,160 C214,136 234,120 258,122 C290,124 308,172 298,212 C290,252 250,263 200,263 C150,263 110,252 102,212 Z" fill="url(#furWhite)" />
            <path d="M106,194 L84,205 L104,214 L89,231 L118,228 Z" fill="#f2f5f9" />
            <path d="M294,194 L316,205 L296,214 L311,231 L282,228 Z" fill="#f2f5f9" />
          </g>
          <ellipse cx={200} cy={96} rx={52} ry={22} fill="#fff" opacity={0.22} filter="url(#blur6)" />

          <ellipse id="browL" className="brow" cx={158} cy={108} rx={14} ry={8} fill="#fbfcfe" />
          <ellipse id="browR" className="brow" cx={242} cy={108} rx={14} ry={8} fill="#fbfcfe" />

          <ellipse cx={200} cy={240} rx={40} ry={10} fill="#c3cddb" opacity={0.5} />
          <ellipse cx={200} cy={210} rx={48} ry={35} fill="url(#furWhite)" />

          <ellipse className="blush" cx={131} cy={207} rx={17} ry={9} fill="#ffaec4" opacity={0.5} />
          <ellipse className="blush" cx={269} cy={207} rx={17} ry={9} fill="#ffaec4" opacity={0.5} />

          <g id="eyes" className={blinking ? 'blinking' : undefined}>
            <Eye kind={expr.eyes[0]} {...EYE_L} />
            <Eye kind={expr.eyes[1]} {...EYE_R} />
          </g>

          <path d="M182,190 Q200,182 218,190 Q220,201 207,208 Q200,213 193,208 Q180,201 182,190 Z" fill="url(#noseG)" />
          <ellipse cx={193} cy={191} rx={6} ry={2.6} fill="#fff" opacity={0.75} />

          <Mouth kind={expr.mouth} />

          {/* stolen sock */}
          <g id="propSock" className="fx">
            <g transform="rotate(-28 214 232)">
              <rect x={204} y={222} width={24} height={58} rx={8} fill="#ffffff" stroke="#d5dceb" strokeWidth={1.5} />
              <rect x={204} y={234} width={24} height={7} fill="#8fc1f2" />
              <rect x={204} y={248} width={24} height={7} fill="#ff9fb5" />
              <ellipse cx={236} cy={276} rx={20} ry={12} fill="#ffffff" stroke="#d5dceb" strokeWidth={1.5} />
              <ellipse cx={246} cy={276} rx={9} ry={9} fill="#ff9fb5" />
            </g>
          </g>

          {/* messy head */}
          <g id="mess">
            <path d="M168,74 l-6,-16 l10,10 l2,-18 l6,18 l8,-12 l-2,18 Z" fill="#8e99a8" />
            <path d="M232,78 l8,-14 l0,12 l10,-10 l-4,16 Z" fill="#8e99a8" />
            <ellipse cx={252} cy={232} rx={10} ry={6} fill="#a07d58" opacity={0.55} />
            <ellipse cx={140} cy={150} rx={7} ry={5} fill="#a07d58" opacity={0.45} />
          </g>
        </g>
      </g>

      {/* CARE PROPS */}
      <g id="fxBowl" className="fx">
        <path d="M140,392 Q144,418 200,419 Q256,418 260,392 Z" fill="#79b3ec" />
        <ellipse cx={200} cy={392} rx={60} ry={12} fill="#a9d2f7" />
        <ellipse cx={200} cy={393} rx={50} ry={8} fill="#5d8fc4" />
        <g id="kibble" fill="#b97a45">
          <circle cx={178} cy={391} r={5} /><circle cx={190} cy={388} r={5} /><circle cx={203} cy={390} r={5} />
          <circle cx={215} cy={388} r={5} /><circle cx={226} cy={392} r={5} /><circle cx={197} cy={394} r={4.5} />
          <circle cx={210} cy={395} r={4.5} />
        </g>
        <path d="M188,407 q12,5 24,0" fill="none" stroke="#ffffff" strokeOpacity={0.6} strokeWidth={2.5} strokeLinecap="round" />
      </g>
      <g id="fxBall" className="fx">
        <g className="ball">
          <circle cx={346} cy={378} r={18} fill="#ff8fa8" />
          <path d="M330,370 Q346,382 362,370" fill="none" stroke="#fff" strokeWidth={3} />
          <circle cx={340} cy={371} r={4} fill="#fff" opacity={0.6} />
        </g>
      </g>
      <g id="fxBrush" className="fx">
        <g className="brush">
          <rect x={262} y={292} width={64} height={12} rx={6} fill="#d1a272" transform="rotate(-18 262 298)" />
          <rect x={226} y={284} width={40} height={22} rx={8} fill="#8fc1f2" transform="rotate(-18 246 295)" />
          <g stroke="#f6f8fb" strokeWidth={3} strokeLinecap="round" transform="rotate(-18 246 295)">
            <path d="M232,308 v8 M240,308 v8 M248,308 v8 M256,308 v8 M264,308 v8" />
          </g>
        </g>
      </g>
      <g id="fxSoap" className="fx" fill="#ffffff" fillOpacity={0.8} stroke="#bfe3ff" strokeWidth={2}>
        <circle className="heart" cx={130} cy={300} r={8} />
        <circle className="heart" cx={280} cy={260} r={6} />
        <circle className="heart" cx={110} cy={250} r={5} />
      </g>

      {/* EFFECTS */}
      <g id="fxHearts" className="fx" fill="#ff7aa2">
        <path className="heart" d="M300,90 c0,-7 9,-7 9,0 c0,-7 9,-7 9,0 c0,8 -9,12 -9,17 c0,-5 -9,-9 -9,-17Z" />
        <path className="heart" d="M80,110 c0,-6 8,-6 8,0 c0,-6 8,-6 8,0 c0,7 -8,10 -8,15 c0,-5 -8,-8 -8,-15Z" />
        <path className="heart" d="M320,150 c0,-5 7,-5 7,0 c0,-5 7,-5 7,0 c0,6 -7,9 -7,13 c0,-4 -7,-7 -7,-13Z" />
      </g>
      <g id="fxZzz" className="fx" fill="#7d8fd8" fontFamily="Segoe UI, sans-serif" fontWeight={800}>
        <text className="z" x={290} y={96} fontSize={22}>z</text>
        <text className="z" x={290} y={96} fontSize={28}>Z</text>
        <text className="z" x={290} y={96} fontSize={34}>Z</text>
      </g>
      <g id="fxSparkle" className="fx" stroke="#ffc94d" strokeWidth={4} strokeLinecap="round">
        <line x1={318} y1={78} x2={332} y2={68} />
        <line x1={322} y1={94} x2={340} y2={94} />
        <line x1={318} y1={110} x2={332} y2={118} />
      </g>
      <g id="fxWaves" className="fx" fill="none" stroke="#8fa3e8" strokeWidth={4} strokeLinecap="round">
        <path d="M118,52 q-14,-16 0,-32" />
        <path d="M100,60 q-22,-24 0,-48" />
        <path d="M82,68 q-30,-32 0,-64" />
      </g>
      <g id="fxPaper" className="fx" fill="#ffffff" stroke="#c9d3e4" strokeWidth={1.2}>
        <rect className="bit" x={120} y={250} width={16} height={12} rx={1} />
        <rect className="bit" x={262} y={240} width={14} height={18} rx={1} />
        <rect className="bit" x={96} y={290} width={12} height={10} rx={1} />
        <rect className="bit" x={296} y={276} width={16} height={11} rx={1} />
        <rect className="bit" x={180} y={270} width={12} height={14} rx={1} />
        <rect className="bit" x={226} y={262} width={10} height={13} rx={1} />
      </g>
      <g id="fxHmph" className="fx" fill="#8f97b2" fontFamily="Segoe UI, sans-serif" fontWeight={800} fontSize={26}>
        <text x={306} y={150}>hmph</text>
      </g>
      <g id="fxBattery" className="fx">
        <rect x={300} y={48} width={56} height={28} rx={6} fill="#fff" stroke="#e2556b" strokeWidth={4} />
        <rect x={356} y={56} width={6} height={12} rx={2} fill="#e2556b" />
        <rect className="lvl" x={306} y={54} width={10} height={16} rx={2} fill="#ef5b6f" />
        <text x={328} y={105} textAnchor="middle" fontSize={22} fontWeight={900} fill="#e2556b" fontFamily="Segoe UI, sans-serif">!</text>
      </g>
    </svg>
  );
}
