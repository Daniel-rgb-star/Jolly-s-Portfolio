import {Composition} from 'remotion';
import {JollieStoryboard} from './JollieStoryboard';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="JollieStoryboard"
        component={JollieStoryboard}
        durationInFrames={930}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
