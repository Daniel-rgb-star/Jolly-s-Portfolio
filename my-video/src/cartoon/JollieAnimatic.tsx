import '@fontsource/inter/600.css';
import '@fontsource/inter/800.css';
import type React from 'react';
import {AbsoluteFill, interpolate, Sequence, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {JollieCartoon} from './JollieCartoon';

/* The same cartoon ad, shown the way it would run: inside a social feed,
   with a label that says this is an animatic (a concept preview), not the final ad. */

const ui: React.CSSProperties = {fontFamily: "'Inter', sans-serif", color: '#FFFFFF'};
const shadow = 'drop-shadow(0 2px 6px rgba(0,0,0,0.45))';

const Icon: React.FC<{d: string; label: string; top: number; fill?: boolean}> = ({d, label, top, fill}) => (
  <div style={{position: 'absolute', right: 34, top, width: 110, textAlign: 'center', filter: shadow}}>
    <svg viewBox="0 0 24 24" width={86} height={86} style={{display: 'block', margin: '0 auto'}}>
      <path d={d} fill={fill ? '#FFFFFF' : 'none'} stroke="#FFFFFF" strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
    <div style={{...ui, fontWeight: 600, fontSize: 30, marginTop: 4}}>{label}</div>
  </div>
);

const HEART = 'M12 20.5s-7.5-4.6-9.3-9.3C1.4 7.8 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.3 4.3 6.7-1.8 4.7-9.3 9.3-9.3 9.3z';
const BUBBLE = 'M4 5.5h16a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 3.5V17.5H4A1.5 1.5 0 0 1 2.5 16V7A1.5 1.5 0 0 1 4 5.5z';
const SHARE = 'M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5z';
const SAVE = 'M6 3.5h12v17l-6-4.5-6 4.5z';

const FeedUI: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const progress = frame / (durationInFrames - 1);
  // a like lands when she says "Mala pang korean ang kinis"
  const liked = frame >= 350;
  const pulse = interpolate(frame, [350, 356, 364], [1, 1.25, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill>
      {/* soft shade so the UI reads on the light room */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 520, background: 'linear-gradient(to top, rgba(20,10,8,0.55), rgba(20,10,8,0))'}} />

      {/* animatic label */}
      <div style={{position: 'absolute', top: 70, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{...ui, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: '#3A1A0C', background: 'rgba(255,255,255,0.85)', border: '3px solid #3A1A0C', borderRadius: 999, padding: '10px 26px'}}>
          ANIMATIC · CONCEPT PREVIEW
        </div>
      </div>

      {/* right rail */}
      <div style={{position: 'absolute', right: 0, top: 0, transform: `scale(1)`}}>
        <div style={{position: 'absolute', right: 34, top: 1010, width: 110, filter: shadow, transform: `scale(${pulse})`, textAlign: 'center'}}>
          <svg viewBox="0 0 24 24" width={86} height={86} style={{display: 'block', margin: '0 auto'}}>
            <path d={HEART} fill={liked ? '#FF4D6D' : 'none'} stroke={liked ? '#FF4D6D' : '#FFFFFF'} strokeWidth={1.8} strokeLinejoin="round" />
          </svg>
          <div style={{...ui, fontWeight: 600, fontSize: 30, marginTop: 4}}>{liked ? '12.4K' : '12.3K'}</div>
        </div>
      </div>
      <Icon d={BUBBLE} label="318" top={1170} />
      <Icon d={SAVE} label="2,041" top={1330} />
      <Icon d={SHARE} label="Share" top={1490} />

      {/* creator + sponsored + CTA */}
      <div style={{position: 'absolute', left: 44, bottom: 120, right: 200, filter: shadow}}>
        <div style={{...ui, fontWeight: 800, fontSize: 40}}>@creator.name</div>
        <div style={{...ui, fontWeight: 600, fontSize: 30, opacity: 0.9, marginTop: 6}}>Sponsored · Jollie</div>
      </div>
      <div style={{position: 'absolute', left: 44, right: 44, bottom: 40, height: 64, borderRadius: 12, background: '#FF8A4C', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px'}}>
        <span style={{...ui, fontWeight: 800, fontSize: 32}}>Shop now</span>
        <span style={{...ui, fontWeight: 800, fontSize: 36}}>›</span>
      </div>

      {/* progress bar */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 8, background: 'rgba(255,255,255,0.3)'}}>
        <div style={{width: `${progress * 100}%`, height: '100%', background: '#FFFFFF'}} />
      </div>
    </AbsoluteFill>
  );
};

export const JollieAnimatic: React.FC = () => (
  <AbsoluteFill>
    <Track name="Ad">
      <Sequence name="Cartoon ad">
        <JollieCartoon captionPad="0 170px 300px 60px" />
      </Sequence>
    </Track>
    <Track name="Feed UI">
      <Sequence name="Feed overlay">
        <FeedUI />
      </Sequence>
    </Track>
  </AbsoluteFill>
);
