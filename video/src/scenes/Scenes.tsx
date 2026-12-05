import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { EASE_IO, lerp, rise, useSpringIn } from "../anim";
import { Broll, Scrim } from "../components/Broll";
import { LensPanel, LensVideo, Tag, Terminal, WebClip } from "../components/Panels";
import { CHROME, Window } from "../components/Window";
import { cue, type SceneProps } from "../timeline";
import { CLIP, clipFrame, FROM, LENS, LFROM } from "../clips";
import { Lockup } from "../components/Logo";
import { C, FONT, MONO, SHADOW_MD } from "../theme";
import { Caption, Kicker, Note, Sub, Title } from "../ui";
import voiceover from "../voiceover.json";

type VoId = keyof typeof voiceover;
const at = (vo: VoId, lead: number, frag: string, n = 0) => lead + cue(vo, frag, n);
const voEnd = (vo: VoId, lead: number) => lead + Math.ceil(voiceover[vo] * 30);

// ---------- shared bits ----------
const Logo: React.FC<{ size?: number; color?: string }> = ({ size = 160, color = C.ink }) => (
  <div style={{ display: "flex", alignItems: "center", gap: size * 0.3, fontFamily: FONT, fontWeight: 800, fontSize: size, color, letterSpacing: -size * 0.02, lineHeight: 1 }}>
    <span style={{ width: size * 0.42, height: size * 0.42, borderRadius: size * 0.11, background: C.red, flexShrink: 0 }} />
    BlindZone
  </div>
);

const Chip: React.FC<{ color: string; label: string; text: string; delay: number }> = ({ color, label, text, delay }) => {
  const p = useSpringIn(delay);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "20px 28px", borderRadius: 22, background: C.surface, boxShadow: SHADOW_MD, fontFamily: FONT, ...rise(p, 26, 6) }}>
      <span style={{ width: 34, height: 34, borderRadius: 9, background: color, flexShrink: 0 }} />
      <span style={{ fontSize: 38, fontWeight: 800, color: C.ink, minWidth: 128 }}>{label}</span>
      <span style={{ fontSize: 34, fontWeight: 500, color: C.muted }}>{text}</span>
    </div>
  );
};

const Column: React.FC<{ left: number; top?: number; width: number; children: ReactNode; gap?: number }> = ({ left, top = 0, width, children, gap = 26 }) => (
  <div style={{ position: "absolute", left, top, bottom: 0, width, display: "flex", flexDirection: "column", justifyContent: "center", gap }}>{children}</div>
);

// ---------- 1. Hook ----------
export const S01Hook: React.FC<SceneProps> = ({ duration }) => (
  <AbsoluteFill>
    <Broll src="hook" dur={duration} push={[1.03, 1.15]} dim={0.12} />
    <Scrim strength={0.45} />
  </AbsoluteFill>
);

// ---------- 2. The number ----------
export const S02Stat: React.FC<SceneProps> = ({ lead }) => {
  const f = useCurrentFrame();
  const t74 = at("s02_stat", lead, "74");
  const t94 = at("s02_stat", lead, "94");
  const a = Math.round(lerp(f, [t74 - 4, t74 + 16], [0, 74]));
  const b = Math.round(lerp(f, [t94 - 6, t94 + 14], [0, 94]));
  const pNum = useSpringIn(t74 - 4);
  const pDash = useSpringIn(t94 - 8);
  return (
    <AbsoluteFill style={{ background: "#121211" }}>
      <Broll src="hook" dur={600} push={[1.15, 1.2]} dim={0.78} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 55% at 50% 52%, rgba(207,69,0,0.20), transparent 70%)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 28 }}>
        <div style={{ display: "flex", justifyContent: "center" }}><Kicker dark delay={at("s02_stat", lead, "2011")}>United States · 2011 to 2017</Kicker></div>
        <div style={{ display: "flex", alignItems: "baseline", fontFamily: FONT, fontWeight: 800, fontSize: 300, lineHeight: 1, color: "#fff", letterSpacing: -6, ...rise(pNum, 40, 12) }}>
          <span style={{ minWidth: 330, textAlign: "right" }}>{a}</span>
          <span style={{ color: C.accent, margin: "0 24px", opacity: pDash }}>–</span>
          <span style={{ minWidth: 330, opacity: pDash }}>{b}</span>
        </div>
        <Sub delay={at("s02_stat", lead, "workers")} size={50} color="rgba(255,255,255,0.86)" align="center">
          worker deaths involving forklifts, <b style={{ color: "#fff" }}>every year</b>
        </Sub>
      </AbsoluteFill>
      <Note dark delay={t74}>Source: U.S. Bureau of Labor Statistics, fatal injuries involving forklifts, 2011–2017</Note>
    </AbsoluteFill>
  );
};

