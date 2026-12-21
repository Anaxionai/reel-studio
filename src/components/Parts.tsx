import React from "react";
import { Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT, KEYWORD_FONT, LOOKS, MONO, TONE, toneColour } from "../looks";
import { ENTER, EXIT, easeIn, easeInOut, progress } from "../motion";
import type { Look, Part, Word } from "../types";
import { Cursor } from "./Cursor";
import { toFrame } from "./Keyword";
import { Mascot } from "./Mascot";

// The building blocks of an insert. To add one: add its shape to `Part` in src/types.ts,
// write a small component here, and add a case to <PartView>.

type Ctx = { look: Look; words: Word[] };
const PART_STAGGER = 0.2; // seconds between parts that give no `at`

const Pill: React.FC<{ text: string; colour: string; small?: boolean }> = ({ text, colour, small }) => (
  <div style={{ display: "inline-block", padding: small ? "10px 26px" : "16px 40px", borderRadius: 60, background: colour, color: "#fff", fontSize: small ? 30 : 52, fontWeight: 800, letterSpacing: -1, boxShadow: `0 14px 34px ${colour}55` }}>{text}</div>
);

const SQL = /\b(SELECT|FROM|LEFT|RIGHT|INNER|OUTER|JOIN|ON|WHERE|AND|OR|GROUP|ORDER|BY|HAVING|AS|NULL|IS|NOT|LIMIT|INSERT|UPDATE|DELETE|const|let|function|return|if|else|import|export|def|class|for|while)\b|('[^']*'|"[^"]*")/g;
const CodeLine: React.FC<{ text: string }> = ({ text }) => {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(SQL)) {
    out.push(text.slice(last, m.index));
    out.push(<span key={m.index} style={{ color: m[2] ? "#9BE28A" : "#C4A5FF" }}>{m[0]}</span>);
    last = m.index! + m[0].length;
  }
  out.push(text.slice(last));
  return <>{out}</>;
};

const Code: React.FC<{ part: Extract<Part, { part: "code" }>; ctx: Ctx }> = ({ part, ctx }) => {
  const frame = useCurrentFrame();
  const pal = LOOKS[ctx.look];
  let line = -1;
  if (typeof part.highlight === "number") line = part.highlight;
  else for (const h of part.highlight ?? []) if (frame >= toFrame(h.at)) line = h.line;
  return (
    <div style={{ background: pal.codeBg, borderRadius: 22, padding: "22px 0", fontFamily: MONO, fontSize: 32, color: pal.codeInk, width: "100%", border: `2px solid ${pal.cardBorder}` }}>
      {part.lines.map((l, i) => (
        <div key={i} style={{ display: "flex", gap: 22, padding: "7px 26px", background: i + 1 === line ? pal.codeHighlight : "transparent", borderLeft: `6px solid ${i + 1 === line ? "#1EB9FE" : "transparent"}`, opacity: line === -1 || i + 1 === line ? 1 : 0.62 }}>
          <span style={{ opacity: 0.4, width: 22 }}>{i + 1}</span>
          <span style={{ whiteSpace: "pre" }}><CodeLine text={l} /></span>
        </div>
      ))}
    </div>
  );
};

const Table: React.FC<{ part: Extract<Part, { part: "table" }>; ctx: Ctx }> = ({ part, ctx }) => {
  const pal = LOOKS[ctx.look];
  const colour = part.tone === "red" ? TONE.red : TONE.blue;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, flex: 1, minWidth: 0 }}>
      <div style={{ width: "100%", background: pal.card, borderRadius: 26, padding: 24, boxShadow: pal.cardShadow, border: part.tone === "red" ? `5px solid ${TONE.red}` : `2px solid ${pal.cardBorder}` }}>
        <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: -1, color: pal.ink, marginBottom: 12 }}>{part.title}</div>
        {part.columns ? (
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 22, color: pal.muted, padding: "0 16px 8px" }}>
            {part.columns.map((c) => <span key={c}>{c}</span>)}
          </div>
        ) : null}
        {part.rows.map((r, i) => {
          const flagged = part.flagRow === i + 1;
          return (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 32, color: flagged ? TONE.red : pal.ink, background: flagged ? "#FFE4E1" : pal.rowTints[i % pal.rowTints.length], border: flagged ? `3px dashed ${TONE.red}` : "3px solid transparent", borderRadius: 12, padding: "12px 16px", marginTop: 10 }}>
              {r.map((cell, j) => <span key={j}>{cell}</span>)}
            </div>
          );
        })}
      </div>
      {part.label ? <Pill text={part.label} colour={colour} small /> : null}
    </div>
  );
};

