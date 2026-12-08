import type React from 'react';

/* A flat-style Filipina creator, drawn in SVG. Everything she does is driven by props,
   so the scene timeline decides what happens on each frame. */

export type Prop = 'none' | 'stick' | 'box';

export type CharacterProps = {
  mouthOpen: number; // 0 closed smile, 1 wide open
  blink: number; // 0 open, 1 closed
  happyEyes: boolean;
  chew: number; // 0..1 cheek bulge while chewing
  headTilt: number; // degrees
  bob: number; // px
  hand: {x: number; y: number; rot: number};
  prop: Prop;
  stickEaten: number; // 0..1 how much of the stick is gone
  tear: number; // 0..1 progress of tearing the stick top off
};

const SKIN = '#E3AE84';
const SKIN_SHADE = '#CF9468';
const HAIR = '#2B1B16';
const HAIR_LIGHT = '#3E2921';
const TOP = '#EFA9BF';
const TOP_SHADE = '#DB8FA8';
const PEACH = '#FFB38A';

const SHOULDER = {x: 715, y: 1115};

const Stick: React.FC<{eaten: number; tear: number}> = ({eaten, tear}) => {
  const full = 200;
  const h = full * (1 - eaten);
  const flyX = tear * 90;
  const flyY = -tear * 160;
  return (
    <g>
      <rect x={-22} y={-h - 10} width={44} height={h} rx={10} fill={PEACH} stroke="#E98F62" strokeWidth={4} />
      {h > 60 ? <rect x={-22} y={-h + 30} width={44} height={22} fill="#FFFFFF" opacity={0.9} /> : null}
      {tear > 0 && tear < 1 ? (
        <rect
          x={-22 + flyX}
          y={-full - 30 + flyY}
          width={44}
          height={26}
          rx={8}
          fill={PEACH}
          stroke="#E98F62"
          strokeWidth={4}
          opacity={1 - tear}
          transform={`rotate(${tear * 120} ${flyX} ${-full + flyY})`}
        />
      ) : null}
    </g>
  );
};

const Box: React.FC = () => (
  <g>
    <rect x={-95} y={-250} width={190} height={240} rx={18} fill={PEACH} stroke="#E98F62" strokeWidth={5} />
    <text x={0} y={-165} textAnchor="middle" fontFamily="'Anton', sans-serif" fontSize={58} fill="#FFFFFF">
      jollie
    </text>
    <text x={0} y={-120} textAnchor="middle" fontFamily="'Inter', sans-serif" fontWeight={600} fontSize={20} fill="#7A3B1E">
      collagen jelly stick
    </text>
    <circle cx={0} cy={-62} r={26} fill="#FF9A62" />
    <text x={0} y={-55} textAnchor="middle" fontFamily="'Inter', sans-serif" fontWeight={600} fontSize={18} fill="#FFFFFF">
      peach
    </text>
  </g>
);