// ---------- 3. The gap ----------
export const S03Gap: React.FC<SceneProps> = ({ duration, lead }) => {
  const nobody = at("s03_gap", lead, "nobody");
  return (
    <AbsoluteFill>
      <Broll src="gap" dur={duration} push={[1.04, 1.12]} dim={0.1} />
      <Scrim strength={0.7} />
      <Caption delay={at("s03_gap", lead, "stay")} out={nobody - 8} size={60}>“Stay out of the blind spot.”</Caption>
      <Caption delay={nobody} size={84}>Where is it?</Caption>
    </AbsoluteFill>
  );
};

// ---------- 4. Title ----------
export const S04Title: React.FC<SceneProps> = ({ lead }) => {
  const f = useCurrentFrame();
  const p = lerp(f, [lead - 12, lead + 42], [0, 1], (t) => t);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 36 }}>
      <Lockup size={150} p={p} />
      <Sub delay={lead + 30} size={46} color={C.muted} align="center">A Lens for Snap SPECS</Sub>
      <div style={{ display: "flex", gap: 18, marginTop: 6 }}>
        <Tag delay={at("s04_title", lead, "floor")}>On the floor</Tag>
        <Tag delay={at("s04_title", lead, "real")}>At real size</Tag>
        <Tag delay={at("s04_title", lead, "around")}>Around a full-size forklift</Tag>
      </div>
    </AbsoluteFill>
  );
};

/** A small label pinned on a Lens recording (coordinates inside the panel's video area). */
const Pin: React.FC<{ x: number; y: number; text: string; delay: number }> = ({ x, y, text, delay }) => {
  const p = useSpringIn(delay);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: p, zIndex: 5 }}>
      <span style={{ width: 14, height: 14, borderRadius: 7, background: C.cyan, boxShadow: "0 0 0 5px rgba(43,184,201,0.35)" }} />
      <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 22, color: "#fff", background: "rgba(20,20,19,0.85)", padding: "5px 12px", borderRadius: 999, whiteSpace: "nowrap" }}>{text}</span>
    </div>
  );
};

// ---------- 5. The zone (real Lens Studio screen recording; opens on the whole editor) ----------
const WebInset: React.FC<{ src: string; from: number; dur: number; delay: number; label: string; top?: number; width?: number }> = ({ src, from, dur, delay, label, top = 420, width = 840 }) => {
  const p = useSpringIn(delay);
  const W = width, H = Math.round((W * 1080) / 1920);
  return (
    <div style={{ position: "absolute", left: 720, top, ...rise(p, 30, 6) }}>
      <Window width={W} height={H + CHROME} url="BlindZone web demo · same engine">
        <WebClip src={src} from={from} dur={dur} push={[1, 1.03]} />
      </Window>
      <div style={{ marginTop: 14 }}><Tag delay={delay + 6}>{label}</Tag></div>
    </div>
  );
};
const EditorIntro: React.FC<{ end: number }> = ({ end }) => {
  const f = useCurrentFrame();
  const z = lerp(f, [end - 30, end], [1, 2.6], EASE_IO);
  const gone = lerp(f, [end - 8, end + 4], [0, 1]);
  return (
    <AbsoluteFill style={{ opacity: 1 - gone, background: "#1b1b1b", zIndex: 30 }}>
      <AbsoluteFill style={{ transformOrigin: "1670px 600px", transform: `scale(${z})` }}>
        <OffthreadVideo src={staticFile(`live/${LENS.full.src}.mp4`)} muted style={{ width: 1920, height: 1136, marginTop: -28 }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 60, top: 980 }}><Tag dark>Screen recording · BlindZone running in Lens Studio 5.23.2 · Preview: SPECS 27</Tag></div>
    </AbsoluteFill>
  );
};
export const S05Zone: React.FC<SceneProps> = ({ lead }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", left: 130, top: 40 }}>
      <LensVideo height={1000} src={LENS.overview.src} delay={0} />
    </div>
    <Column left={720} width={1080}>
      <Kicker delay={at("s05_zone", lead, "pinch")}>One pinch</Kicker>
      <Title lines={["The floor *lights* *up.*"]} delay={at("s05_zone", lead, "floor")} size={92} weight={800} />
      <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 10, width: 820 }}>
        <Chip color={C.red} label="Red" text="a standing adult is hidden" delay={at("s05_zone", lead, "red")} />
        <Chip color={C.amber} label="Amber" text="someone crouching" delay={at("s05_zone", lead, "amber")} />
        <Chip color={C.yellow} label="Yellow" text="only the floor" delay={at("s05_zone", lead, "yellow")} />
      </div>
    </Column>
    <EditorIntro end={Math.max(84, at("s05_zone", lead, "red") - 2)} />
  </AbsoluteFill>
);