const List: React.FC<{ part: Extract<Part, { part: "list" }>; ctx: Ctx }> = ({ part, ctx }) => {
  const frame = useCurrentFrame();
  const pal = LOOKS[ctx.look];
  let rows = part.rows;
  for (const s of part.states ?? []) if (frame >= toFrame(s.at)) rows = s.rows;
  return (
    <div style={{ width: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
        <span style={{ fontSize: 36, fontWeight: 800, color: pal.ink }}>{part.title ?? "Result"}</span>
        <span style={{ fontSize: 28, fontWeight: 700, color: rows.length < part.rows.length ? TONE.red : pal.muted }}>{rows.length} rows</span>
      </div>
      {rows.map((r, i) => (
        <div key={r.join("|")} style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 32, color: pal.ink, background: pal.rowTints[i % pal.rowTints.length], borderRadius: 12, padding: "13px 18px", marginTop: 10 }}>
          {r.map((cell, j) => <span key={j} style={{ color: j > 0 ? "#1EB9FE" : undefined }}>{cell}</span>)}
        </div>
      ))}
    </div>
  );
};

const Slider: React.FC<{ part: Extract<Part, { part: "slider" }>; ctx: Ctx }> = ({ part, ctx }) => {
  const frame = useCurrentFrame();
  const pal = LOOKS[ctx.look];
  const last = part.labels.length - 1;
  // The knob eases from stop to stop: 14 frames per move, like a hand dragging it.
  let value = 0;
  for (const s of part.steps) {
    const at = toFrame(s.at);
    value = interpolate(frame, [at, at + 14], [value, s.to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeInOut });
  }
  const pct = (value / last) * 100;
  const active = Math.round(value);
  return (
    <div style={{ width: "100%", padding: "20px 22px 0" }}>
      <div style={{ position: "relative", height: 10, borderRadius: 5, background: ctx.look === "dark" ? "rgba(255,255,255,0.14)" : "rgba(20,22,27,0.12)" }}>
        <div style={{ position: "absolute", left: 0, top: 0, height: 10, borderRadius: 5, width: `${pct}%`, background: "#1EB9FE" }} />
        <div style={{ position: "absolute", left: `${pct}%`, top: -19, width: 48, height: 48, marginLeft: -24, borderRadius: 24, background: "#fff", border: "6px solid #1EB9FE", boxShadow: "0 8px 22px rgba(0,0,0,0.35)" }} />
        {part.cursor ? <div style={{ position: "absolute", left: `${pct}%`, top: 6 }}><Cursor /></div> : null}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 34, fontSize: 28, fontWeight: 800, letterSpacing: 1 }}>
        {part.labels.map((l, i) => <span key={l} style={{ color: i === active ? "#1EB9FE" : pal.muted }}>{l}</span>)}
      </div>
    </div>
  );
};

const Window: React.FC<{ part: Extract<Part, { part: "window" }>; ctx: Ctx }> = ({ part, ctx }) => {
  const pal = LOOKS[ctx.look];
  return (
    <div style={{ width: "100%", background: pal.card, borderRadius: 30, border: `2px solid ${pal.cardBorder}`, boxShadow: pal.cardShadow, overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "22px 28px", borderBottom: `2px solid ${pal.cardBorder}` }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}
        <span style={{ marginLeft: 14, fontSize: 32, fontWeight: 700, color: pal.ink }}>{part.title}</span>
        {part.tag ? <span style={{ marginLeft: "auto", fontSize: 24, fontWeight: 800, color: "#1EB9FE", letterSpacing: 1 }}>● {part.tag}</span> : null}
      </div>
      <div style={{ padding: 28, display: "flex", flexDirection: "column", gap: 30 }}>
        <PartList parts={part.parts} ctx={ctx} />
      </div>
    </div>
  );
};

// Overshoot for things that drop or pop into place (exaggeration is fine in a promo, not in product UI).
const back = Easing.out(Easing.back(1.7));

/** A single-colour company mark from public/logos. The files are white; on the light look they are inverted. */
const Logo: React.FC<{ name: string; size: number; look: Look }> = ({ name, size, look }) => (
  <Img src={staticFile(`logos/${name}.svg`)} style={{ width: size, height: size, objectFit: "contain", flexShrink: 0, filter: look === "light" ? "invert(1)" : undefined }} />
);

