import type React from 'react';
import {Easing, interpolate} from 'remotion';

/* Side view of a half court: a generic player shoots at the hoop.
   Everything is drawn from the shot's local frame `s`, so a scene can slow it down. */

export const FLOOR = 1290;
const X0 = 360;
const RIM = {front: 800, back: 915, y: 540};
const RIM_C = {x: (RIM.front + RIM.back) / 2, y: RIM.y - 14};

const SKIN = '#B9825C';
const HAIR = '#17110E';
const JERSEY = '#1F4FD8';
const SHORTS = '#16307F';
const BALL = '#F07B24';
const AI = '#39FF88';

const c = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const RELEASE = 28;
const ARRIVE = 54;

type Pt = {x: number; y: number};

const pose = (s: number) => {
  const bend = interpolate(s, [8, 16, 26, 44, 48, 56], [0, 1, 0, 0, 0.5, 0], {...c, easing: ease});
  const jump = interpolate(s, [16, 30, 44], [0, 85, 0], {...c, easing: ease});
  const lift = interpolate(s, [16, 28, 44, 60], [0, 1, 1, 0], {...c, easing: ease});
  const flick = interpolate(s, [RELEASE, RELEASE + 6, 50, 60], [0, 1, 1, 0], c);
  const H = FLOOR - jump;
  const ankle = {x: X0, y: H - 14};
  const hip = {x: X0 - bend * 22, y: H - 250 + bend * 45};
  const knee = {x: X0 + 12 + bend * 55, y: H - 128 + bend * 18};
  const shoulder = {x: hip.x + 18, y: hip.y - 205};
  const head = {x: shoulder.x + 12, y: shoulder.y - 82};
  const elbow = {x: lerp(shoulder.x + 55, shoulder.x + 48, lift), y: lerp(shoulder.y + 95, shoulder.y - 105, lift)};
  const hand = {x: lerp(shoulder.x + 92, shoulder.x + 62, lift) + flick * 28, y: lerp(shoulder.y + 30, shoulder.y - 212, lift) + flick * 14};
  return {ankle, hip, knee, shoulder, head, elbow, hand};
};

const parabola = (a: Pt, b: Pt, t: number, apex: number): Pt => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t) - 4 * apex * t * (1 - t),
});

const releasePoint = (): Pt => {
  const p = pose(RELEASE);
  return {x: p.hand.x + 8, y: p.hand.y - 40};
};

export const ballAt = (s: number, make: boolean): Pt | null => {
  if (s < RELEASE) {
    const p = pose(s);
    return {x: p.hand.x + 8, y: p.hand.y - 40};
  }
  const r = releasePoint();
  if (s < ARRIVE) {
    const target = make ? RIM_C : {x: RIM.front + 6, y: RIM.y - 22};
    return parabola(r, target, (s - RELEASE) / (ARRIVE - RELEASE), 230);
  }
  if (make) {
    if (s > 70) return null;
    return {x: RIM_C.x, y: interpolate(s, [ARRIVE, 70], [RIM_C.y, RIM.y + 140], c)};
  }
  const t = interpolate(s, [ARRIVE, 84], [0, 1], c);
  return parabola({x: RIM.front + 6, y: RIM.y - 22}, {x: 640, y: FLOOR - 40}, t, 110);
};

const Line: React.FC<{a: Pt; b: Pt; w: number; color: string}> = ({a, b, w, color}) => (
  <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color} strokeWidth={w} strokeLinecap="round" />
);

const Ball: React.FC<{p: Pt; spin: number}> = ({p, spin}) => (
  <g transform={`translate(${p.x} ${p.y}) rotate(${spin})`}>
    <circle r={40} fill={BALL} stroke="#9C4A12" strokeWidth={4} />
    <path d="M-40,0 H40 M0,-40 V40 M-28,-28 C-10,-10 -10,10 -28,28 M28,-28 C10,-10 10,10 28,28" stroke="#9C4A12" strokeWidth={3.5} fill="none" />
  </g>
);

const Tag: React.FC<{x: number; y: number; text: string; o: number}> = ({x, y, text, o}) => (
  <g opacity={o} transform={`translate(${x} ${y})`}>
    <rect x={0} y={-30} width={text.length * 19 + 36} height={50} rx={12} fill="rgba(8,14,24,0.85)" stroke={AI} strokeWidth={3} />
    <text x={18} y={4} fontFamily="'Space Grotesk', sans-serif" fontWeight={700} fontSize={28} fill={AI}>{text}</text>
  </g>
);

export type CourtProps = {
  s: number; // local shot frame
  make: boolean;
  tripod?: number; // 0..1 pop-in
  rec?: boolean;
  scan?: number; // 0..1 scan cone opacity
  ai?: number; // 0..1 overlays (skeleton, tags, arc trail)
  frame: number; // for idle motion
  question?: number;
  misses?: number;
};

