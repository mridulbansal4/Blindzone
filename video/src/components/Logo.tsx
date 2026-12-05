import { interpolate } from "remotion";
import { EASE } from "../anim";
import { C, FONT } from "../theme";

// The BlindZone mark (docs/brand/blindzone-mark.svg), drawn live so it can assemble itself:
// tile → driver's eye → sight fan sweeps open → two posts → red blind strips extend behind them.
const CX = 256, CY = 414, R = 300, RP = 118, PR = 19;
const HW = (Math.asin(PR / RP) * 180) / Math.PI + 1.5;
const pol = (r: number, a: number) => [CX + r * Math.cos((a * Math.PI) / 180), CY + r * Math.sin((a * Math.PI) / 180)];
const sector = (r0: number, r1: number, a0: number, a1: number) => {
  const [x0, y0] = pol(r0, a0), [x1, y1] = pol(r1, a0), [x2, y2] = pol(r1, a1), [x3, y3] = pol(r0, a1);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M${x0},${y0} L${x1},${y1} A${r1},${r1} 0 ${large} 1 ${x2},${y2} L${x3},${y3} A${r0},${r0} 0 ${large} 0 ${x0},${y0} Z`;
};
const seg = (p: number, a: number, b: number) => interpolate(p, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });

export const Mark: React.FC<{ size: number; p?: number; strips?: string }> = ({ size, p = 1, strips = C.red }) => {
  const tile = seg(p, 0, 0.25), eye = seg(p, 0.12, 0.3), fan = seg(p, 0.2, 0.55), post = seg(p, 0.45, 0.62), strip = seg(p, 0.58, 0.95);
  const a0 = -90 - 60 * fan, a1 = -90 + 60 * fan;
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" style={{ display: "block", overflow: "visible" }}>
      <clipPath id="bzk"><rect width={512} height={512} rx={116} /></clipPath>
      <g style={{ transformOrigin: "256px 256px", transform: `scale(${0.6 + 0.4 * tile})`, opacity: tile }}>
        <g clipPath="url(#bzk)">
          <rect width={512} height={512} rx={116} fill={C.ink} />
          {fan > 0.001 && <path d={sector(0.01, R, a0, a1)} fill="#45443f" />}
          {[-110, -70].map((m) => {
            const [px, py] = pol(RP, m);
            return (
              <g key={m}>
                {strip > 0.001 && <path d={sector(RP, RP + (R - RP) * strip, m - HW, m + HW)} fill={strips} />}
                <circle cx={px} cy={py} r={PR * post} fill={C.canvas} />
              </g>
            );
          })}
          <circle cx={CX} cy={CY} r={27 * eye} fill={C.canvas} />
        </g>
      </g>
    </svg>
  );
};

/** Mark + wordmark. `p` (0→1) assembles the mark; the word follows. */
export const Lockup: React.FC<{ size?: number; p?: number; color?: string }> = ({ size = 150, p = 1, color = C.ink }) => {
  const w = seg(p, 0.55, 1);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.26 }}>
      <Mark size={size * 1.25} p={p} />
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: size, color, letterSpacing: -size * 0.02, lineHeight: 1, opacity: w, transform: `translateX(${(1 - w) * -24}px)`, filter: `blur(${(1 - w) * 8}px)` }}>BlindZone</div>
    </div>
  );
};