// ---------- 6. The engine (simplified plan view) ----------
const EYE = { x: 1010, y: 600 };
const OBST = [
  { x: 1130, y: 562, r: 9 }, // mast rails
  { x: 1130, y: 638, r: 9 },
  { x: 1128, y: 600, r: 6 }, // lift cylinder
  { x: 1098, y: 556, r: 6 }, // front guard posts
  { x: 1098, y: 644, r: 6 },
  { x: 948, y: 556, r: 6 }, // rear guard posts
  { x: 948, y: 644, r: 6 },
];
const GRID = { x0: 660, x1: 1800, y0: 150, y1: 1040, cell: 20 };
const blockedAt = (px: number, py: number) => {
  const dx = px - EYE.x, dy = py - EYE.y, L2 = dx * dx + dy * dy;
  return OBST.some((o) => {
    const t = ((o.x - EYE.x) * dx + (o.y - EYE.y) * dy) / L2;
    if (t <= 0 || t >= 1) return false;
    const cx = EYE.x + t * dx - o.x, cy = EYE.y + t * dy - o.y;
    return cx * cx + cy * cy < o.r * o.r;
  });
};
const inTruck = (x: number, y: number) => x > 905 && x < 1262 && y > 538 && y < 662;
const CELLS = (() => {
  const out: { x: number; y: number; d: number; red: boolean }[] = [];
  for (let x = GRID.x0; x < GRID.x1; x += GRID.cell)
    for (let y = GRID.y0; y < GRID.y1; y += GRID.cell) {
      const cx = x + GRID.cell / 2, cy = y + GRID.cell / 2;
      if (inTruck(cx, cy)) continue;
      out.push({ x, y, d: Math.hypot(cx - EYE.x, cy - EYE.y), red: blockedAt(cx, cy) });
    }
  return out;
})();
const firstHit = (ang: number) => {
  const ux = Math.cos(ang), uy = Math.sin(ang);
  let best = Infinity;
  for (const o of OBST) {
    const ox = o.x - EYE.x, oy = o.y - EYE.y, t = ox * ux + oy * uy;
    if (t <= 0) continue;
    const d2 = ox * ox + oy * oy - t * t;
    if (d2 < o.r * o.r) best = Math.min(best, t - Math.sqrt(o.r * o.r - d2));
  }
  return best;
};
const RAYS = Array.from({ length: 72 }, (_, i) => (i / 72) * Math.PI * 2 + 0.03).map((a) => ({ a, hit: firstHit(a) }));

