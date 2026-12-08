import '@fontsource/anton/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/space-grotesk/700.css';
import type React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, spring, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {FeedUI} from '../shared/FeedUI';
import {type Cue, SfxTrack, shotCues} from '../shared/Sfx';
import {Court} from './Court';
import {Player} from './Player';

/* Hoops AI, Ad 1 (founder UGC), as an animatic. Captions are the script, word for word (Hook 1). */

type Scene = 'talk' | 'court' | 'phone' | 'end';
type Seg = {name: string; say: string; scene: Scene; hand?: 'rest' | 'chest' | 'open'};

const SEGS: Seg[] = [
  {name: 'Hook', say: 'As a D1 basketball player, I’m done gatekeeping this.', scene: 'talk', hand: 'open'},
  {name: 'Body 1', say: 'Name is Roi D1 player … and I still train every day.', scene: 'talk', hand: 'chest'},
  {name: 'Body 2', say: 'The problem most players have isn’t that they don’t put in the work.', scene: 'talk', hand: 'open'},
  {name: 'Body 3', say: 'Instead, it’s redoing the same mistake they didn’t even know was a mistake.', scene: 'court'},
  {name: 'Body 4', say: "And when you're training alone, or even with a parent, it's not always easy to know what you're doing wrong.", scene: 'court'},
  {name: 'Body 5', say: "That's actually why we built Hoops AI.", scene: 'talk', hand: 'chest'},
  {name: 'Body 6', say: 'Place your phone and that’s it', scene: 'court'},
  {name: 'Body 7', say: 'start shooting, and the AI watches every rep.', scene: 'court'},
  {name: 'Body 8a', say: 'It sees your release, your arc, your form…', scene: 'phone'},
  {name: 'Body 8b', say: 'and it tells you what’s wrong while you’re still in mid air.', scene: 'phone'},
  {name: 'Body 9a', say: "So instead of just taking hundreds of shots and hoping you're getting better,", scene: 'talk', hand: 'open'},
  {name: 'Body 9b', say: 'you have something that can help you understand your movement and what to work on.', scene: 'phone'},
  {name: 'Body 10', say: 'Because putting in the work matters. But knowing what to improve matters too.', scene: 'talk', hand: 'chest'},
  {name: 'CTA', say: 'Next time you hit the court, bring Hoops AI with you and see what you can improve', scene: 'court'},
];

const durOf = (say: string) => Math.round(say.split(/\s+/).length * 8.5 + 18);
const TIMED = SEGS.reduce<(Seg & {from: number; dur: number})[]>((acc, s) => {
  const from = acc.length ? acc[acc.length - 1].from + acc[acc.length - 1].dur : 0;
  acc.push({...s, from, dur: durOf(s.say)});
  return acc;
}, []);
const END_CARD = 60;
export const HOOPS_DURATION = TIMED[TIMED.length - 1].from + TIMED[TIMED.length - 1].dur + END_CARD;
const seg = (name: string) => TIMED.find((t) => t.name === name)!;

const SFX: Cue[] = (() => {
  const b3 = seg('Body 3');
  const b4 = seg('Body 4');
  const b6 = seg('Body 6');
  const b7 = seg('Body 7');
  const b8 = seg('Body 8a');
  const b9b = seg('Body 9b');
  const cta = seg('CTA');
  return [
    ...shotCues(b3.from + 4, false),
    ...shotCues(b3.from + 60, false),
    ...shotCues(b4.from + 10, false, 1, true),
    {at: b4.from + 100, sound: 'pop'},
    {at: b6.from + 8, sound: 'click'},
    {at: b7.from + 2, sound: 'rec'},
    ...shotCues(b7.from + 8, true),
    {at: b8.from, sound: 'whoosh'},
    ...shotCues(b8.from, true, 0.42),
    {at: b8.from + 110, sound: 'ding', volume: 0.8},
    {at: seg('Body 8b').from + 60, sound: 'tick'},
    {at: b9b.from, sound: 'whoosh'},
    ...shotCues(b9b.from + 4, true, 0.8),
    {at: b9b.from + 44, sound: 'ding', volume: 0.8},
    ...shotCues(cta.from + 20, true),
    {at: cta.from + cta.dur, sound: 'pop'},
  ];
})();

const c = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/* ---------- Talking head ---------- */
const HANDS = {rest: {x: 880, y: 1980}, chest: {x: 620, y: 1290}, open: {x: 860, y: 1230}};

