import '@fontsource/anton/400.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/jetbrains-mono/600.css';
import type React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  Track,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

/* Portfolio tokens (dark "Ignite" look) */
const C = {
  paper: '#0B0D11',
  card: '#13171E',
  card2: '#181D26',
  ink: '#F2EFE8',
  dim: '#B6B1A8',
  faint: '#7D7A73',
  line: '#242B36',
  accent: '#FF6B3D',
  peach: '#FFB38A',
};
const F = {
  name: "'Anton', Impact, sans-serif",
  head: "'Space Grotesk', sans-serif",
  body: "'Inter', sans-serif",
  mono: "'JetBrains Mono', monospace",
};

/* Entrance: soft spring, no overshoot */
const useEnter = (delay = 0) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping: 200}, durationInFrames: 18});
};

const Rise: React.FC<{delay?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  delay = 0,
  children,
  style,
}) => {
  const p = useEnter(delay);
  return (
    <div style={{opacity: p, transform: `translateY(${(1 - p) * 40}px)`, ...style}}>{children}</div>
  );
};

/* Shared storyboard frame: scene label + visual direction on top, content in the middle */
const Scene: React.FC<{
  num: string;
  kind: string;
  direction: string;
  children: React.ReactNode;
}> = ({num, kind, direction, children}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const out = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{backgroundColor: C.paper, opacity: out, padding: '120px 90px'}}>
      <Rise>
        <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
          <span style={{fontFamily: F.name, fontSize: 64, color: C.accent, lineHeight: 1}}>{num}</span>
          <span
            style={{
              fontFamily: F.mono,
              fontWeight: 600,
              fontSize: 30,
              letterSpacing: 4,
              textTransform: 'uppercase',
              color: C.ink,
              border: `2px solid ${C.line}`,
              borderRadius: 999,
              padding: '10px 22px',
            }}
          >
            {kind}
          </span>
        </div>
      </Rise>
      <Rise delay={4}>
        <p
          style={{
            fontFamily: F.mono,
            fontWeight: 600,
            fontSize: 32,
            lineHeight: 1.45,
            color: C.faint,
            margin: '36px 0 0',
          }}
        >
          VISUAL · {direction}
        </p>
      </Rise>
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 40}}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

/* Spoken line, Taglish with English under it */
const Line: React.FC<{say: string; en?: string; delay?: number}> = ({say, en, delay = 10}) => (
  <Rise delay={delay}>
    <p style={{fontFamily: F.head, fontWeight: 700, fontSize: 84, lineHeight: 1.12, color: C.ink, margin: 0}}>
      “{say}”
    </p>
    {en ? (
      <p style={{fontFamily: F.body, fontSize: 44, lineHeight: 1.35, color: C.dim, margin: '24px 0 0'}}>{en}</p>
    ) : null}
  </Rise>
);

const Chip: React.FC<{children: React.ReactNode; delay: number}> = ({children, delay}) => {
  const p = useEnter(delay);
  return (
    <span
      style={{
        opacity: p,
        transform: `scale(${0.94 + p * 0.06})`,
        display: 'inline-block',
        fontFamily: F.head,
        fontWeight: 700,
        fontSize: 52,
        color: C.paper,
        background: C.peach,
        borderRadius: 999,
        padding: '18px 36px',
      }}
    >
      {children}
    </span>
  );
};

const Static: React.FC<{src: string; delay: number}> = ({src, delay}) => {
  const p = useEnter(delay);
  return (
    <Img
      src={staticFile(src)}
      style={{
        width: '100%',
        aspectRatio: '4 / 5',
        objectFit: 'cover',
        borderRadius: 24,
        border: `2px solid ${C.line}`,
        opacity: p,
        transform: `translateY(${(1 - p) * 30}px) scale(${0.96 + p * 0.04})`,
      }}
    />
  );
};

/* ---------- Scenes ---------- */

const Hook = () => (
  <Scene num="01" kind="Hook" direction="She eats the peach stick in one go. Close on the jelly.">
    <Line say="Yun na yun, ganun lang." en="That’s it. That’s all it takes." />
  </Scene>
);