export const S06Engine: React.FC<SceneProps> = ({ lead }) => {
  const f = useCurrentFrame();
  const t0 = at("s06_engine", lead, "sight");
  const t1 = at("s06_engine", lead, "floor") + 12;
  const R = lerp(f, [t0, t1], [0, 1250], (t) => t);
  const rayFade = lerp(f, [t1 + 6, t1 + 30], [1, 0.25]);
  const three = at("s06_engine", lead, "three");
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <mask id="fadeEdge"><rect width={1920} height={1080} fill="url(#edge)" /></mask>
          <radialGradient id="edge" cx={EYE.x} cy={EYE.y} r={760} gradientUnits="userSpaceOnUse">
            <stop offset="0.75" stopColor="#fff" /><stop offset="1" stopColor="#000" />
          </radialGradient>
        </defs>
        <g mask="url(#fadeEdge)">
          {CELLS.map((c, i) => (c.d < R ? <rect key={i} x={c.x + 1} y={c.y + 1} width={GRID.cell - 2} height={GRID.cell - 2} rx={3} fill={c.red ? C.red : "#e2dcd3"} opacity={c.red ? 0.9 : 0.75} /> : null))}
          {RAYS.map(({ a, hit }, i) => {
            const len = Math.min(R, 1250);
            const ex = EYE.x + Math.cos(a) * Math.min(len, hit), ey = EYE.y + Math.sin(a) * Math.min(len, hit);
            return (
              <g key={i} opacity={rayFade}>
                <line x1={EYE.x} y1={EYE.y} x2={ex} y2={ey} stroke={C.ink} strokeOpacity={0.28} strokeWidth={1.4} />
                {len > hit && <line x1={ex} y1={ey} x2={EYE.x + Math.cos(a) * len} y2={EYE.y + Math.sin(a) * len} stroke={C.red} strokeOpacity={0.55} strokeWidth={1.6} strokeDasharray="6 6" />}
              </g>
            );
          })}
        </g>
        {/* forklift, top view */}
        <rect x={905} y={548} width={215} height={104} rx={18} fill="#e8b923" stroke={C.ink} strokeOpacity={0.5} strokeWidth={2} />
        <rect x={905} y={548} width={52} height={104} rx={14} fill="#c9971a" />
        <rect x={1140} y={572} width={118} height={9} rx={3} fill={C.charcoal} />
        <rect x={1140} y={619} width={118} height={9} rx={3} fill={C.charcoal} />
        <rect x={1122} y={548} width={14} height={104} rx={4} fill={C.charcoal} opacity={0.35} />
        {OBST.map((o, i) => <circle key={i} cx={o.x} cy={o.y} r={o.r} fill={C.ink} />)}
        <circle cx={EYE.x} cy={EYE.y} r={11} fill={C.brand} stroke="#fff" strokeWidth={4} />
      </svg>
      <div style={{ position: "absolute", left: EYE.x - 120, top: EYE.y + 70, width: 240, textAlign: "center", fontFamily: FONT, fontSize: 24, fontWeight: 700, color: C.brand, opacity: lerp(f, [t0, t0 + 12], [0, 1]) }}>driver's eye</div>
      <div style={{ position: "absolute", left: 110, top: 0, bottom: 0, width: 560, display: "flex", flexDirection: "column", justifyContent: "center", gap: 24 }}>
        <Kicker delay={lead}>How it works</Kicker>
        <Title lines={["A sight line", "to every", "floor cell"]} delay={t0} size={78} weight={800} stagger={3} />
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 8 }}>
          {[["0 m", "the floor"], ["0.9 m", "someone crouching"], ["1.5 m", "a standing adult"]].map(([h, w], i) => (
            <Tag key={h} delay={three + i * 5} style={{ alignSelf: "flex-start" }}><b style={{ color: C.brand, minWidth: 74, display: "inline-block" }}>{h}</b>{w}</Tag>
          ))}
        </div>
      </div>
      <Note delay={t0 + 20}>Simplified top view. The engine tests 10 cm cells at NIOSH's three target heights.</Note>
    </AbsoluteFill>
  );
};

// ---------- 7. The surprise (web demo, same engine; the cursor orbits) ----------
const TopShade: React.FC<{ h?: number }> = ({ h = 44 }) => <AbsoluteFill style={{ background: `linear-gradient(to bottom, rgba(20,20,19,0.82) 0%, rgba(20,20,19,0.5) ${h / 2}%, rgba(20,20,19,0) ${h}%)` }} />;
const TextCard: React.FC<{ children: ReactNode; delay: number }> = ({ children, delay }) => {
  const p = useSpringIn(delay - 6);
  return <div style={{ position: "absolute", left: 80, top: 70, padding: "26px 34px 30px", borderRadius: 26, background: "rgba(20,20,19,0.78)", boxShadow: "0 20px 50px rgba(0,0,0,0.3)", display: "flex", flexDirection: "column", gap: 14, opacity: p }}>{children}</div>;
};
/** Ring that pulses around the web demo's walk-in warning (top centre of the 1920x1080 capture). */
const Callout: React.FC<{ at: number; label: string }> = ({ at: t, label }) => {
  const f = useCurrentFrame();
  const k = lerp(f, [t, t + 14], [0, 1]);
  const pulse = 1 + 0.04 * Math.sin((f - t) / 4) * (f > t ? 1 : 0);
  return (
    <div style={{ position: "absolute", left: 812, top: 8, width: 296, height: 92, borderRadius: 50, border: `4px solid ${C.red}`, boxShadow: `0 0 0 ${10 * k}px rgba(255,59,47,0.25)`, opacity: k, transform: `scale(${(1.15 - 0.15 * k) * pulse})` }}>
      <div style={{ position: "absolute", top: 104, left: "50%", transform: "translateX(-50%)", whiteSpace: "nowrap", fontFamily: FONT, fontWeight: 800, fontSize: 26, color: "#fff", background: C.red, padding: "6px 16px", borderRadius: 999 }}>{label}</div>
    </div>
  );
};
const WebBadge: React.FC<{ delay: number }> = ({ delay }) => <div style={{ position: "absolute", right: 70, top: 86 }}><Tag dark delay={delay}>Web demo · same engine as the Lens</Tag></div>;
/** A small real Lens Studio still beside the web footage, so every beat shows the Lens too. */
const LensInset: React.FC<{ src: string; label: string; delay: number; dur: number; top?: number; origin?: string; push?: [number, number] }> = ({ src, label, delay, dur, top = 190, origin, push = [1.02, 1.1] }) => (
  <div style={{ position: "absolute", right: 60, top }}>
    <LensPanel src={src} height={470} dur={dur} push={push} origin={origin} label={label} delay={delay} />
  </div>
);
export const S07Surprise: React.FC<SceneProps> = ({ duration, lead }) => (
  <AbsoluteFill>
    <WebClip src={CLIP.orbit.src} from={FROM.s07} dur={duration} push={[1.04, 1.1]} origin="50% 35%" />
    <TextCard delay={lead}>
      <Kicker dark delay={lead}>The surprise</Kicker>
      <Title lines={["Not behind the counterweight:"]} delay={at("s07_surprise", lead, "long")} size={58} color="#fff" weight={700} stagger={3} />
      <Title lines={["*strips* fanning out from the mast"]} delay={at("s07_surprise", lead, "strips")} size={58} color="#fff" weight={800} stagger={3} accent={`linear-gradient(90deg, ${C.red}, ${C.accent})`} />
    </TextCard>
    <WebBadge delay={lead + 6} />
    <div style={{ position: "absolute", right: 70, top: 150 }}><Tag dark delay={lead + 30} style={{ fontSize: 22, fontWeight: 600 }}>One fixed eye point: strips behind thin guard posts are an upper bound</Tag></div>
  </AbsoluteFill>
);