const Gym: React.FC = () => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <defs>
      <linearGradient id="thWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1D2A44" />
        <stop offset="1" stopColor="#33476E" />
      </linearGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="8" /></filter>
    </defs>
    <rect width="1080" height="1920" fill="url(#thWall)" />
    <g filter="url(#blur)" opacity={0.75}>
      {[120, 400, 680, 960].map((x) => (
        <ellipse key={x} cx={x} cy={120} rx={100} ry={20} fill="#FFF6D8" />
      ))}
      <rect x={110} y={360} width={260} height={170} rx={8} fill="#F5F7FA" />
      <rect x={190} y={420} width={100} height={70} fill="none" stroke="#E4572E" strokeWidth={8} />
      <ellipse cx={240} cy={545} rx={70} ry={12} fill="none" stroke="#E4572E" strokeWidth={10} />
      <rect x={0} y={900} width={1080} height={40} fill="#F07B24" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={0} y={1000 + i * 70} width={1080} height={12} fill="#2A3A5A" />
      ))}
    </g>
  </svg>
);

const TalkScene: React.FC<{g: number; from: number; dur: number; hand: keyof typeof HANDS; happy?: boolean}> = ({g, from, dur, hand, happy}) => {
  const l = g - from;
  const target = HANDS[hand];
  const t = interpolate(l, [4, 18, dur - 14, dur - 2], [0, 1, 1, 0], {...c, easing: Easing.inOut(Easing.cubic)});
  const handPos = {x: HANDS.rest.x + (target.x - HANDS.rest.x) * t, y: HANDS.rest.y + (target.y - HANDS.rest.y) * t};
  const talking = l > 2 && l < dur - 8;
  const mouth = talking ? 0.12 + Math.abs(Math.sin(g * 0.85) * 0.6 + Math.sin(g * 0.37 + 1.3) * 0.4) * 0.75 : 0;
  const bt = g % 90;
  return (
    <AbsoluteFill>
      <Gym />
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <Player
          mouthOpen={mouth}
          blink={bt < 3 ? 1 : bt < 5 ? 0.5 : 0}
          happyEyes={Boolean(happy) && !talking}
          headTilt={Math.sin(g / 18) * 2.5}
          bob={Math.sin(g / 22) * 4}
          hand={handPos}
        />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- Phone view: the app watching a rep ---------- */
const PhoneScene: React.FC<{g: number; from: number; slow: number; start: number; bubble: string; bubbleAt: number; good?: boolean}> = ({g, from, slow, start, bubble, bubbleAt, good}) => {
  const l = g - from;
  const {fps} = useVideoConfig();
  const s = Math.max(0, (l - start) * slow);
  const pop = spring({frame: l - bubbleAt, fps, config: {damping: 14, stiffness: 170}});
  const ai = interpolate(l, [6, 20], [0, 1], c);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #22314F, #0B1220 70%)'}}>
      <div style={{position: 'absolute', left: 150, top: 150, width: 780, height: 1190, borderRadius: 70, background: '#0B0D11', border: '6px solid #2E3440', boxShadow: '0 30px 80px rgba(0,0,0,0.5)'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 26, display: 'flex', justifyContent: 'center', gap: 14, alignItems: 'center', fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 30, color: '#FFFFFF'}}>
          <span style={{width: 16, height: 16, borderRadius: 8, background: '#FF3B3B', opacity: Math.floor(g / 12) % 2 ? 1 : 0.35}} />
          LIVE · AI COACH
        </div>
        <div style={{position: 'absolute', left: 12, top: 80, width: 756, height: 994, borderRadius: 26, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1420, transform: 'scale(0.7)', transformOrigin: '0 0'}}>
            <div style={{position: 'absolute', left: 0, top: -200, width: 1080, height: 1920}}>
              <Court s={s} make frame={g} ai={ai} />
            </div>
          </div>
          <div
            style={{
              position: 'absolute',
              left: 40,
              right: 40,
              top: 40,
              transform: `scale(${pop})`,
              opacity: Math.min(1, pop * 2),
              background: good ? '#39FF88' : '#FFFFFF',
              color: '#0B1220',
              borderRadius: 22,
              padding: '20px 26px',
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 700,
              fontSize: 38,
              lineHeight: 1.2,
              boxShadow: '0 12px 30px rgba(0,0,0,0.35)',
            }}
          >
            {bubble}
          </div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 28, textAlign: 'center', fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: 28, color: '#9AA4B5'}}>
          Rep 37 · Session 12:04
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- End card ---------- */
const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 14}});
  return (
    <AbsoluteFill style={{background: '#0B1220', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{transform: `scale(${p})`, textAlign: 'center'}}>
        <svg viewBox="-60 -60 120 120" width={220} height={220}>
          <rect x={-60} y={-60} width={120} height={120} rx={28} fill="#F07B24" />
          <circle r={36} fill="none" stroke="#0B1220" strokeWidth={6} />
          <path d="M-36,0 H36 M0,-36 V36" stroke="#0B1220" strokeWidth={6} />
        </svg>
        <div style={{fontFamily: "'Anton', sans-serif", fontSize: 120, color: '#FFFFFF', marginTop: 20}}>HOOPS AI</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Captions ---------- */
const Caption: React.FC<{say: string}> = ({say}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 200}, durationInFrames: 10});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', padding: '0 170px 300px 60px'}}>
      <p
        style={{
          margin: 0,
          opacity: p,
          transform: `translateY(${(1 - p) * 24}px)`,
          textAlign: 'center',
          fontFamily: "'Space Grotesk', sans-serif",
          fontWeight: 700,
          fontSize: 64,
          lineHeight: 1.15,
          color: '#FFFFFF',
          WebkitTextStroke: '6px #0B1220',
          paintOrder: 'stroke fill',
          textShadow: '0 4px 14px rgba(0,0,0,0.4)',
        }}
      >
        {say}
      </p>
    </AbsoluteFill>
  );
};