export const Character: React.FC<CharacterProps> = ({
  mouthOpen,
  blink,
  happyEyes,
  chew,
  headTilt,
  bob,
  hand,
  prop,
  stickEaten,
  tear,
}) => {
  // Elbow sits outward from the line between shoulder and hand
  const mx = (SHOULDER.x + hand.x) / 2;
  const my = (SHOULDER.y + hand.y) / 2;
  const elbow = {x: mx + 120, y: my + 40};

  const eyeRy = Math.max(2, 22 * (1 - blink));
  const mouthRy = 6 + 40 * mouthOpen;

  return (
    <g transform={`translate(0 ${bob})`}>
      {/* back hair */}
      <path d="M352,770 C330,600 420,520 540,520 C660,520 750,600 728,770 L770,1230 L310,1230 Z" fill={HAIR} />

      {/* left arm (resting at her side) */}
      <path d="M372,1120 C330,1260 320,1420 380,1560" stroke={TOP_SHADE} strokeWidth={78} strokeLinecap="round" fill="none" />

      {/* neck and body */}
      <rect x={488} y={930} width={104} height={140} rx={30} fill={SKIN_SHADE} />
      <path d="M300,1920 L300,1190 C300,1100 380,1060 470,1050 L610,1050 C700,1060 780,1100 780,1190 L780,1920 Z" fill={TOP} />
      <path d="M470,1050 C500,1110 580,1110 610,1050 Z" fill={SKIN} />

      {/* head */}
      <g transform={`rotate(${headTilt} 540 800)`}>
        <ellipse cx={540} cy={775} rx={175} ry={205} fill={SKIN} />
        {/* cheeks puff when chewing */}
        <ellipse cx={430} cy={850} rx={44 + chew * 14} ry={26 + chew * 8} fill="#F08C8C" opacity={0.35 + chew * 0.2} />
        <ellipse cx={650} cy={850} rx={44 + chew * 14} ry={26 + chew * 8} fill="#F08C8C" opacity={0.35 + chew * 0.2} />

        {/* eyes */}
        {happyEyes ? (
          <>
            <path d="M445,775 Q475,742 505,775" stroke={HAIR} strokeWidth={9} fill="none" strokeLinecap="round" />
            <path d="M575,775 Q605,742 635,775" stroke={HAIR} strokeWidth={9} fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx={475} cy={770} rx={18} ry={eyeRy} fill={HAIR} />
            <ellipse cx={605} cy={770} rx={18} ry={eyeRy} fill={HAIR} />
            {blink < 0.5 ? (
              <>
                <circle cx={481} cy={762} r={6} fill="#FFFFFF" />
                <circle cx={611} cy={762} r={6} fill="#FFFFFF" />
              </>
            ) : null}
          </>
        )}
        {/* brows */}
        <path d="M440,715 Q475,698 510,712" stroke={HAIR} strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d="M570,712 Q605,698 640,715" stroke={HAIR} strokeWidth={9} fill="none" strokeLinecap="round" />
        {/* nose */}
        <path d="M540,800 Q530,830 548,836" stroke={SKIN_SHADE} strokeWidth={7} fill="none" strokeLinecap="round" />

        {/* mouth */}
        {mouthOpen < 0.05 ? (
          <path d="M500,882 Q540,912 580,882" stroke="#8A3B3B" strokeWidth={9} fill="none" strokeLinecap="round" />
        ) : (
          <g>
            <ellipse cx={540} cy={890} rx={42} ry={mouthRy} fill="#7A2E2E" />
            <ellipse cx={540} cy={890 + mouthRy * 0.45} rx={24} ry={Math.max(3, mouthRy * 0.35)} fill="#E77B83" />
          </g>
        )}

        {/* bangs */}
        <path
          d="M362,775 C352,610 440,548 540,548 C640,548 728,610 718,775 C700,700 650,668 600,676 C575,648 505,646 478,676 C430,672 382,705 362,775 Z"
          fill={HAIR_LIGHT}
        />
      </g>

      {/* right arm: sleeve to the elbow, then forearm to the hand */}
      <path
        d={`M${SHOULDER.x},${SHOULDER.y} Q${elbow.x},${(SHOULDER.y + elbow.y) / 2} ${elbow.x},${elbow.y}`}
        stroke={TOP_SHADE}
        strokeWidth={80}
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={`M${elbow.x},${elbow.y} L${hand.x},${hand.y}`}
        stroke={SKIN}
        strokeWidth={58}
        strokeLinecap="round"
        fill="none"
      />

      {/* what she's holding, then her hand over it */}
      <g transform={`translate(${hand.x} ${hand.y}) rotate(${hand.rot})`}>
        {prop === 'stick' ? <Stick eaten={stickEaten} tear={tear} /> : null}
        {prop === 'box' ? <Box /> : null}
        <ellipse cx={0} cy={0} rx={46} ry={40} fill={SKIN} stroke={SKIN_SHADE} strokeWidth={4} />
      </g>
    </g>
  );
};