// ---------- 8. Walk in (Lens screen recording: a real walk onto the marked spot; web inset) ----------
export const S08Walkin: React.FC<SceneProps> = ({ duration, lead }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", left: 130, top: 40 }}>
      <LensVideo height={1000} src={LENS.walk.src} from={LFROM.s08} />
    </div>
    <div style={{ position: "absolute", left: 720, top: 110, display: "flex", flexDirection: "column", gap: 16 }}>
      <Kicker delay={lead}>Walk in</Kicker>
      <Title lines={["A chime plays *once.*"]} delay={at("s08_walkin", lead, "chime")} size={80} weight={800} stagger={3} />
      <Sub delay={at("s08_walkin", lead, "floor")} size={29} width={1160}>On the floor ahead: <b style={{ color: C.ink }}>“Driver can't see you here · 3.2 m in front of the forks”</b></Sub>
      <Sub delay={at("s08_walkin", lead, "floor") + 10} size={23} color={C.muted} width={1000}>The narrow Preview panel crops the label's left edge.</Sub>
    </div>
    <WebInset src={CLIP.walk.src} from={FROM.s08} dur={duration} delay={lead + 10} label="Same walk in the web demo (W A S D)" />
  </AbsoluteFill>
);

// ---------- 9. Driver's eyes (Lens screen recording; web inset) ----------
export const S09Driver: React.FC<SceneProps> = ({ duration, lead }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", left: 130, top: 40 }}>
      <LensVideo height={1000} src={LENS.driver.src} from={LFROM.s09}>
        <Pin x={200} y={330} delay={at("s09_driver", lead, "seat")} text="mast" />
        <Pin x={200} y={700} delay={at("s09_driver", lead, "hidden")} text="your spot is behind it" />
      </LensVideo>
    </div>
    <div style={{ position: "absolute", left: 720, top: 110, display: "flex", flexDirection: "column", gap: 14 }}>
      <Kicker delay={at("s09_driver", lead, "pinch")}>Driver's eyes</Kicker>
      <Title lines={["You're in the seat."]} delay={at("s09_driver", lead, "seat")} size={80} weight={800} stagger={3} />
      <Title lines={["The spot you stood on is *hidden* behind the mast."]} delay={at("s09_driver", lead, "hidden")} size={40} weight={600} color={C.muted} stagger={2} />
    </div>
    <WebInset src={CLIP.driver.src} from={FROM.s09} dur={duration} delay={lead + 10} label="Web demo: drag to look, set the eye height" />
  </AbsoluteFill>
);

