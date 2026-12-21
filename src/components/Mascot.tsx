import React from "react";
import { useCurrentFrame } from "remotion";
import { BRAND_BLUE, GOLD, TONE } from "../looks";
import { FPS, type MascotMood, type MascotPose, type MascotProp, type Word } from "../types";

/**
 * The AX Tutor character: a rounded "code" face (< > eyes, a mouth). Chosen design, 14 Dec 2026.
 * It floats, blinks, and opens its mouth on each spoken word, so a faceless video has a speaker.
 *
 * With a `pose` it also gets arms and legs and acts: wave, explain, shrug, thumbsup, typing,
 * jetpack, parachute, sign, celebrate, cursor (or idle). `mood` sets the face. Without a pose it is
 * the plain floating face, as before.
 *
 * To add a pose: one case in `poseAt` (body and limb angles for a frame) and, if it carries
 * something, one block in the "props" section below. Limbs lag the body by a few frames
 * (overlapping action) and nothing moves linearly: every value comes from a sine or an eased phase.
 */
type Props = { size?: number; words?: Word[]; dark?: boolean; mood?: MascotMood; holds?: MascotProp; pose?: MascotPose; /** Text on the board in the `sign` pose. */ sign?: string };

const f16 = (frame: number) => frame / 16 - 1.1;
const rad = (deg: number) => (deg * Math.PI) / 180;
const SHOULDER_Y = 128;
const UPPER = 30;
const FORE = 28;

/** Arm angles in degrees from straight down; positive swings outward and up (180 = straight up). */
type Arm = [upper: number, fore: number];
type PoseState = {
  dy: number; rot: number; squash: number; bob: number;
  left: Arm; right: Arm; legL: number; legR: number;
  /** 0 on the ground, 1 high in the air: shrinks the ground shadow. */
  air: number; armsFront?: boolean;
};

const armPoints = (side: 1 | -1, [a1, a2]: Arm) => {
  const sx = side > 0 ? 182 : 18;
  const ex = sx + side * Math.sin(rad(a1)) * UPPER;
  const ey = SHOULDER_Y + Math.cos(rad(a1)) * UPPER;
  const hx = ex + side * Math.sin(rad(a2)) * FORE;
  const hy = ey + Math.cos(rad(a2)) * FORE;
  return { sx, ex, ey, hx, hy };
};

