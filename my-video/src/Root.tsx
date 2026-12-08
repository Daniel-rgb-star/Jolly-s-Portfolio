import {Composition} from 'remotion';
import {JollieStoryboard} from './JollieStoryboard';
import {JollieCartoon} from './cartoon/JollieCartoon';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="JollieCartoon"
        component={JollieCartoon}
        durationInFrames={1065}
        fps={30}
        width={1080}
        height={1920}
      />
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