// ---------- 10. Load (Lens screen recording; numbers from the engine) ----------
export const S10Load: React.FC<SceneProps> = ({ duration, lead }) => {
  const f = useCurrentFrame();
  const t18 = at("s10_load", lead, "18");
  const t24 = at("s10_load", lead, "24");
  const v = lerp(f, [t24 - 4, t24 + 18], [18.1, 24.3]);
  const pA = useSpringIn(t18 - 4);
  const pB = useSpringIn(t24 - 6);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 130, top: 40 }}>
        <LensVideo height={1000} src={LENS.load.src} from={LFROM.s10}>
          <Pin x={130} y={390} delay={at("s10_load", lead, "load") + 12} text="pallet load on the forks" />
        </LensVideo>
      </div>
      <div style={{ position: "absolute", left: 720, top: 110, display: "flex", flexDirection: "column", gap: 12 }}>
        <Kicker delay={lead}>Load on the forks</Kicker>
        <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 700, color: C.muted, opacity: pA }}>Red inside the 12 m zone</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 22, fontFamily: FONT, fontWeight: 800, color: C.ink, lineHeight: 1 }}>
          <span style={{ fontSize: 104, ...rise(pA, 30, 8) }}>18.1</span>
          <span style={{ fontSize: 70, color: C.brand, opacity: pB }}>→</span>
          <span style={{ fontSize: 104, color: C.red, opacity: pB }}>{v.toFixed(1)}</span>
          <span style={{ fontSize: 50, color: C.muted, opacity: pB }}>m²</span>
        </div>
        <Sub delay={at("s10_load", lead, "osha")} size={32} width={1000}>If the load blocks the forward view, OSHA says: travel with it <b style={{ color: C.ink }}>trailing</b>.</Sub>
      </div>
      <WebInset src={CLIP.load.src} from={FROM.s10} dur={duration} delay={lead + 10} label="Web demo: the load toggle" top={470} width={760} />
      <Note delay={at("s10_load", lead, "osha")}>OSHA 29 CFR 1910.178(n)(4) · areas from the BlindZone engine</Note>
    </AbsoluteFill>
  );
};

// ---------- 11. The card dims (Lens) ----------
export const S11Card: React.FC<SceneProps> = ({ duration, lead }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", left: 140, top: 110 }}>
      <LensPanel src="lensc-06-card-lit" dur={duration} push={[1.0, 1.1]} origin="50% 50%">
        <div style={{ position: "absolute", right: 22, top: 22 }}>
          <Tag dark delay={at("s11_card", lead, "look")}>Looking down: the card lights up</Tag>
        </div>
      </LensPanel>
    </div>
    <Column left={1010} width={800}>
      <Kicker delay={lead}>Out of your way</Kicker>
      <Title lines={["Dimmed until", "you look *down.*"]} delay={at("s11_card", lead, "dimmed")} size={92} weight={800} />
      <Sub delay={at("s11_card", lead, "eyes")} size={38}>Your eyes stay on the floor.</Sub>
    </Column>
  </AbsoluteFill>
);

// ---------- 12. How it was built ----------
const GIT = [
  ["e166be3", "Start from the SPECS Base Template (Lens Studio 5.23.2, SIK + UI Kit)"],
  ["cf9729e", "Install the Devpost Learn skill pack (npx skills add challengepost/…"],
  ["3c034c5", "Approve the BlindZone design brief (plan-lens)"],
  ["7f7f8c0", "Amend the brief to match the geometry, before any code"],
  ["5b9abce", "Brief: widen the zone to 12 m so the 3 m marked point fits"],
  ["447c5e7", "Add the blind-area engine and its tests"],
  ["e3593ea", "Add README: problem, evidence, logic proven / feel unproven, sources"],
  ["830c65d", "Build the BlindZone Lens: stand-in, blind-area floor, walk-in, driver's…"],
];
const Step: React.FC<{ n: string; title: string; text: string; delay: number }> = ({ n, title, text, delay }) => {
  const p = useSpringIn(delay);
  return (
    <div style={{ display: "flex", gap: 20, alignItems: "flex-start", ...rise(p, 24, 6) }}>
      <div style={{ width: 54, height: 54, borderRadius: 27, background: C.ink, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 800, fontSize: 28, flexShrink: 0 }}>{n}</div>
      <div style={{ fontFamily: FONT }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.ink, lineHeight: 1.15 }}>{title}</div>
        <div style={{ fontSize: 28, fontWeight: 500, color: C.muted, lineHeight: 1.35 }}>{text}</div>
      </div>
    </div>
  );
};
export const S12Build: React.FC<SceneProps> = ({ lead }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", left: 100, top: 560 }}>
      <Terminal
        title="build session · Lens Studio MCP calls (to the last build commit)"
        width={1180}
        height={420}
        size={22}
        start={at("s12_build", lead, "claude") - 6}
        every={3}
        lines={[
          { text: <><span style={{ color: "#f3b25b" }}>153</span>  Lens Studio MCP calls by the coding agent</>, color: "#fff", hi: at("s12_build", lead, "lens") },
          { text: "run_leaf_scenario 25 · VirtualScene 22 · RecompileTypeScript 17" },
          { text: "PreviewPanel 15 · MovePreviewCamera 14 · ExecuteEditorCode 12" },
          { text: "scene-graphql 8 · RunAndCollectLogs 8 · …" },
          { text: <><span style={{ color: "#f3b25b" }}>CLAD skills</span>  lens-studio-router · scene-construction · specs-build-ui</> },
          { text: "            build-sfx · specs-leaf-write-scenarios · specs-leaf-run-in-preview" },
        ]}
      />
    </div>
    <div style={{ position: "absolute", left: 100, top: 70 }}>
      <Terminal
        title="git log --oneline --reverse"
        width={1180}
        height={460}
        size={22}
        start={lead}
        every={3}
        lines={GIT.map(([h, m], i) => ({
          text: <><span style={{ color: "#f3b25b" }}>{h}</span>{"  " + m}</>,
          hi: i === 2 ? at("s12_build", lead, "brief") : i === 5 ? at("s12_build", lead, "code") : undefined,
        }))}
      />
    </div>
    <div style={{ position: "absolute", left: 1350, top: 0, bottom: 0, width: 520, display: "flex", flexDirection: "column", justifyContent: "center", gap: 40 }}>
      <Step n="1" title="Plan first" text="The design brief, approved before any code" delay={at("s12_build", lead, "planned")} />
      <Step n="2" title="CLAD" text="A coding agent with the Lens Studio agent plugin" delay={at("s12_build", lead, "claude")} />
      <Step n="3" title="Lens Studio MCP" text="The agent builds and checks the scene" delay={at("s12_build", lead, "lens")} />
    </div>
  </AbsoluteFill>
);