const poseAt = (pose: MascotPose, f: number, open: number): PoseState => {
  const sway = Math.sin(f / 14 - 0.7) * 4; // arms trail the head's bob
  const base: PoseState = { dy: 0, rot: 0, squash: 0, bob: 1, left: [18 + sway, 8 + sway], right: [18 - sway, 8 - sway], legL: 0, legR: 0, air: 0 };
  switch (pose) {
    case "inspect":
      // Leans in and sweeps a magnifying glass slowly from side to side.
      return { ...base, rot: 5, bob: 0.4, armsFront: true, right: [62 + Math.sin(f / 16) * 10, 148 + Math.sin(f / 16 - 0.5) * 12] };
    case "wave":
      return { ...base, rot: 3, right: [128, 168 + Math.sin(f / 3.2) * 30] };
    case "explain":
      // The pointing hand beats on each spoken word.
      return { ...base, rot: -2, left: [38, -30], right: [112 + open * 8, 176 + open * 4] };
    case "shrug": {
      const s = Math.max(0, Math.sin(f / 16)) ** 0.6; // lift, hold, drop
      return { ...base, dy: -8 * s, left: [58 + 22 * s, 96 + 30 * s], right: [58 + 22 * s, 96 + 30 * s] };
    }
    case "thumbsup": {
      const pop = Math.max(0, Math.sin(f / 10)) * 6;
      return { ...base, rot: 3, right: [84 + pop, 150 + pop] };
    }
    case "typing": {
      const tap = Math.sin(f / 1.4) * 7;
      return { ...base, bob: 0.3, armsFront: true, left: [42, -52 + tap], right: [42, -52 - tap] };
    }
    case "jetpack":
      return { ...base, dy: -26 + Math.sin(f / 5) * 5, bob: 0.4, rot: Math.sin(f / 17) * 3, left: [30, 12], right: [30, 12], legL: 10 + Math.sin(f / 6) * 7, legR: -10 + Math.sin(f / 6 + 1) * 7, air: 1 };
    case "parachute": {
      const swing = Math.sin(f / 18);
      return { ...base, dy: -18, bob: 0.5, rot: swing * 7, left: [150, 170], right: [150, 170], legL: -swing * 16 - 6, legR: -swing * 16 + 6, air: 1 };
    }
    case "sign":
      return { ...base, rot: -2, right: [96, 172 + Math.sin(f / 12) * 3] };
    case "cursor": {
      const step = Math.sin(f / 4);
      return { ...base, dy: -Math.abs(step) * 5, bob: 0, rot: -3, left: [150, 172], right: [150, 172], legL: step * 20, legR: -step * 20 };
    }
    case "celebrate": {
      // One jump every 40 frames: crouch, stretch up, hang, land and squash.
      const ph = (f % 40) / 40;
      const u = ph > 0.2 && ph < 0.78 ? (ph - 0.2) / 0.58 : 0;
      const up = Math.sin(Math.PI * u);
      const squash = ph <= 0.2 ? Math.sin((Math.PI * ph) / 0.2) * 0.1 : ph >= 0.78 ? Math.sin((Math.PI * (ph - 0.78)) / 0.22) * 0.08 : -0.05 * up;
      const lag = Math.sin(Math.PI * Math.max(0, Math.min(1, (ph - 0.26) / 0.58))); // arms arrive after the body
      return { ...base, bob: 0, dy: -64 * up, squash, left: [100 + 54 * lag, 130 + 44 * lag], right: [100 + 54 * lag, 130 + 44 * lag], legL: -10 * up, legR: 10 * up, air: up };
    }
    default:
      return base;
  }
};

const CONFETTI = [TONE.lime, GOLD, BRAND_BLUE, "#FFFFFF", "#FF7AB6"];

