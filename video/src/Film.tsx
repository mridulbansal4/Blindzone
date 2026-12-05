import { springTiming, TransitionSeries, type TransitionPresentation, type TransitionPresentationComponentProps } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { Soundtrack } from "./audio";
import { Background } from "./components/Background";
import * as S from "./scenes/Scenes";
import { TIMELINE, TRANSITION, type SceneProps } from "./timeline";

const COMPONENTS: Record<string, React.FC<SceneProps>> = {
  s01_hook: S.S01Hook, s02_stat: S.S02Stat, s03_gap: S.S03Gap, s04_title: S.S04Title, s05_zone: S.S05Zone, s06_engine: S.S06Engine,
  s07_surprise: S.S07Surprise, s08_walkin: S.S08Walkin, s09_driver: S.S09Driver, s10_load: S.S10Load, s11_card: S.S11Card,
  s12_build: S.S12Build, s13_proof: S.S13Proof, s14_web: S.S14Web, s15_honest: S.S15Honest, s16_close: S.S16Close,
};

// Documentary dissolve: incoming scene fades up out of a slight blur. (Promo cut: add scale 1.04→1 for a zoom-fade.)
const Dissolve: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({ children, presentationDirection, presentationProgress: p }) => {
  const entering = presentationDirection === "entering";
  return <AbsoluteFill style={entering ? { opacity: p, filter: `blur(${(1 - p) * 6}px)` } : { opacity: 1 - p }}>{children}</AbsoluteFill>;
};
const dissolve = (): TransitionPresentation<Record<string, never>> => ({ component: Dissolve, props: {} });

export const Film: React.FC<{ bgm: boolean }> = ({ bgm }) => (
  <AbsoluteFill>
    <Background />
    <TransitionSeries>
      {TIMELINE.flatMap(({ id, duration, lead }, i) => {
        const Scene = COMPONENTS[id];
        const nodes = [
          <TransitionSeries.Sequence key={id} durationInFrames={duration} premountFor={30} name={id}>
            <Scene duration={duration} lead={lead} />
          </TransitionSeries.Sequence>,
        ];
        if (i < TIMELINE.length - 1)
          nodes.push(<TransitionSeries.Transition key={`${id}-t`} presentation={dissolve()} timing={springTiming({ config: { damping: 200 }, durationInFrames: TRANSITION, durationRestThreshold: 0.001 })} />);
        return nodes;
      })}
    </TransitionSeries>
    <Soundtrack bgm={bgm} />
  </AbsoluteFill>
);