// ---------- 13. Proof ----------
const LEAF = [
  ["DC1_ShowBlindArea", "3.455s"], ["DC2_WalkInChime", "4.271s"], ["DC3_DriversEyes", "3.679s"], ["DC4_Reset", "3.183s"],
  ["DC5_Load", "4.079s"], ["DC6_Height", "3.646s"], ["DC7_CardDims", "4.162s"],
];
export const S13Proof: React.FC<SceneProps> = ({ lead }) => {
  const f = useCurrentFrame();
  const seven = at("s13_proof", lead, "seven");
  const t37 = at("s13_proof", lead, "37");
  const pBadge = useSpringIn(seven);
  const pPanel = useSpringIn(lead - 4);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 110, top: 150, width: 860, borderRadius: 26, background: C.surface, boxShadow: SHADOW_MD, padding: "30px 36px", ...rise(pPanel, 30, 6) }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: FONT, marginBottom: 18 }}>
          <div style={{ fontSize: 30, fontWeight: 800, color: C.ink }}>LEAF scenarios · Lens Studio preview</div>
          <div style={{ fontFamily: FONT, fontSize: 26, fontWeight: 800, color: "#fff", background: C.green, padding: "8px 18px", borderRadius: 999, ...rise(pBadge, 12, 4) }}>7 / 7 passed</div>
        </div>
        {LEAF.map(([name, t], i) => {
          const d = lead + 6 + i * Math.max(3, Math.floor((seven - lead - 6) / 7));
          const k = lerp(f, [d, d + 8], [0, 1]);
          return (
            <div key={name} style={{ display: "flex", alignItems: "center", gap: 18, padding: "13px 0", borderTop: `1px solid ${C.border}`, fontFamily: MONO, fontSize: 26, opacity: 0.25 + 0.75 * k }}>
              <span style={{ width: 30, height: 30, borderRadius: 15, background: k > 0.5 ? C.green : C.border, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 19, fontFamily: FONT, fontWeight: 800 }}>✓</span>
              <span style={{ color: C.ink, flex: 1 }}>{name}</span>
              <span style={{ color: k > 0.5 ? C.green : C.faint, fontWeight: 600 }}>{k > 0.5 ? "PASSED" : "RUNS"}</span>
              <span style={{ color: C.faint, width: 92, textAlign: "right" }}>{t}</span>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 1030, top: 290 }}>
        <Terminal
          title="npm test"
          width={790}
          height={420}
          size={23}
          start={at("s13_proof", lead, "and")}
          every={3}
          lines={[
            { text: "✓ tests/visibility.test.ts (8 tests)", color: "#7fd79b" },
            { text: "✓ tests/blindGrid.closedForm.test.ts (14 tests)", color: "#7fd79b" },
            { text: "✓ tests/forklift.test.ts (15 tests)", color: "#7fd79b" },
            { text: " " },
            { text: " Test Files  3 passed (3)" },
            { text: "      Tests  37 passed (37)", color: "#fff", hi: t37 },
          ]}
        />
      </div>
      <Note delay={seven}>LEAF run log: docs/evidence/leaf-run-2026-12-05.log</Note>
    </AbsoluteFill>
  );
};

