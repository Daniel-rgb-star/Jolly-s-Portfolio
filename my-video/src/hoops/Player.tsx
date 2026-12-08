import type React from 'react';

/* A generic young basketball player, talking to camera (chest up). Not based on any real person. */

const SKIN = '#B9825C';
const SKIN_SHADE = '#9E6A47';
const HAIR = '#17110E';
const JERSEY = '#1F4FD8';

const SHOULDER = {x: 770, y: 1150};

export type PlayerProps = {
  mouthOpen: number;
  blink: number;
  happyEyes: boolean;
  headTilt: number;
  bob: number;
  hand: {x: number; y: number};
};

export const Player: React.FC<PlayerProps> = ({mouthOpen, blink, happyEyes, headTilt, bob, hand}) => {
  const eyeRy = Math.max(2, 20 * (1 - blink));
  const mouthRy = 6 + 36 * mouthOpen;
  const mx = (SHOULDER.x + hand.x) / 2;
  const my = (SHOULDER.y + hand.y) / 2;
  const elbow = {x: mx + 110, y: my + 60};

  return (
    <g transform={`translate(0 ${bob})`}>
      {/* shoulders and arms */}
      <path d="M250,1920 L250,1220 C250,1130 330,1085 440,1072 L640,1072 C750,1085 830,1130 830,1220 L830,1920 Z" fill={SKIN} />
      <rect x={490} y={950} width={100} height={150} rx={30} fill={SKIN_SHADE} />
      {/* tank-top jersey */}
      <path d="M350,1920 L350,1230 C350,1160 390,1110 450,1088 C480,1170 600,1170 630,1088 C690,1110 730,1160 730,1230 L730,1920 Z" fill={JERSEY} />
      <path d="M450,1088 C480,1170 600,1170 630,1088" stroke="#FFFFFF" strokeWidth={12} fill="none" />
      <path d="M350,1230 C350,1160 390,1110 450,1088 M730,1230 C730,1160 690,1110 630,1088" stroke="#FFFFFF" strokeWidth={10} fill="none" />
      <text x={540} y={1460} textAnchor="middle" fontFamily="'Anton', sans-serif" fontSize={190} fill="#FFFFFF">11</text>

      {/* head */}
      <g transform={`rotate(${headTilt} 540 820)`}>
        <ellipse cx={372} cy={800} rx={28} ry={46} fill={SKIN_SHADE} />
        <ellipse cx={708} cy={800} rx={28} ry={46} fill={SKIN_SHADE} />
        <ellipse cx={540} cy={790} rx={168} ry={200} fill={SKIN} />
        {/* short hair */}
        <path d="M374,760 C364,610 440,566 540,566 C640,566 716,610 706,760 C696,700 668,668 620,656 C580,646 500,646 460,656 C412,668 384,700 374,760 Z" fill={HAIR} />
        {/* eyes */}
        {happyEyes ? (
          <>
            <path d="M448,785 Q478,755 508,785" stroke={HAIR} strokeWidth={9} fill="none" strokeLinecap="round" />
            <path d="M572,785 Q602,755 632,785" stroke={HAIR} strokeWidth={9} fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx={478} cy={782} rx={17} ry={eyeRy} fill={HAIR} />
            <ellipse cx={602} cy={782} rx={17} ry={eyeRy} fill={HAIR} />
            {blink < 0.5 ? (
              <>
                <circle cx={484} cy={775} r={5} fill="#FFFFFF" />
                <circle cx={608} cy={775} r={5} fill="#FFFFFF" />
              </>
            ) : null}
          </>
        )}
        {/* brows */}
        <path d="M440,728 Q478,712 516,724" stroke={HAIR} strokeWidth={13} fill="none" strokeLinecap="round" />
        <path d="M564,724 Q602,712 640,728" stroke={HAIR} strokeWidth={13} fill="none" strokeLinecap="round" />
        {/* nose */}
        <path d="M540,810 Q526,845 550,850" stroke={SKIN_SHADE} strokeWidth={8} fill="none" strokeLinecap="round" />
        {/* mouth */}
        {mouthOpen < 0.05 ? (
          <path d="M498,898 Q540,925 582,898" stroke="#5A2A22" strokeWidth={9} fill="none" strokeLinecap="round" />
        ) : (
          <g>
            <ellipse cx={540} cy={905} rx={40} ry={mouthRy} fill="#5A2222" />
            <ellipse cx={540} cy={905 + mouthRy * 0.45} rx={22} ry={Math.max(3, mouthRy * 0.35)} fill="#D9707A" />
          </g>
        )}
        {/* headband */}
        <path d="M380,700 C440,668 640,668 700,700 L702,730 C640,700 440,700 378,730 Z" fill="#FFFFFF" />
      </g>

      {/* gesturing arm */}
      <path d={`M${SHOULDER.x},${SHOULDER.y} L${elbow.x},${elbow.y} L${hand.x},${hand.y}`} stroke={SKIN} strokeWidth={74} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <ellipse cx={hand.x} cy={hand.y} rx={48} ry={44} fill={SKIN} stroke={SKIN_SHADE} strokeWidth={4} />
    </g>
  );
};