const LogoPart: React.FC<{ part: Extract<Part, { part: "logo" }>; ctx: Ctx }> = ({ part, ctx }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
    <Logo name={part.name} size={part.size ?? 260} look={ctx.look} />
    {part.label ? <div style={{ fontSize: 54, fontWeight: 800, letterSpacing: -1.5, color: LOOKS[ctx.look].ink }}>{part.label}</div> : null}
  </div>
);

/** An attributed news note, set in the house style. It names the source; it does not imitate the source's page. */
const News: React.FC<{ part: Extract<Part, { part: "news" }>; ctx: Ctx }> = ({ part, ctx }) => {
  const pal = LOOKS[ctx.look];
  const accent = toneColour("lime", ctx.look);
  return (
    <div style={{ width: "100%", display: "flex", background: pal.card, border: `2px solid ${pal.cardBorder}`, borderRadius: 26, boxShadow: pal.cardShadow, overflow: "hidden" }}>
      <div style={{ width: 14, background: accent }} />
      <div style={{ padding: "28px 32px", flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 26, color: pal.muted }}>
          <span>REPORTED BY {part.source.toUpperCase()}</span>
          {part.date ? <span>{part.date}</span> : null}
        </div>
        <div style={{ marginTop: 14, fontSize: 52, fontWeight: 800, lineHeight: 1.18, letterSpacing: -1.5, color: pal.ink }}>{part.text}</div>
      </div>
    </div>
  );
};