// ---------- 14. Web demo (the cursor clicks "Try the demo") ----------
export const S14Web: React.FC<SceneProps> = ({ duration, lead }) => {
  const W = 1440, H = Math.round((W * 1080) / 1920);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ marginTop: 70 }}>
        <Window width={W} height={H + CHROME} url="localhost · BlindZone web demo">
          <WebClip src={CLIP.land.src} from={FROM.s14} dur={duration} push={[1, 1.03]} />
        </Window>
      </div>
      <div style={{ position: "absolute", left: 140, bottom: 70 }}><Tag delay={lead + 4}>Same engine, in the browser · no glasses needed</Tag></div>
    </AbsoluteFill>
  );
};

// ---------- 15. Honest ----------
const Col: React.FC<{ delay: number; mark: string; color: string; head: string; text: string }> = ({ delay, mark, color, head, text }) => {
  const p = useSpringIn(delay);
  return (
    <div style={{ width: 720, padding: "44px 48px", borderRadius: 30, background: C.surface, boxShadow: SHADOW_MD, fontFamily: FONT, ...rise(p, 36, 8) }}>
      <div style={{ width: 70, height: 70, borderRadius: 20, background: color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 800, marginBottom: 26 }}>{mark}</div>
      <div style={{ fontSize: 56, fontWeight: 800, color: C.ink, lineHeight: 1.1, marginBottom: 16 }}>{head}</div>
      <div style={{ fontSize: 34, fontWeight: 500, color: C.muted, lineHeight: 1.4 }}>{text}</div>
    </div>
  );
};
export const S15Honest: React.FC<SceneProps> = ({ lead }) => {
  const never = at("s15_honest", lead, "never");
  const p = useSpringIn(never);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 56 }}>
      <div style={{ display: "flex", gap: 44 }}>
        <Col delay={at("s15_honest", lead, "proven")} mark="✓" color={C.green} head="Proven: the logic" text="7 of 7 LEAF scenarios and 37 unit tests, including closed-form shadow checks." />
        <Col delay={at("s15_honest", lead, "isn")} mark="?" color={C.amber} head="Not yet: the feel" text="How it works on real glasses, around a real machine." />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT, fontSize: 46, fontWeight: 700, color: C.ink, ...rise(p, 24, 6) }}>
        <span style={{ width: 22, height: 22, borderRadius: 6, background: C.red }} />
        It never says a spot is safe.
      </div>
      <Sub delay={never + 12} size={34} color={C.muted} align="center">Meant for training around a parked forklift.</Sub>
    </AbsoluteFill>
  );
};

// ---------- 16. Close + end card ----------
export const S16Close: React.FC<SceneProps> = ({ duration, lead }) => {
  const f = useCurrentFrame();
  const end = voEnd("s16_close", lead) + 14;
  const card = lerp(f, [end, end + 22], [0, 1]);
  const pName = lerp(f, [lead - 14, lead + 34], [0, 1], (t) => t);
  const pLine = useSpringIn(at("s16_close", lead, "see"));
  const pCard = lerp(f, [end + 2, end + 50], [0, 1], (t) => t);
  const pMeta = useSpringIn(end + 30);
  return (
    <AbsoluteFill>
      <Broll src="close" dur={duration} push={[1.14, 1.03]} dim={0.25} />
      <Scrim strength={0.6} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 55% 40% at 50% 50%, rgba(12,12,11,0.62), transparent 75%)", opacity: 1 - card }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 34, opacity: 1 - card }}>
        <Lockup size={130} p={pName} color="#fff" />
        <div style={{ fontFamily: FONT, fontSize: 52, fontWeight: 600, color: "rgba(255,255,255,0.92)", textShadow: "0 4px 30px rgba(0,0,0,0.5)", ...rise(pLine, 24, 8) }}>See where the driver can't, before you're standing in it.</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: C.canvas, opacity: card, alignItems: "center", justifyContent: "center", gap: 30 }}>
        <Lockup size={130} p={pCard} />
        <div style={{ fontFamily: FONT, fontSize: 46, fontWeight: 600, color: C.muted, opacity: pMeta }}>See where the driver can't, before you're standing in it.</div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, marginTop: 30, fontFamily: FONT, ...rise(pMeta, 16, 4) }}>
          <div style={{ fontSize: 32, fontWeight: 700, color: C.ink }}>Built for Learn AR with SPECS · Devpost × Snap</div>
          <div style={{ fontFamily: MONO, fontSize: 30, color: C.brand }}>github.com/mridulbansal4/Blindzone</div>
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 44, textAlign: "center", fontFamily: FONT, fontSize: 22, color: C.muted, opacity: card * pMeta }}>
        Warehouse shots are AI-generated stills (Gemini). Lens and web footage are real captures. Voice: Gemini TTS.
      </div>
    </AbsoluteFill>
  );
};
