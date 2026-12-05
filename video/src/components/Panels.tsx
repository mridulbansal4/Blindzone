import type { CSSProperties, ReactNode } from "react";
import { Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { lerp, rise, useSpringIn } from "../anim";
import { C, FONT, MONO, SHADOW_LG } from "../theme";

/** A real Lens Studio preview still (public/live/lensc-*.png, 1392x1455) in a dark panel, with a slow push. */
export const LensPanel: React.FC<{
  src: string; height?: number; dur: number; push?: [number, number]; origin?: string; label?: string; delay?: number; style?: CSSProperties; children?: ReactNode; fade?: { src: string; at: number }; imgStyle?: CSSProperties;
}> = ({ src, height = 860, dur, push = [1.0, 1.08], origin = "50% 50%", label = "Lens Studio preview · SPECS", delay = 0, style, children, fade, imgStyle }) => {
  const f = useCurrentFrame();
  const p = useSpringIn(delay);
  const z = lerp(f, [0, dur], push, (t) => t);
  const bar = 52;
  const ih = height - bar;
  const iw = Math.round((ih * 1392) / 1455);
  const fadeK = fade ? lerp(f, [fade.at, fade.at + 14], [0, 1]) : 0;
  return (
    <div style={{ width: iw, height, borderRadius: 26, background: "#1c1c1b", boxShadow: SHADOW_LG, overflow: "hidden", display: "flex", flexDirection: "column", ...rise(p, 30, 6), ...style }}>
      <div style={{ height: bar, flexShrink: 0, display: "flex", alignItems: "center", gap: 12, padding: "0 22px", fontFamily: FONT, fontSize: 21, fontWeight: 600, color: "rgba(255,255,255,0.78)", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <span style={{ width: 10, height: 10, borderRadius: 5, background: C.red, boxShadow: "0 0 0 4px rgba(255,59,47,0.22)" }} />
        {label}
      </div>
      <div style={{ position: "relative", width: iw, height: ih, overflow: "hidden" }}>
        <Img src={staticFile(`live/${src}.png`)} style={{ position: "absolute", inset: 0, width: iw, height: ih, objectFit: "cover", transform: `scale(${z})`, transformOrigin: origin, ...imgStyle }} />
        {fade && <Img src={staticFile(`live/${fade.src}.png`)} style={{ position: "absolute", inset: 0, width: iw, height: ih, objectFit: "cover", transform: `scale(${z})`, transformOrigin: origin, opacity: fadeK }} />}
        {children}
      </div>
    </div>
  );
};

/** A real screen recording of the web demo (public/live/web-*.mp4, 1920x1080), full bleed or framed, muted. */
export const WebClip: React.FC<{ src: string; from?: number; rate?: number; dur: number; push?: [number, number]; origin?: string; style?: CSSProperties }> = ({ src, from = 0, rate = 1, dur, push = [1.0, 1.04], origin = "50% 45%", style }) => {
  const f = useCurrentFrame();
  const z = lerp(f, [0, dur], push, (t) => t);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", ...style }}>
      <OffthreadVideo src={staticFile(`live/${src}.mp4`)} muted playbackRate={rate} trimBefore={Math.round(from * 30)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: origin }} />
    </div>
  );
};

/** Dark terminal window. `lines` reveal one by one from `start`, `every` frames apart. */
export const Terminal: React.FC<{
  title: string; lines: { text: ReactNode; color?: string; hi?: number }[]; start?: number; every?: number; width: number; height: number; size?: number; style?: CSSProperties;
}> = ({ title, lines, start = 0, every = 4, width, height, size = 27, style }) => {
  const f = useCurrentFrame();
  const p = useSpringIn(0);
  return (
    <div style={{ width, height, borderRadius: 22, background: "#161615", boxShadow: SHADOW_LG, overflow: "hidden", ...rise(p, 30, 6), ...style }}>
      <div style={{ height: 50, display: "flex", alignItems: "center", gap: 10, padding: "0 20px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c }} />)}
        <span style={{ marginLeft: 14, fontFamily: MONO, fontSize: 18, color: "rgba(255,255,255,0.55)" }}>{title}</span>
      </div>
      <div style={{ padding: "22px 28px", display: "flex", flexDirection: "column", gap: size * 0.42 }}>
        {lines.map((l, i) => {
          const at = start + i * every;
          const k = lerp(f, [at, at + 8], [0, 1]);
          const hk = l.hi !== undefined ? lerp(f, [l.hi, l.hi + 12], [0, 1]) : 0;
          return (
            <div key={i} style={{ position: "relative", fontFamily: MONO, fontSize: size, lineHeight: 1.25, whiteSpace: "pre", color: l.color ?? "rgba(255,255,255,0.86)", opacity: k, transform: `translateX(${(1 - k) * 10}px)` }}>
              <div style={{ position: "absolute", left: -12, right: -12, top: -5, bottom: -5, borderRadius: 8, background: `rgba(207,69,0,${0.32 * hk})`, boxShadow: `inset 0 0 0 ${2 * hk}px rgba(243,115,56,${0.9 * hk})` }} />
              <span style={{ position: "relative" }}>{l.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Small rounded label over footage or cards. */
export const Tag: React.FC<{ children: ReactNode; delay?: number; dark?: boolean; style?: CSSProperties }> = ({ children, delay = 0, dark, style }) => {
  const p = useSpringIn(delay);
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "10px 22px 12px", borderRadius: 999, background: dark ? "rgba(20,20,19,0.72)" : "rgba(255,255,255,0.94)", boxShadow: dark ? "0 0 0 1px rgba(255,255,255,0.18)" : `0 0 0 1px ${C.border}`, fontFamily: FONT, fontSize: 26, fontWeight: 600, color: dark ? "#fff" : C.ink, whiteSpace: "nowrap", ...rise(p, 16, 4), ...style }}>
      {children}
    </div>
  );
};

/** A real screen recording of the Lens Studio Preview panel (public/live/lsv-*.mp4, 984x2020), framed and labelled. */
export const LensVideo: React.FC<{ src: string; from?: number; height?: number; delay?: number; label?: string; style?: CSSProperties; children?: ReactNode }> = ({ src, from = 0, height = 880, delay = 0, label = "Lens Studio preview · screen recording", style, children }) => {
  const p = useSpringIn(delay);
  const bar = 46;
  const vh = height - bar;
  const vw = Math.round((vh * 984) / 2020);
  return (
    <div style={{ width: vw, height, borderRadius: 24, background: "#1c1c1b", boxShadow: SHADOW_LG, overflow: "hidden", display: "flex", flexDirection: "column", ...rise(p, 30, 6), ...style }}>
      <div style={{ height: bar, flexShrink: 0, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", fontFamily: FONT, fontSize: 19, fontWeight: 700, color: "rgba(255,255,255,0.8)", whiteSpace: "nowrap" }}>
        <span style={{ width: 10, height: 10, borderRadius: 5, background: C.red, boxShadow: "0 0 0 4px rgba(255,59,47,0.22)" }} />
        {label}
      </div>
      <div style={{ position: "relative", width: vw, height: vh, overflow: "hidden" }}>
        <OffthreadVideo src={staticFile(`live/${src}.mp4`)} muted trimBefore={Math.round(from * 30)} style={{ width: vw, height: vh, objectFit: "cover", display: "block" }} />
        {children}
      </div>
    </div>
  );
};