export const Mascot: React.FC<Props> = ({ size = 360, words = [], dark = true, mood, holds, pose, sign = "AI" }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const word = words.find((w) => t >= w.start && t < w.end);
  // Mouth opens at the start of a word and closes toward its end.
  const open = word ? Math.sin(Math.min(1, (t - word.start) / Math.max(0.12, word.end - word.start)) * Math.PI) : 0;
  const st = pose ? poseAt(pose, frame, open) : null;
  // A pose brings its own face unless the spec names one.
  const face = mood ?? (pose === "celebrate" || pose === "thumbsup" || pose === "wave" ? "happy" : pose === "shrug" ? "thinking" : pose === "parachute" ? "surprised" : "talk");
  const surprised = face === "surprised";
  const thinking = face === "thinking";
  const happy = face === "happy";
  const sad = face === "sad";
  const wink = face === "wink";

  const bob = Math.sin(frame / 14) * 10 * (st?.bob ?? 1);
  // Thinking leans the head; surprise is read from wide eyes and a round mouth.
  const tilt = Math.sin(frame / 23) * 2.5 + (thinking && !pose ? 9 : 0) + (st?.rot ?? 0) + (sad ? -4 : 0);
  const blink = frame % 96 < 5 ? 0.12 : 1; // quick blink about every 3 seconds
  const winkNow = wink && frame % 60 < 14;
  const sq = st?.squash ?? 0;
  const fill = dark ? "#0E1420" : "#FFFFFF";
  const ink = dark ? "#FFFFFF" : "#14161B";
  const L = st ? armPoints(-1, st.left) : null;
  const R = st ? armPoints(1, st.right) : null;

  const arm = (a: NonNullable<typeof L>, key: string) => (
    <g key={key}>
      <polyline points={`${a.sx},${SHOULDER_Y} ${a.ex},${a.ey} ${a.hx},${a.hy}`} fill="none" stroke={BRAND_BLUE} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={a.hx} cy={a.hy} r="13" fill={fill} stroke={BRAND_BLUE} strokeWidth="5" />
    </g>
  );
  const arms = L && R ? [arm(L, "l"), arm(R, "r")] : null;
  const eyeY = (surprised ? -22 : 0) + 100 - 100 * blink;

  return (
    <div style={{ width: size, height: size, position: "relative" }}>
      {st ? (
        // Ground shadow: stays put and shrinks while the body is in the air.
        <div style={{ position: "absolute", left: "50%", bottom: -size * 0.2, width: size * (0.62 - 0.26 * st.air), height: size * 0.07, marginLeft: -size * (0.31 - 0.13 * st.air), borderRadius: "50%", background: dark ? `rgba(30,185,254,${0.3 - 0.16 * st.air})` : `rgba(40,40,90,${0.2 - 0.1 * st.air})`, filter: "blur(6px)" }} />
      ) : null}
      <div style={{ width: size, height: size, transformOrigin: st ? "50% 110%" : "50% 50%", transform: `translateY(${bob + ((st?.dy ?? 0) * size) / 200}px) rotate(${tilt}deg) scale(${1 + sq}, ${1 - sq})`, filter: `drop-shadow(0 30px 60px ${dark ? "rgba(30,185,254,0.35)" : "rgba(60,50,120,0.25)"})` }}>
        <svg viewBox="0 0 200 200" width={size} height={size} style={{ overflow: "visible" }}>
          {/* ---- props behind the body ---- */}
          {pose === "parachute" && L && R ? (
            <g>
              <path d="M-20,-60 Q100,-190 220,-60 Q190,-78 160,-60 Q130,-78 100,-60 Q70,-78 40,-60 Q10,-78 -20,-60 Z" fill={dark ? "#FFFFFF" : "#EAF6FF"} stroke={BRAND_BLUE} strokeWidth="6" strokeLinejoin="round" />
              <path d="M40,-60 Q66,-130 100,-124 M160,-60 Q134,-130 100,-124" fill="none" stroke={BRAND_BLUE} strokeWidth="3" opacity="0.5" />
              {[[-20, L.hx, L.hy], [40, L.hx, L.hy], [160, R.hx, R.hy], [220, R.hx, R.hy]].map(([x, hx, hy], i) => (
                <line key={i} x1={x} y1={-60} x2={hx} y2={hy} stroke={dark ? "#9FB3C8" : "#5B6B7F"} strokeWidth="2.5" />
              ))}
            </g>
          ) : null}
          {pose === "jetpack" ? (
            <g>
              <rect x="-2" y="84" width="26" height="74" rx="10" fill="#5B6B7F" stroke={BRAND_BLUE} strokeWidth="4" />
              <rect x="176" y="84" width="26" height="74" rx="10" fill="#5B6B7F" stroke={BRAND_BLUE} strokeWidth="4" />
              {[11, 189].map((x, i) => {
                const len = 46 + Math.sin(frame * 1.7 + i * 2) * 9 + Math.sin(frame * 2.9 + i) * 6;
                return (
                  <g key={x}>
                    <path d={`M${x - 11},158 Q${x},${158 + len * 1.5} ${x + 11},158 Z`} fill={BRAND_BLUE} />
                    <path d={`M${x - 5},158 Q${x},${158 + len * 0.8} ${x + 5},158 Z`} fill="#FFFFFF" />
                  </g>
                );
              })}
              {Array.from({ length: 10 }, (_, i) => {
                const ph = ((frame * 3 + i * 23) % 60) / 60;
                return <circle key={i} cx={(i % 2 ? 189 : 11) + Math.sin(i * 7.3) * 16} cy={230 + ph * 90} r={4 - ph * 3} fill={BRAND_BLUE} opacity={1 - ph} />;
              })}
            </g>
          ) : null}
          {pose === "cursor" && L && R ? (
            // A giant pointer carried overhead; it rocks a beat behind the steps.
            <g transform={`translate(2 ${-46 + Math.sin(frame / 4 - 1) * 4}) rotate(${-40 + Math.sin(frame / 4 - 1) * 3}) scale(2.4)`}>
              <path d="M0,0 L0,62 L16,48 L27,74 L39,69 L28,44 L50,44 Z" fill="#FFFFFF" stroke="#14161B" strokeWidth="3.2" strokeLinejoin="round" />
            </g>
          ) : null}

          {/* ---- legs, then arms behind the body ---- */}
          {st ? [[70, st.legL], [130, st.legR]].map(([x, r]) => (
            <g key={x} transform={`rotate(${r} ${x} 170)`}>
              <rect x={x - 13} y="162" width="26" height="46" rx="12" fill={BRAND_BLUE} />
              <rect x={x - 17} y="198" width="34" height="16" rx="8" fill={BRAND_BLUE} />
            </g>
          )) : null}
          {st && !st.armsFront ? arms : null}

          {/* ---- head ---- */}
          <rect x="14" y="26" width="172" height="148" rx="44" fill={fill} stroke={BRAND_BLUE} strokeWidth="6" />
          <rect x="88" y="6" width="24" height="22" rx="8" fill={BRAND_BLUE} />
          <g stroke={ink} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none">
            {happy ? (
              // Happy eyes are two arches: ^ ^
              <>
                <polyline points="56,98 72,78 88,98" />
                <polyline points="112,98 128,78 144,98" />
              </>
            ) : (
              <g transform={`translate(${surprised ? -15 : 0} ${eyeY}) scale(${surprised ? 1.15 : 1} ${(surprised ? 1.15 : 1) * blink})`}>
                <polyline points="78,72 56,90 78,108" />
                {winkNow ? <line x1="120" y1="90" x2="146" y2="90" /> : <polyline points="122,72 144,90 122,108" />}
              </g>
            )}
          </g>
          {surprised ? (
            <ellipse cx="100" cy="140" rx={12 + open * 3} ry={15 + open * 4} fill={BRAND_BLUE} />
          ) : thinking ? (
            <rect x="108" y="134" width="26" height="8" rx="4" fill={BRAND_BLUE} />
          ) : happy || wink ? (
            <path d={`M78,128 Q100,${152 + open * 10} 122,128 Z`} fill={BRAND_BLUE} stroke={BRAND_BLUE} strokeWidth="6" strokeLinejoin="round" />
          ) : sad ? (
            <path d="M82,144 Q100,128 118,144" fill="none" stroke={BRAND_BLUE} strokeWidth="8" strokeLinecap="round" />
          ) : (
            <rect x={100 - 16 - open * 4} y={132 - open * 7} width={32 + open * 8} height={8 + open * 16} rx={4 + open * 6} fill={BRAND_BLUE} />
          )}
          {thinking ? [0, 1, 2].map((i) => (
            <circle key={i} cx={150 + i * 16} cy={14 - i * 4 + Math.sin(frame / 7 - i * 0.9) * 4} r={5 + i} fill={BRAND_BLUE} opacity={0.55 + 0.45 * Math.sin(frame / 7 - i * 0.9) ** 2} />
          )) : null}
          {sad ? <path d={`M150,${104 + ((frame % 50) / 50) * 30} q-7,12 0,16 q7,-4 0,-16 Z`} fill={BRAND_BLUE} opacity={1 - (frame % 50) / 50} /> : null}

          {/* ---- props in front of the body ---- */}
          {pose === "typing" ? (
            <g>
              <path d="M44,150 L156,150 L164,206 L36,206 Z" fill="#C9D3DE" stroke="#5B6B7F" strokeWidth="4" strokeLinejoin="round" />
              <circle cx="100" cy="178" r="9" fill={BRAND_BLUE} opacity={0.7 + 0.3 * Math.sin(frame / 6)} />
              <rect x="22" y="204" width="156" height="10" rx="5" fill="#5B6B7F" />
            </g>
          ) : null}
          {st?.armsFront ? arms : null}
          {pose === "inspect" && R ? (
            // The glass trails the hand a little and catches the light.
            <g transform={`translate(${R.hx} ${R.hy}) rotate(${28 + Math.sin(f16(frame)) * 5})`}>
              <rect x="-5" y="-34" width="10" height="38" rx="5" fill="#5B6B7F" />
              <circle cx="0" cy="-66" r="34" fill="rgba(190,235,255,0.28)" stroke="#C9D3DE" strokeWidth="8" />
              <path d="M-18,-78 A24,24 0 0 1 2,-90" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
            </g>
          ) : null}
          {pose === "explain" && R ? <line x1={R.hx} y1={R.hy - 10} x2={R.hx + 3} y2={R.hy - 34} stroke={BRAND_BLUE} strokeWidth="9" strokeLinecap="round" /> : null}
          {pose === "thumbsup" && R ? <line x1={R.hx - 2} y1={R.hy - 10} x2={R.hx - 6} y2={R.hy - 32} stroke={BRAND_BLUE} strokeWidth="11" strokeLinecap="round" /> : null}
          {pose === "sign" && R ? (
            // The board trails the hand a little.
            <g transform={`translate(${R.hx} ${R.hy}) rotate(${Math.sin(frame / 12 - 0.8) * 4})`}>
              <rect x="-4" y="-70" width="8" height="74" rx="4" fill="#C9D3DE" />
              <rect x="-52" y="-136" width="104" height="72" rx="12" fill="#FFFFFF" stroke="#14161B" strokeWidth="5" />
              <text x="0" y="-84" textAnchor="middle" fontSize={sign.length > 3 ? 30 : 44} fontWeight="800" fill="#14161B" fontFamily="Inter Tight, sans-serif">{sign}</text>
            </g>
          ) : null}
          {pose === "celebrate" ? Array.from({ length: 18 }, (_, i) => {
            // Confetti bursts from above the head once per jump, slows, then falls.
            const ph = ((frame + 28) % 40) / 40;
            const out = 1 - (1 - ph) ** 3;
            const ang = rad(-160 + (i * 140) / 17 + Math.sin(i * 12.9) * 8);
            const dist = (70 + (i % 5) * 22) * out;
            return (
              <rect key={i} x={100 + Math.cos(ang) * dist * 1.25 - 5} y={10 + Math.sin(ang) * dist + ph * ph * 60 - 5} width="10" height={i % 3 ? 10 : 16} rx={i % 2 ? 5 : 2}
                fill={CONFETTI[i % CONFETTI.length]} opacity={1 - ph ** 2} transform={`rotate(${frame * 9 + i * 40} ${100 + Math.cos(ang) * dist * 1.25} ${10 + Math.sin(ang) * dist + ph * ph * 60})`} />
            );
          }) : null}
          {holds ? (
            // The prop sits in a small hand at the lower right and lags the head's bob a little (overlapping action).
            <g transform={`translate(186 ${150 + Math.sin(frame / 14 - 0.9) * 5}) rotate(${Math.sin(frame / 19) * 6})`}>
              <circle cx="-14" cy="14" r="13" fill={fill} stroke={BRAND_BLUE} strokeWidth="5" />
              {holds === "coin" ? (
                <>
                  <circle cx="14" cy="-12" r="27" fill={GOLD} stroke="#B8862B" strokeWidth="4" />
                  <text x="14" y="-1" textAnchor="middle" fontSize="32" fontWeight="800" fill="#7A5310">$</text>
                </>
              ) : (
                <path d="M0,0 L44,-34 A56,56 0 0 1 56,0 Z" transform="translate(-6 -6)" fill={TONE.lime} stroke="#0A0A0A" strokeWidth="2" />
              )}
            </g>
          ) : null}
        </svg>
      </div>
    </div>
  );
};