/* ---------- The video ---------- */
export const HoopsAnimatic: React.FC = () => {
  const g = useCurrentFrame();
  const b3 = seg('Body 3');
  const b4 = seg('Body 4');
  const b6 = seg('Body 6');
  const b7 = seg('Body 7');
  const b8 = seg('Body 8a');
  const b9b = seg('Body 9b');
  const cta = seg('CTA');
  const endFrom = cta.from + cta.dur;

  const current = TIMED.find((t) => g >= t.from && g < t.from + t.dur);
  let scene: React.ReactNode = null;

  if (g >= endFrom) {
    scene = null;
  } else if (current?.scene === 'talk') {
    scene = <TalkScene g={g} from={current.from} dur={current.dur} hand={current.hand ?? 'rest'} happy={current.name === 'Body 10'} />;
  } else if (current?.name === 'Body 3') {
    const l = g - b3.from;
    const second = l >= 60;
    scene = <Court s={second ? l - 60 : l - 4} make={false} frame={g} misses={(l >= 58 ? 1 : 0) + (l >= 114 ? 1 : 0)} />;
  } else if (current?.name === 'Body 4') {
    const l = g - b4.from;
    scene = <Court s={l - 10} make={false} frame={g} question={spring({frame: l - 100, fps: 30, config: {damping: 12}})} />;
  } else if (current?.name === 'Body 6') {
    const l = g - b6.from;
    scene = <Court s={0} make frame={g} tripod={spring({frame: l - 6, fps: 30, config: {damping: 12}})} />;
  } else if (current?.name === 'Body 7') {
    const l = g - b7.from;
    scene = <Court s={l - 8} make frame={g} tripod={1} rec scan={interpolate(l, [0, 12], [0, 1], c)} />;
  } else if (current?.name === 'Body 8a' || current?.name === 'Body 8b') {
    scene = <PhoneScene g={g} from={b8.from} slow={0.42} start={0} bubble="Late release. Let it go at the top." bubbleAt={110} />;
  } else if (current?.name === 'Body 9b') {
    scene = <PhoneScene g={g} from={b9b.from} slow={0.8} start={4} bubble="Release on time ✓" bubbleAt={44} good />;
  } else if (current?.name === 'CTA') {
    const l = g - cta.from;
    scene = <Court s={l - 20} make frame={g} tripod={1} rec />;
  }

  return (
    <AbsoluteFill style={{backgroundColor: '#0B1220'}}>
      <Track name="Scenes">
        <Sequence name="Scene">{scene}</Sequence>
        <Sequence name="End card" from={endFrom}>
          <EndCard />
        </Sequence>
      </Track>
      <Track name="Captions">
        {TIMED.map((t) => (
          <Sequence key={t.name} name={t.name} from={t.from} durationInFrames={t.dur}>
            <Caption say={t.say} />
          </Sequence>
        ))}
      </Track>
      <Track name="Sound effects">
        <SfxTrack cues={SFX} />
      </Track>
      <Track name="Feed UI">
        <Sequence name="Feed overlay">
          <FeedUI brand="Hoops AI" cta="Install now" likeAt={seg('Body 8b').from + 60} likes={['8,214', '8,215']} />
        </Sequence>
      </Track>
    </AbsoluteFill>
  );
};
