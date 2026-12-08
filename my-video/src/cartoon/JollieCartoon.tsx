import '@fontsource/anton/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/space-grotesk/700.css';
import type React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  spring,
  Track,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {Character, type Prop} from './Character';

/* ---------- Hand path: where her hand is on each frame ---------- */
type Key = {f: number; x: number; y: number; rot: number};
const REST = {x: 800, y: 1450, rot: -15};
const CHEST = {x: 690, y: 1230, rot: 0};
const MOUTH = {x: 600, y: 905, rot: -62};
const CHEEK = {x: 690, y: 860, rot: -25};
const WAVE = {x: 850, y: 980, rot: 0};

const HAND_KEYS: Key[] = [
  {f: 0, x: 790, y: 1310, rot: -25},
  {f: 18, ...MOUTH},
  {f: 50, ...MOUTH},
  {f: 64, ...REST},
  {f: 105, ...REST},
  {f: 120, ...CHEST},
  {f: 262, ...CHEST},
  {f: 280, ...REST},
  {f: 300, ...CHEEK},
  {f: 370, ...CHEEK},
  {f: 388, ...REST},
  {f: 420, ...REST},
  {f: 434, ...MOUTH},
  {f: 462, ...MOUTH},
  {f: 476, ...REST},
  {f: 600, ...REST},
  {f: 615, ...CHEST},
  {f: 800, ...CHEST},
  {f: 815, ...REST},
  {f: 990, ...REST},
  {f: 1005, ...WAVE},
  {f: 1065, ...WAVE},
];

const handAt = (f: number) => {
  let i = HAND_KEYS.findIndex((k) => k.f > f);
  if (i === -1) return HAND_KEYS[HAND_KEYS.length - 1];
  if (i === 0) i = 1;
  const a = HAND_KEYS[i - 1];
  const b = HAND_KEYS[i];
  const t = interpolate(f, [a.f, b.f], [0, 1], {easing: Easing.inOut(Easing.cubic)});
  return {x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, rot: a.rot + (b.rot - a.rot) * t};
};

const propAt = (f: number): Prop => {
  if (f < 55) return 'stick';
  if (f >= 108 && f < 272) return 'box';
  if (f >= 420 && f < 470) return 'stick';
  if (f >= 605 && f < 808) return 'stick';
  return 'none';
};

const stickEatenAt = (f: number) => {
  if (f < 60) return interpolate(f, [18, 50], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (f < 480) return interpolate(f, [434, 462], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return 0;
};

/* When she is speaking (matches the caption timing below) */
const TALK: [number, number][] = [
  [64, 105],
  [110, 268],
  [272, 418],
  [474, 598],
  [618, 808],
  [812, 988],
  [994, 1040],
];
const HAPPY: [number, number][] = [
  [64, 104],
  [340, 418],
  [1000, 1065],
];
const inRange = (f: number, r: [number, number][]) => r.some(([a, b]) => f >= a && f < b);

const mouthAt = (f: number) => {
  // eating: mouth open around the stick
  if ((f >= 16 && f < 52) || (f >= 432 && f < 464)) return 0.55;
  if (!inRange(f, TALK)) return 0;
  const v = Math.abs(Math.sin(f * 0.85) * 0.6 + Math.sin(f * 0.37 + 1.3) * 0.4);
  return 0.12 + v * 0.75;
};

const chewAt = (f: number) => {
  if ((f >= 50 && f < 66) || (f >= 462 && f < 478)) return 0.5 + 0.5 * Math.sin(f * 1.4);
  return 0;
};

const blinkAt = (f: number) => {
  const t = f % 96;
  return t < 3 ? 1 : t < 5 ? 0.5 : 0;
};

/* ---------- Room ---------- */
const Room: React.FC = () => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFF3E8" />
        <stop offset="1" stopColor="#FBDCC6" />
      </linearGradient>
      <linearGradient id="light" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.7" />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#wall)" />
    {/* window with soft light */}
    <rect x="70" y="250" width="300" height="440" rx="18" fill="#DDEFF7" stroke="#FFFFFF" strokeWidth="14" />
    <line x1="220" y1="250" x2="220" y2="690" stroke="#FFFFFF" strokeWidth="10" />
    <line x1="70" y1="470" x2="370" y2="470" stroke="#FFFFFF" strokeWidth="10" />
    <path d="M70,250 L520,1100 L0,1100 L0,250 Z" fill="url(#light)" opacity="0.5" />
    {/* shelf and plant */}
    <rect x="800" y="560" width="230" height="14" rx="7" fill="#E7B898" />
    <rect x="880" y="480" width="70" height="80" rx="10" fill="#D98C6A" />
    <path d="M915,480 C880,420 860,380 875,340 M915,480 C930,410 960,380 990,370 M915,480 C915,420 915,380 920,330" stroke="#6FA07A" strokeWidth="14" fill="none" strokeLinecap="round" />
  </svg>
);

/* ---------- Pop-ups from the script ---------- */
const Pop: React.FC<{delay: number; children: React.ReactNode; style: React.CSSProperties}> = ({delay, children, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - delay, fps, config: {damping: 14, stiffness: 160}});
  return <div style={{position: 'absolute', transform: `scale(${p})`, opacity: Math.min(1, p * 2), ...style}}>{children}</div>;
};

