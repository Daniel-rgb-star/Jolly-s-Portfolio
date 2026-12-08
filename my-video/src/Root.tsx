import {Composition} from 'remotion';
import {JollieStoryboard} from './JollieStoryboard';
import {JollieCartoon} from './cartoon/JollieCartoon';
import {JollieAnimatic} from './cartoon/JollieAnimatic';
import {HoopsAnimatic, HOOPS_DURATION} from './hoops/HoopsAnimatic';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="HoopsAnimatic"
        component={HoopsAnimatic}
        durationInFrames={HOOPS_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="JollieAnimatic"
        component={JollieAnimatic}
        durationInFrames={1065}
        fps={30}
        width={1080}
        height={1920}
      />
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
