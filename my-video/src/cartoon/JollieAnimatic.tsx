import type React from 'react';
import {AbsoluteFill, Sequence, Track} from 'remotion';
import {FeedUI} from '../shared/FeedUI';
import {type Cue, SfxTrack} from '../shared/Sfx';

const SFX: Cue[] = [
  {at: 22, sound: 'bite'},
  {at: 108, sound: 'whoosh'},
  {at: 300, sound: 'sparkle'},
  {at: 350, sound: 'tick'},
  {at: 440, sound: 'bite'},
  {at: 480, sound: 'pop'},
  {at: 490, sound: 'pop'},
  {at: 500, sound: 'pop'},
  {at: 628, sound: 'tear'},
  {at: 830, sound: 'pop'},
  {at: 840, sound: 'pop'},
  {at: 850, sound: 'pop'},
  {at: 1005, sound: 'ding', volume: 0.6},
];
import {JollieCartoon} from './JollieCartoon';

/* The same cartoon ad, shown the way it would run: inside a social feed,
   with a label that says this is an animatic (a concept preview), not the final ad. */

export const JollieAnimatic: React.FC = () => (
  <AbsoluteFill>
    <Track name="Ad">
      <Sequence name="Cartoon ad">
        <JollieCartoon captionPad="0 170px 300px 60px" />
      </Sequence>
    </Track>
    <Track name="Feed UI">
      <Sequence name="Feed overlay">
        <FeedUI brand="Jollie" />
      </Sequence>
    </Track>
    <Track name="Sound effects">
      <SfxTrack cues={SFX} />
    </Track>
  </AbsoluteFill>
);
