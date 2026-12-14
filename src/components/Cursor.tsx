import React from "react";
import { useCurrentFrame } from "remotion";
import { progress } from "../motion";

/** Pointer drawn at the top-left of its parent. `clickAt` (frame) presses it and sends out a ripple. */
export const Cursor: React.FC<{ clickAt?: number; size?: number; dark?: boolean }> = ({ clickAt, size = 54, dark }) => {
  const frame = useCurrentFrame();
  const press = clickAt === undefined ? 0 : progress(frame, clickAt, 4) - progress(frame, clickAt + 4, 6);
  const ripple = clickAt === undefined ? 0 : progress(frame, clickAt + 2, 14);
  return (
    <div style={{ position: "relative", width: 0, height: 0 }}>
      {clickAt !== undefined && frame >= clickAt + 2 && ripple < 1 ? (
        <div style={{ position: "absolute", left: -40, top: -40, width: 80, height: 80, borderRadius: 40, border: `4px solid ${dark ? "#fff" : "#1D4ED8"}`, opacity: 1 - ripple, transform: `scale(${0.4 + ripple * 1.1})` }} />
      ) : null}
      <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: -4, top: -2, transform: `scale(${1 - press * 0.14})`, transformOrigin: "top left", filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.35))" }}>
        <path d="M4 2.5 L4 19 L8.6 14.9 L11.6 21.5 L14.3 20.3 L11.3 13.8 L17.5 13.6 Z" fill="#111" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </div>
  );
};
