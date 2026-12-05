import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C } from "../theme";

/** Warm canvas with one slow light pool and a faded dot grid, continuous under every light scene. */
export const Background: React.FC = () => {
  const f = useCurrentFrame();
  const a = f / 110;
  return (
    <AbsoluteFill style={{ backgroundColor: C.canvas, overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 1600, height: 1600, left: -460 + Math.sin(a) * 120, top: -820 + Math.cos(a * 0.8) * 80, borderRadius: "50%", background: `radial-gradient(circle, #ffffffcc 0%, ${C.lifted}88 38%, transparent 68%)` }} />
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(${C.ink}14 1.2px, transparent 1.2px)`, backgroundSize: "34px 34px", backgroundPosition: `${(f * 0.15) % 34}px 0px`, maskImage: "radial-gradient(ellipse 70% 60% at 50% 45%, black 20%, transparent 80%)", WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 45%, black 20%, transparent 80%)" }} />
    </AbsoluteFill>
  );
};
