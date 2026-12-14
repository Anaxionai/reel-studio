import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT, LOOKS, MONO, TONE, toneColour } from "../looks";
import { ENTER, easeInOut, progress } from "../motion";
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
    case "row": return <div style={{ display: "flex", gap: 28, width: "100%", alignItems: "flex-start" }}><PartList parts={part.parts} ctx={ctx} /></div>;
    case "mascot": return <Mascot size={part.size ?? 340} words={ctx.words} dark={ctx.look === "dark"} />;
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
          <div key={i} style={{ display: "flex", justifyContent: "center", width: part.part === "table" || part.part === "pill" || part.part === "mascot" ? undefined : "100%", opacity: p, transform: `translateY(${(1 - p) * 34}px) scale(${0.97 + p * 0.03})`, fontFamily: FONT, ...grow }}>
            <PartView part={part} ctx={ctx} />
          </div>
        );
      })}
    </>
  );
};