const Picture: React.FC<{ part: Extract<Part, { part: "image" }>; ctx: Ctx }> = ({ part, ctx }) => {
  const frame = useCurrentFrame();
  const pal = LOOKS[ctx.look];
  return (
    <div style={{ width: "100%" }}>
      <div style={{ height: part.height ?? 520, borderRadius: 28, overflow: "hidden", border: `2px solid ${pal.cardBorder}`, boxShadow: pal.cardShadow }}>
        <Img src={staticFile(part.src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1 + Math.min(frame / 900, 0.1)})` }} />
      </div>
      {part.caption ? <div style={{ marginTop: 12, fontFamily: MONO, fontSize: 26, color: pal.muted, textAlign: "center" }}>{part.caption}</div> : null}
    </div>
  );
};

/** A big number that counts up fast, eases to its value, then settles with one small pulse. */
const Count: React.FC<{ part: Extract<Part, { part: "count" }>; ctx: Ctx }> = ({ part, ctx }) => {
  const frame = useCurrentFrame();
  const pal = LOOKS[ctx.look];
  const start = toFrame(part.at ?? 0);
  const RUN = 22;
  const p = progress(frame, start, RUN);
  const value = (part.from ?? 0) + (part.to - (part.from ?? 0)) * p;
  const settle = Math.sin(progress(frame, start + RUN - 2, 10, easeInOut) * Math.PI) * 0.08;
  const text = `${part.prefix ?? ""}${value.toFixed(part.decimals ?? 0)}${part.suffix ?? ""}`;
  const size = part.size ?? (text.length <= 4 ? 300 : text.length <= 8 ? 190 : 140);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ fontFamily: KEYWORD_FONT, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: -size * 0.05, color: toneColour(part.tone ?? "lime", ctx.look), transform: `scale(${1 + settle})`, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{text}</div>
      {part.label ? <div style={{ fontSize: 44, fontWeight: 700, color: pal.muted }}>{part.label}</div> : null}
    </div>
  );
};

/** Name chips that drop in one by one. A struck name gets a red line drawn through it and dims. */
const Names: React.FC<{ part: Extract<Part, { part: "names" }>; ctx: Ctx }> = ({ part, ctx }) => {
  const frame = useCurrentFrame();
  const pal = LOOKS[ctx.look];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22, width: "100%" }}>
      {part.items.map((it, i) => {
        const at = toFrame(it.at ?? (part.at ?? 0) + i * 0.5);
        const drop = progress(frame, at, 12, back);
        const struck = it.strike ? progress(frame, at + 12, 8, easeInOut) : 0;
        return (
          <div key={i} style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "26px 36px", borderRadius: 26, background: pal.card, border: `2px solid ${pal.cardBorder}`, boxShadow: pal.cardShadow, opacity: Math.min(1, progress(frame, at, 5) * (1 - struck * 0.5)), transform: `translateY(${(1 - drop) * -60}px) scale(${0.92 + drop * 0.08})` }}>
            <span style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 58, fontWeight: 800, letterSpacing: -1.5, color: pal.ink }}>{it.logo ? <Logo name={it.logo} size={64} look={ctx.look} /> : null}{it.text}</span>
            {it.tag ? <span style={{ fontFamily: KEYWORD_FONT, fontSize: 56, fontWeight: 800, color: "#1EB9FE" }}>{it.tag}</span> : null}
            {it.strike ? <div style={{ position: "absolute", left: 28, top: "50%", height: 8, marginTop: -4, borderRadius: 4, background: TONE.red, width: `calc(${struck * 100}% - ${struck * 56}px)` }} /> : null}
          </div>
        );
      })}
    </div>
  );
};

/** A shareholder list: rows arrive one by one with an unknown holder, then every cell cuts to the same name. */
const Ledger: React.FC<{ part: Extract<Part, { part: "ledger" }>; ctx: Ctx }> = ({ part, ctx }) => {
  const frame = useCurrentFrame();
  const pal = LOOKS[ctx.look];
  const start = toFrame(part.at ?? 0);
  const revealAt = toFrame(part.reveal.at);
  const shown = frame >= revealAt;
  const flash = shown ? 1 - progress(frame, revealAt, 12, easeIn) : 0;
  const accent = toneColour("lime", ctx.look);
  return (
    <div style={{ position: "relative", width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
      <div style={{ width: "100%", background: pal.card, borderRadius: 30, padding: 30, border: `2px solid ${pal.cardBorder}`, boxShadow: pal.cardShadow }}>
        <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: -1, color: pal.ink }}>{part.title}</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 24, color: pal.muted, padding: "14px 18px 4px" }}>
          <span>{part.columns?.[0] ?? "company"}</span><span>{part.columns?.[1] ?? "shareholder"}</span>
        </div>
        {part.rows.map((r, i) => {
          const p = progress(frame, start + 6 + i * 7, 10);
          return (
            <div key={r} style={{ position: "relative", overflow: "hidden", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 44, fontWeight: 800, color: pal.ink, background: pal.rowTints[i % pal.rowTints.length], borderRadius: 14, padding: "18px 20px", marginTop: 12, opacity: p, transform: `translateX(${(1 - p) * -40}px)` }}>
              <span style={{ display: "flex", alignItems: "center", gap: 18 }}>{part.logos?.[i] ? <Logo name={part.logos[i]} size={48} look={ctx.look} /> : null}{r}</span>
              <span style={{ fontFamily: MONO, fontSize: 38, color: shown ? accent : pal.muted, opacity: shown ? 1 : 0.5 + 0.5 * Math.sin(frame / 5 + i) ** 2 }}>{shown ? part.reveal.cell : "? ? ?"}</span>
              <div style={{ position: "absolute", inset: 0, background: accent, opacity: flash * 0.55 }} />
            </div>
          );
        })}
      </div>
      {part.reveal.stamp && shown ? (
        <div style={{ position: "absolute", right: 40, top: -26, padding: "8px 26px", border: `9px solid ${TONE.red}`, borderRadius: 16, color: TONE.red, fontFamily: KEYWORD_FONT, fontSize: 72, fontWeight: 800, letterSpacing: 2, background: ctx.look === "dark" ? "rgba(10,10,10,0.85)" : "rgba(255,255,255,0.9)", transform: `rotate(-11deg) scale(${2.4 - 1.4 * progress(frame, revealAt, 6)})`, opacity: progress(frame, revealAt, 3) }}>{part.reveal.stamp}</div>
      ) : null}
      {/* House rule: the payoff word cuts on in one frame. */}
      <div style={{ fontFamily: KEYWORD_FONT, fontSize: 84, fontWeight: 800, letterSpacing: -4, lineHeight: 1, textAlign: "center", color: accent, visibility: shown ? "visible" : "hidden", transform: `scale(${1 + flash * 0.06})` }}>{part.reveal.text}</div>
    </div>
  );
};

/** A pie chart: the ring draws on, then the slice lights up and pulls out along its own direction. */
const Pie: React.FC<{ part: Extract<Part, { part: "pie" }>; ctx: Ctx }> = ({ part, ctx }) => {
  const frame = useCurrentFrame();
  const pal = LOOKS[ctx.look];
  const start = toFrame(part.at ?? 0);
  const R = 190;
  const draw = progress(frame, start, 16);
  const sliceStart = part.sliceAt === undefined ? start + 10 : toFrame(part.sliceAt);
  const pull = progress(frame, sliceStart + 4, 12, back);
  const angle = (Math.max(1, part.percent) / 100) * Math.PI * 2;
  const mid = -Math.PI / 2 + angle / 2;
  const pt = (a: number) => `${Math.cos(a) * R},${Math.sin(a) * R}`;
  const a0 = -Math.PI / 2;
  const slice = `M0,0 L${pt(a0)} A${R},${R} 0 ${angle > Math.PI ? 1 : 0} 1 ${pt(a0 + angle)} Z`;
  const accent = toneColour("lime", ctx.look);
  const circ = 2 * Math.PI * R;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
      <svg width={460} height={460} viewBox="-230 -230 460 460" style={{ overflow: "visible" }}>
        <circle r={R} fill={ctx.look === "dark" ? "rgba(255,255,255,0.07)" : "rgba(17,18,20,0.06)"} />
        <circle r={R} fill="none" stroke={pal.muted} strokeWidth={5} strokeDasharray={circ} strokeDashoffset={circ * (1 - draw)} transform="rotate(-90)" opacity={0.7} />
        {part.logo ? <image href={staticFile(`logos/${part.logo}.svg`)} x={-105} y={-105} width={210} height={210} style={{ filter: ctx.look === "light" ? "invert(1)" : undefined }} /> : null}
        <g transform={`translate(${Math.cos(mid) * 46 * pull} ${Math.sin(mid) * 46 * pull})`} opacity={progress(frame, sliceStart, 6)}>
          <path d={slice} fill={accent} style={{ filter: `drop-shadow(0 0 ${22 * pull}px ${accent})` }} />
        </g>
      </svg>
      {part.label ? <div style={{ fontFamily: KEYWORD_FONT, fontWeight: 800, fontSize: 150, letterSpacing: -7, color: accent, opacity: pull, transform: `scale(${0.8 + 0.2 * pull})` }}>{part.label}</div> : null}
    </div>
  );
};

/** Coins that fall into one box, then change course and travel in an arc to the other. */
const Flow: React.FC<{ part: Extract<Part, { part: "flow" }>; ctx: Ctx }> = ({ part, ctx }) => {
  const frame = useCurrentFrame();
  const pal = LOOKS[ctx.look];
  const turn = toFrame(part.turn.at);
  const turned = progress(frame, turn, 10, easeInOut);
  const accent = toneColour("lime", ctx.look);
  const W = 952, H = 520, BOX = 410, BOXH = 150;
  const leftX = BOX / 2, rightX = W - BOX / 2, topY = H - BOXH;
  const box = (label: string, x: number, on: number, dimmed: number) => (
    <div style={{ position: "absolute", left: x - BOX / 2, top: topY, width: BOX, height: BOXH, borderRadius: 26, background: pal.card, border: `4px solid ${on > 0.5 ? accent : pal.cardBorder}`, boxShadow: on > 0.5 ? `0 0 ${50 * on}px ${accent}55` : pal.cardShadow, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 40, fontWeight: 800, lineHeight: 1.1, color: pal.ink, opacity: 1 - dimmed * 0.55, padding: 16 }}>{label}</div>
  );
  return (
    <div style={{ position: "relative", width: W, height: H }}>
      {Array.from({ length: 9 }, (_, i) => {
        const LOOP = 36;
        const local = (frame + i * 4) % LOOP;
        const born = frame - local; // the frame this coin started its trip
        const t = local / LOOP;
        const across = born >= turn;
        const spread = ((i * 53) % 120) - 60;
        // Falling coins speed up (ease in); crossing coins follow an arc, never a straight line.
        const x = across ? leftX + (rightX - leftX) * (t * t * (3 - 2 * t)) : leftX + spread;
        const y = across ? topY - 30 - Math.sin(t * Math.PI) * 250 : -60 + (topY - 10) * t * t;
        return (
          <div key={i} style={{ position: "absolute", left: x - 30, top: y, width: 60, height: 60, borderRadius: 30, background: "#FCCC6C", border: "4px solid #C98F1D", color: "#7A5200", fontWeight: 800, fontSize: 34, display: "flex", alignItems: "center", justifyContent: "center", opacity: Math.min(1, t * 8) * Math.min(1, (1 - t) * 8), transform: `rotate(${frame * 6 + i * 40}deg)` }}>$</div>
        );
      })}
      {box(part.from, leftX, 0, turned)}
      {box(part.to, rightX, turned, 0)}
    </div>
  );
};

/** A lab-style image panel: lanes of dark bands, drawn from a fixed pattern (our own drawing, not any paper's figure). */
const BandPanel: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <svg width={w} height={h} viewBox="0 0 400 300">
    <rect width="400" height="300" fill="#D9DEE5" />
    {Array.from({ length: 6 }, (_, lane) => [0, 1, 2].map((row) => {
      const k = Math.abs(Math.sin(lane * 12.9898 + row * 78.233) * 43758.5453) % 1;
      return <rect key={`${lane}-${row}`} x={30 + lane * 60 + (1 - k) * 6} y={48 + row * 84 + k * 14} width={34 + k * 14} height={12 + k * 16} rx="7" fill="#1B2230" opacity={0.25 + k * 0.75} />;
    }))}
  </svg>
);

/**
 * Two "different" image panels. The second is the first turned upside down; at `match.at` it turns back
 * and both light up red. `scan` sweeps a line over them first; `stamp` slams a label across.
 */
const Dupe: React.FC<{ part: Extract<Part, { part: "dupe" }>; ctx: Ctx }> = ({ part, ctx }) => {
  const frame = useCurrentFrame();
  const pal = LOOKS[ctx.look];
  const W = 440, H = 330;
  const turn = part.match ? progress(frame, toFrame(part.match.at), ENTER, easeInOut) : 0;
  const lit = part.match ? progress(frame, toFrame(part.match.at) + ENTER - 2, 6) : 0;
  const scan = part.scan ? progress(frame, toFrame(part.scan.at), 22, easeInOut) : 0;
  const scanning = part.scan && scan > 0 && scan < 1;
  const stamp = part.stamp ? progress(frame, toFrame(part.stamp.at), 6) : 0;
  const panel = (label: string, rotate: number) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div style={{ position: "relative", width: W, height: H, borderRadius: 22, overflow: "hidden", border: `6px solid ${lit > 0.5 ? TONE.red : pal.cardBorder}`, boxShadow: lit > 0.5 ? `0 0 ${46 * lit}px ${TONE.red}88` : pal.cardShadow, transform: `rotate(${rotate}deg) scale(${1 + 0.04 * Math.sin(lit * Math.PI)})` }}>
        <BandPanel w={W} h={H} />
        {scanning ? <div style={{ position: "absolute", left: 0, right: 0, top: scan * H - 8, height: 16, background: TONE.lime, boxShadow: `0 0 40px 12px ${TONE.lime}` }} /> : null}
      </div>
      <div style={{ fontFamily: MONO, fontSize: 28, color: pal.muted }}>{label}</div>
    </div>
  );
  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 18, width: "100%" }}>
      <div style={{ display: "flex", gap: 28, justifyContent: "center" }}>
        {panel(part.labels?.[0] ?? "Figure 2A", 0)}
        {panel(part.labels?.[1] ?? "Figure 5C", 180 * (1 - turn))}
      </div>
      {part.match ? <div style={{ fontFamily: KEYWORD_FONT, fontWeight: 800, fontSize: 64, letterSpacing: "-0.04em", color: TONE.red, opacity: lit, transform: `scale(${1.3 - 0.3 * lit})` }}>{part.match.text ?? "SAME IMAGE"}</div> : null}
      {part.stamp && stamp > 0 ? (
        <div style={{ position: "absolute", top: H * 0.28, left: "50%", transform: `translateX(-50%) rotate(-9deg) scale(${1.7 - 0.7 * stamp})`, opacity: stamp, border: `10px solid ${TONE.red}`, color: TONE.red, background: ctx.look === "dark" ? "rgba(10,10,14,0.88)" : "rgba(255,255,255,0.92)", borderRadius: 18, padding: "10px 34px", fontFamily: KEYWORD_FONT, fontWeight: 800, fontSize: 92, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>{part.stamp.text}</div>
      ) : null}
    </div>
  );
};

const MascotPart: React.FC<{ part: Extract<Part, { part: "mascot" }>; ctx: Ctx }> = ({ part, ctx }) => {
  const frame = useCurrentFrame();
  // Peek: slides in from the right edge with a small overshoot and a lean that settles.
  const p = part.enter === "peek" ? progress(frame, toFrame(part.at ?? 0), 14, back) : 1;
  const size = part.size ?? 340;
  return (
    <div style={{ position: "relative", marginBottom: part.pose ? size * 0.14 : 0, transform: `translateX(${(1 - p) * 520}px) rotate(${(1 - p) * 14}deg)` }}>
      <Mascot size={size} words={ctx.words} dark={ctx.look === "dark"} mood={part.mood} pose={part.pose} sign={part.sign} holds={part.holds} />
      {(part.reacts ?? []).map((r, i) => {
        // Each bubble pops with a small overshoot, rocks a little, and shrinks away before the next one.
        const from = toFrame(r.at);
        const until = Math.min(from + toFrame(r.for ?? 1.6), part.reacts![i + 1] ? toFrame(part.reacts![i + 1].at) : Infinity);
        if (frame < from || frame >= until) return null;
        const pop = progress(frame, from, 10, back) * (1 - progress(frame, until - EXIT, EXIT, easeIn));
        const emoji = [...r.text].length <= 2;
        return (
          <div key={i} style={{ position: "absolute", left: size * 0.86, top: -size * 0.3, transformOrigin: "0% 100%", transform: `scale(${pop}) rotate(${Math.sin((frame - from) / 7) * 3}deg)`, background: "#FFFFFF", color: "#14161B", borderRadius: size * 0.16, borderBottomLeftRadius: size * 0.03, padding: emoji ? `${size * 0.05}px ${size * 0.09}px` : `${size * 0.07}px ${size * 0.1}px`, fontFamily: FONT, fontWeight: 800, fontSize: emoji ? size * 0.3 : size * 0.15, lineHeight: 1.1, whiteSpace: "nowrap", boxShadow: "0 14px 40px rgba(0,0,0,0.35)" }}>{r.text}</div>
        );
      })}
    </div>
  );
};

const PartView: React.FC<{ part: Part; ctx: Ctx }> = ({ part, ctx }) => {
  const pal = LOOKS[ctx.look];
  switch (part.part) {
    case "pill": return <Pill text={part.text} colour={toneColour(part.tone ?? "blue", ctx.look)} />;
    case "text": return <div style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.3, color: pal.ink, textAlign: "center" }}>{part.text}</div>;
    case "table": return <Table part={part} ctx={ctx} />;
    case "code": return <Code part={part} ctx={ctx} />;
    case "list": return <List part={part} ctx={ctx} />;
    case "slider": return <Slider part={part} ctx={ctx} />;
    case "window": return <Window part={part} ctx={ctx} />;
    case "row": return <div style={{ display: "flex", gap: 28, width: "100%", alignItems: "flex-start", justifyContent: "center" }}><PartList parts={part.parts} ctx={ctx} /></div>;
    case "mascot": return <MascotPart part={part} ctx={ctx} />;
    case "tag": return null; // drawn by the scene, pinned to the frame
    case "logo": return <LogoPart part={part} ctx={ctx} />;
    case "news": return <News part={part} ctx={ctx} />;
    case "dupe": return <Dupe part={part} ctx={ctx} />;
    case "image": return <Picture part={part} ctx={ctx} />;
    case "count": return <Count part={part} ctx={ctx} />;
    case "names": return <Names part={part} ctx={ctx} />;
    case "ledger": return <Ledger part={part} ctx={ctx} />;
    case "pie": return <Pie part={part} ctx={ctx} />;
    case "flow": return <Flow part={part} ctx={ctx} />;
  }
};

/** Parts in order, each rising in when its time comes. */
export const PartList: React.FC<{ parts: Part[]; ctx: Ctx }> = ({ parts, ctx }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {parts.map((part, i) => {
        const p = progress(frame, toFrame(part.at ?? i * PART_STAGGER), ENTER);
        const grow = part.part === "table" ? { flex: 1, minWidth: 0 } : {};
        return (
          <div key={i} style={{ display: "flex", justifyContent: "center", width: part.part === "table" || part.part === "pill" || part.part === "mascot" || part.part === "logo" || part.part === "count" || part.part === "pie" || part.part === "flow" ? undefined : "100%", opacity: p, transform: `translateY(${(1 - p) * 34}px) scale(${0.97 + p * 0.03})`, fontFamily: FONT, ...grow }}>
            <PartView part={part} ctx={ctx} />
          </div>
        );
      })}
    </>
  );
};