const chip: React.CSSProperties = {
  fontFamily: "'Space Grotesk', sans-serif",
  fontWeight: 700,
  fontSize: 46,
  color: '#3A1A0C',
  background: '#FFFFFF',
  border: '5px solid #FF9A62',
  borderRadius: 999,
  padding: '14px 30px',
  whiteSpace: 'nowrap',
};

const FlavourBox: React.FC<{color: string; label: string}> = ({color, label}) => (
  <div
    style={{
      width: 230,
      height: 290,
      borderRadius: 22,
      background: color,
      border: '6px solid rgba(0,0,0,0.12)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      boxShadow: '0 14px 30px rgba(120,60,30,0.25)',
    }}
  >
    <span style={{fontFamily: "'Anton', sans-serif", fontSize: 64, color: '#FFFFFF'}}>jollie</span>
    <span style={{fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: 30, color: '#3A1A0C'}}>{label}</span>
  </div>
);

const Sparkle: React.FC<{x: number; y: number; delay: number}> = ({x, y, delay}) => {
  const frame = useCurrentFrame();
  const s = Math.max(0, Math.sin((frame - delay) * 0.18));
  return (
    <svg viewBox="-50 -50 100 100" style={{position: 'absolute', left: x - 50, top: y - 50, width: 100, height: 100, transform: `scale(${s})`}}>
      <path d="M0,-46 C6,-8 8,-6 46,0 C8,6 6,8 0,46 C-6,8 -8,6 -46,0 C-8,-6 -6,-8 0,-46 Z" fill="#FFFFFF" stroke="#FFC57A" strokeWidth="4" />
    </svg>
  );
};

/* ---------- Captions: the script, word for word ---------- */
const Caption: React.FC<{say: string; en: string; pad?: string}> = ({say, en, pad = '0 80px 170px'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 200}, durationInFrames: 10});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', padding: pad}}>
      <div style={{opacity: p, transform: `translateY(${(1 - p) * 24}px)`, textAlign: 'center'}}>
        <p
          style={{
            margin: 0,
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 700,
            fontSize: 66,
            lineHeight: 1.15,
            color: '#FFFFFF',
            WebkitTextStroke: '6px #1B1210',
            textShadow: '0 4px 14px rgba(0,0,0,0.35)',
            paintOrder: 'stroke fill',
          }}
        >
          {say}
        </p>
        <p
          style={{
            margin: '18px auto 0',
            maxWidth: 860,
            fontFamily: "'Inter', sans-serif",
            fontWeight: 600,
            fontSize: 38,
            lineHeight: 1.3,
            color: '#FFFFFF',
            background: 'rgba(27,18,16,0.72)',
            borderRadius: 14,
            padding: '10px 18px',
          }}
        >
          {en}
        </p>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- The video ---------- */
