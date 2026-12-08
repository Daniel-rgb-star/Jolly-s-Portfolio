import type React from 'react';
import {AbsoluteFill, Sequence, Track} from 'remotion';
import {FeedUI} from '../shared/FeedUI';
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
  </AbsoluteFill>
);