const Insight = () => (
  <Scene num="02" kind="The insight" direction="Text on screen. This is why the ad exists.">
    <Rise delay={8}>
      <p style={{fontFamily: F.head, fontWeight: 700, fontSize: 76, lineHeight: 1.15, color: C.dim, margin: 0}}>
        People don’t quit collagen because it fails.
      </p>
    </Rise>
    <Rise delay={40}>
      <p style={{fontFamily: F.name, fontSize: 150, lineHeight: 0.95, color: C.accent, margin: 0, textTransform: 'uppercase'}}>
        They quit because the powder is a chore.
      </p>
    </Rise>
  </Scene>
);

const Intro = () => (
  <Scene num="03" kind="Talking head" direction="Medium close-up, window light. She holds up the box.">
    <Line
      say="Ito yung ginagamit kong collagen stick, galing kay Jollie. Syempre, galing Korea."
      en="This is the collagen stick I’ve been using from Jollie. Of course, it’s made in Korea."
    />
  </Scene>
);

const Actives = () => (
  <Scene num="04" kind="Proof" direction="She eats another stick. Actives pop on screen.">
    <Rise delay={6}>
      <p style={{fontFamily: F.body, fontSize: 48, color: C.dim, margin: 0}}>What’s inside every stick</p>
    </Rise>
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 24}}>
      <Chip delay={14}>2,000 mg collagen</Chip>
      <Chip delay={22}>Glutathione</Chip>
      <Chip delay={30}>Probiotics</Chip>
    </div>
    <Line say="Open mo lang, kainin mo na." en="Just open it and eat it. No mixing, no prep." delay={44} />
  </Scene>
);

const Habit = () => (
  <Scene num="05" kind="The habit" direction="Tear, eat, done. Shown in three quick cuts.">
    <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'center'}}>
      <Static src="jollie-static-2.png" delay={8} />
      <Rise delay={20}>
        <p style={{fontFamily: F.name, fontSize: 120, lineHeight: 0.95, color: C.ink, margin: 0, textTransform: 'uppercase'}}>
          Tear.
          <br />
          Eat.
          <br />
          <span style={{color: C.accent}}>Done.</span>
        </p>
      </Rise>
    </div>
  </Scene>
);

const Statics = () => (
  <Scene num="06" kind="Static ads" direction="Four statics, four reasons people stop or never start.">
    <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28}}>
      <Static src="jollie-static-1.png" delay={8} />
      <Static src="jollie-static-2.png" delay={13} />
      <Static src="jollie-static-3.png" delay={17} />
      <Static src="jollie-static-4.png" delay={20} />
    </div>
  </Scene>
);

const EndCard = () => (
  <Scene num="07" kind="CTA" direction="Peach, mango and strawberry boxes side by side.">
    <Line
      say="Ikatlong box ko na ’to. Try mo muna, langga."
      en="This is already my third box. Just try it first."
      delay={6}
    />
    <Rise delay={36}>
      <div
        style={{
          background: C.accent,
          color: C.paper,
          borderRadius: 28,
          padding: '34px 40px',
          fontFamily: F.head,
          fontWeight: 700,
          fontSize: 56,
        }}
      >
        Try your first box →
      </div>
    </Rise>
    <Rise delay={50}>
      <p style={{fontFamily: F.mono, fontWeight: 600, fontSize: 30, letterSpacing: 2, color: C.faint, margin: 0}}>
        JOLLIE · UGC AD STORYBOARD · JOLLY TENORIO
      </p>
    </Rise>
  </Scene>
);

/* ---------- Timeline ---------- */

export const JollieStoryboard: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: C.paper}}>
      <Track name="Scenes">
        <Sequence name="01 Hook" from={0} durationInFrames={105}>
          <Hook />
        </Sequence>
        <Sequence name="02 Insight" from={105} durationInFrames={150}>
          <Insight />
        </Sequence>
        <Sequence name="03 Talking head" from={255} durationInFrames={135}>
          <Intro />
        </Sequence>
        <Sequence name="04 Proof" from={390} durationInFrames={135}>
          <Actives />
        </Sequence>
        <Sequence name="05 Habit" from={525} durationInFrames={135}>
          <Habit />
        </Sequence>
        <Sequence name="06 Statics" from={660} durationInFrames={135}>
          <Statics />
        </Sequence>
        <Sequence name="07 CTA" from={795} durationInFrames={135}>
          <EndCard />
        </Sequence>
      </Track>
    </AbsoluteFill>
  );
};