export const JollieCartoon: React.FC<{captionPad?: string}> = ({captionPad}) => {
  const frame = useCurrentFrame();
  const hand = handAt(frame);
  const talking = inRange(frame, TALK);
  const tilt = (frame >= 272 && frame < 420 ? 5 : 0) + (talking ? Math.sin(frame / 18) * 2 : 0);
  const waveRot = frame >= 1005 ? Math.sin((frame - 1005) * 0.35) * 18 : 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#FFF3E8'}}>
      <Room />
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <Character
          mouthOpen={mouthAt(frame)}
          blink={blinkAt(frame)}
          happyEyes={inRange(frame, HAPPY)}
          chew={chewAt(frame)}
          headTilt={tilt}
          bob={Math.sin(frame / 22) * 4}
          hand={{...hand, rot: hand.rot + waveRot}}
          prop={propAt(frame)}
          stickEaten={stickEatenAt(frame)}
          tear={interpolate(frame, [625, 650], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
        />
      </svg>

      <Track name="Pop-ups">
        <Sequence name="Glow sparkles" from={300} durationInFrames={120}>
          <Sparkle x={380} y={820} delay={0} />
          <Sparkle x={700} y={780} delay={8} />
          <Sparkle x={420} y={700} delay={16} />
          <Sparkle x={660} y={900} delay={24} />
        </Sequence>
        <Sequence name="Actives" from={480} durationInFrames={120}>
          <Pop delay={0} style={{left: 90, top: 240}}><span style={chip}>2000mg collagen</span></Pop>
          <Pop delay={10} style={{left: 560, top: 330}}><span style={chip}>glutathione</span></Pop>
          <Pop delay={20} style={{left: 150, top: 420}}><span style={chip}>probiotics</span></Pop>
        </Sequence>
        <Sequence name="Flavours" from={830} durationInFrames={160}>
          <Pop delay={0} style={{left: 70, top: 170}}><FlavourBox color="#FFB38A" label="peach" /></Pop>
          <Pop delay={10} style={{left: 425, top: 140}}><FlavourBox color="#FFC845" label="mango" /></Pop>
          <Pop delay={20} style={{left: 780, top: 170}}><FlavourBox color="#FF7A8A" label="strawberry" /></Pop>
        </Sequence>
      </Track>

      <Track name="Captions">
        <Sequence name="Hook" from={55} durationInFrames={50}>
          <Caption pad={captionPad}
 say="Yun na yun ganun lang" en="Thats it" />
        </Sequence>
        <Sequence name="Body 1" from={108} durationInFrames={162}>
          <Caption pad={captionPad}
            say="Ito yung ginagamit kung collagen stick galing kay Jollie syempri galing korea"
            en="This is the collagen stick I’ve been using from Jollie. Of course, it’s made in Korea."
          />
        </Sequence>
        <Sequence name="Body 2a" from={272} durationInFrames={66}>
          <Caption pad={captionPad}
 say="Maganda talaga to sa skin." en="It really works well on the skin." />
        </Sequence>
        <Sequence name="Body 2b" from={338} durationInFrames={82}>
          <Caption pad={captionPad}
 say="Mala pang korean ang kinis yyeeee" en="It gives that smooth, Korean kind of glow." />
        </Sequence>
        <Sequence name="Body 3" from={472} durationInFrames={128}>
          <Caption pad={captionPad}
            say="ang kagandahan dito is may 2000mg collagen, glutathione, probiotics (skin care ingredient)"
            en="What I like about this is it has 2,000 mg of collagen, glutathione, and probiotics actual skincare ingredients."
          />
        </Sequence>
        <Sequence name="Body 4a" from={616} durationInFrames={80}>
          <Caption pad={captionPad}
 say="Ang gusto ko dito, open mo lang, kainin mo na." en="The best part? You just open it and eat it." />
        </Sequence>
        <Sequence name="Body 4b" from={696} durationInFrames={52}>
          <Caption pad={captionPad}
 say="No mixing, no preparation." en="No mixing, no preparation." />
        </Sequence>
        <Sequence name="Body 4c" from={748} durationInFrames={62}>
          <Caption pad={captionPad}
 say="Pwede mo pa siyang dalhin kahit saan." en="You can even bring it anywhere." />
        </Sequence>
        <Sequence name="Body 5" from={810} durationInFrames={180}>
          <Caption pad={captionPad}
            say="ikatlung box kuna to hindi lang peach ang flavor may manga at strawberry this sila check mo jan sa baba"
            en="This is already my third box. It’s not just peach they also have mango and strawberry. You can check them below."
          />
        </Sequence>
        <Sequence name="CTA" from={992} durationInFrames={73}>
          <Caption pad={captionPad}
 say="Try muna langga" en="Just try it first." />
        </Sequence>
      </Track>
    </AbsoluteFill>
  );
};