export const Court: React.FC<CourtProps> = ({s, make, tripod = 0, rec, scan = 0, ai = 0, frame, question = 0, misses = 0}) => {
  const p = pose(s);
  const ball = ballAt(s, make);
  const swish = make ? interpolate(s, [ARRIVE, 60, 66, 72], [0, 1, -0.6, 0], c) : 0;
  const rimShake = !make ? interpolate(s, [ARRIVE, ARRIVE + 3, ARRIVE + 6, ARRIVE + 9], [0, 6, -4, 0], c) : 0;

  // arc trail while the ball is in the air
  const trail: Pt[] = [];
  if (ai > 0 && s > RELEASE) {
    for (let k = RELEASE; k <= Math.min(s, ARRIVE); k += 1.5) {
      const b = ballAt(k, make);
      if (b) trail.push(b);
    }
  }

  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="gymWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1D2A44" />
          <stop offset="1" stopColor="#2C3D60" />
        </linearGradient>
        <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D79A5E" />
          <stop offset="1" stopColor="#C07D44" />
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#gymWall)" />
      {/* gym lights */}
      {[140, 420, 700, 980].map((x) => (
        <ellipse key={x} cx={x} cy={150} rx={90} ry={18} fill="#FFF6D8" opacity={0.85} />
      ))}
      {/* wall stripe */}
      <rect x={0} y={1010} width={1080} height={30} fill="#F07B24" opacity={0.85} />
      {/* floor */}
      <rect x={0} y={1200} width={1080} height={720} fill="url(#wood)" />
      {[1260, 1340, 1440, 1560, 1700, 1860].map((y) => (
        <line key={y} x1={0} y1={y} x2={1080} y2={y} stroke="#B36F38" strokeWidth={3} opacity={0.5} />
      ))}
      <path d="M700,1200 L1080,1200 L1080,1420 L640,1420 Z" fill="#E0703A" opacity={0.35} />
      <line x1={640} y1={1420} x2={1080} y2={1420} stroke="#FFFFFF" strokeWidth={8} opacity={0.8} />

      {/* hoop */}
      <rect x={1000} y={380} width={26} height={910} fill="#5B6474" />
      <rect x={935} y={430} width={70} height={18} fill="#5B6474" />
      <rect x={915} y={330} width={22} height={250} rx={4} fill="#F5F7FA" stroke="#C9CFD8" strokeWidth={4} />
      <g transform={`translate(0 ${rimShake})`}>
        <path
          d={`M${RIM.front + 4},${RIM.y} L${RIM.front + 22 + swish * 8},${RIM.y + 100} L${RIM.back - 22 - swish * 8},${RIM.y + 100} L${RIM.back - 4},${RIM.y} M${RIM.front + 30},${RIM.y} L${RIM.front + 45},${RIM.y + 100} M${RIM.back - 30},${RIM.y} L${RIM.back - 45},${RIM.y + 100} M${RIM.front + 14},${RIM.y + 50} L${RIM.back - 14},${RIM.y + 50}`}
          stroke="#FFFFFF"
          strokeWidth={4}
          fill="none"
          opacity={0.9}
        />
        <line x1={RIM.front} y1={RIM.y} x2={RIM.back} y2={RIM.y} stroke="#E4572E" strokeWidth={12} strokeLinecap="round" />
      </g>

      {/* tripod + phone */}
      {tripod > 0 ? (
        <g transform={`translate(160 1290) scale(${tripod}) translate(-160 -1290)`}>
          <Line a={{x: 160, y: 1100}} b={{x: 95, y: 1290}} w={10} color="#2B2F36" />
          <Line a={{x: 160, y: 1100}} b={{x: 225, y: 1290}} w={10} color="#2B2F36" />
          <Line a={{x: 160, y: 1100}} b={{x: 160, y: 1290}} w={10} color="#2B2F36" />
          <rect x={128} y={960} width={64} height={128} rx={12} fill="#111418" stroke="#3A404A" strokeWidth={4} />
          <circle cx={186} cy={985} r={8} fill="#5C6B80" />
          {rec ? <circle cx={150} cy={980} r={8} fill="#FF3B3B" opacity={Math.floor(frame / 12) % 2 ? 1 : 0.3} /> : null}
        </g>
      ) : null}
      {scan > 0 ? (
        <path d={`M192,1000 L${X0 + 120},${p.head.y - 90} L${X0 + 120},${FLOOR + 10} Z`} fill={AI} opacity={0.08 * scan + 0.04 * scan * Math.sin(frame / 5)} />
      ) : null}

      {/* player (facing the hoop) */}
      <g>
        {/* back arm */}
        <Line a={p.shoulder} b={{x: p.elbow.x - 18, y: p.elbow.y + 10}} w={34} color="#9E6A47" />
        <Line a={{x: p.elbow.x - 18, y: p.elbow.y + 10}} b={{x: p.hand.x - 20, y: p.hand.y + 6}} w={30} color="#9E6A47" />
        {/* legs */}
        <Line a={p.hip} b={p.knee} w={46} color={SKIN} />
        <Line a={p.knee} b={p.ankle} w={40} color={SKIN} />
        <path d={`M${p.ankle.x - 26},${p.ankle.y + 2} h78 a14 14 0 0 0 -14 -26 h-50 z`} fill="#F5F7FA" stroke="#C9CFD8" strokeWidth={3} />
        {/* shorts + torso */}
        <path d={`M${p.hip.x - 48},${p.hip.y - 30} L${p.hip.x + 52},${p.hip.y - 30} L${p.knee.x + 30},${p.knee.y - 40} L${p.knee.x - 30},${p.knee.y - 30} Z`} fill={SHORTS} />
        <Line a={{x: p.hip.x, y: p.hip.y - 20}} b={p.shoulder} w={96} color={JERSEY} />
        <text x={p.hip.x + 6} y={p.hip.y - 95} textAnchor="middle" fontFamily="'Anton', sans-serif" fontSize={56} fill="#FFFFFF">11</text>
        {/* head */}
        <Line a={p.shoulder} b={{x: p.head.x - 4, y: p.head.y + 40}} w={30} color={SKIN} />
        <circle cx={p.head.x} cy={p.head.y} r={56} fill={SKIN} />
        <path d={`M${p.head.x - 56},${p.head.y - 4} C${p.head.x - 56},${p.head.y - 70} ${p.head.x + 50},${p.head.y - 74} ${p.head.x + 54},${p.head.y - 14} C${p.head.x + 20},${p.head.y - 40} ${p.head.x - 30},${p.head.y - 36} ${p.head.x - 56},${p.head.y - 4} Z`} fill={HAIR} />
        <rect x={p.head.x - 56} y={p.head.y - 24} width={112} height={14} rx={6} fill="#FFFFFF" />
        <circle cx={p.head.x + 30} cy={p.head.y + 4} r={6} fill={HAIR} />
        {/* shooting arm */}
        <Line a={p.shoulder} b={p.elbow} w={36} color={SKIN} />
        <Line a={p.elbow} b={p.hand} w={32} color={SKIN} />
        <circle cx={p.hand.x} cy={p.hand.y} r={22} fill={SKIN} />
      </g>

      {/* AI overlays */}
      {ai > 0 ? (
        <g opacity={ai}>
          {trail.length > 1 ? (
            <polyline points={trail.map((t) => `${t.x},${t.y}`).join(' ')} stroke={AI} strokeWidth={6} strokeDasharray="14 12" fill="none" />
          ) : null}
          {[
            [p.ankle, p.knee],
            [p.knee, p.hip],
            [p.hip, p.shoulder],
            [p.shoulder, p.elbow],
            [p.elbow, p.hand],
            [p.shoulder, p.head],
          ].map(([a, b], i) => (
            <Line key={i} a={a} b={b} w={5} color={AI} />
          ))}
          {[p.ankle, p.knee, p.hip, p.shoulder, p.elbow, p.hand, p.head].map((j, i) => (
            <circle key={i} cx={j.x} cy={j.y} r={11} fill="#0B1220" stroke={AI} strokeWidth={4} />
          ))}
          <Tag x={p.elbow.x + 40} y={p.elbow.y + 10} text="FORM" o={interpolate(s, [6, 14], [0, 1], c)} />
          <Tag x={p.hand.x + 40} y={p.hand.y - 40} text="RELEASE" o={interpolate(s, [RELEASE - 2, RELEASE + 4], [0, 1], c)} />
          <Tag x={560} y={330} text="ARC 41°" o={interpolate(s, [RELEASE + 10, RELEASE + 16], [0, 1], c)} />
        </g>
      ) : null}

      {ball ? <Ball p={ball} spin={s > RELEASE ? (s - RELEASE) * -14 : 0} /> : null}

      {/* misses tally */}
      {Array.from({length: misses}).map((_, i) => (
        <text key={i} x={700 + i * 90} y={300} fontFamily="'Anton', sans-serif" fontSize={110} fill="#FF4D4D">✕</text>
      ))}
      {/* confused */}
      {question > 0 ? (
        <g transform={`translate(${p.head.x + 40} ${p.head.y - 150}) scale(${question})`}>
          <circle r={62} fill="#FFFFFF" />
          <text y={30} textAnchor="middle" fontFamily="'Anton', sans-serif" fontSize={90} fill="#1D2A44">?</text>
        </g>
      ) : null}
    </svg>
  );
};
