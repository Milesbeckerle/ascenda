"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { useFlameIndex } from "../flame/FlameIndexProvider";

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}
function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
function hexToRgb(hex: string) {
  const h = hex.replace("#", "").trim();
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function mixHex(a: string, b: string, t: number) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  const r = Math.round(lerp(A.r, B.r, t));
  const g = Math.round(lerp(A.g, B.g, t));
  const b2 = Math.round(lerp(A.b, B.b, t));
  return `rgb(${r},${g},${b2})`;
}
function flameColorFromIndex(x: number) {
  const t = clamp01(x);
  const stops = [
    { p: 0.0, c: "#FFFFFF" },
    { p: 0.2, c: "#FFEF6B" },
    { p: 0.4, c: "#FFC247" },
    { p: 0.6, c: "#FF7A00" },
    { p: 0.8, c: "#FF3D2E" },
    { p: 1.0, c: "#D90B1C" },
  ];
  for (let i = 1; i < stops.length; i++) {
    const prev = stops[i - 1];
    const next = stops[i];
    if (t <= next.p) {
      const local = (t - prev.p) / (next.p - prev.p);
      return mixHex(prev.c, next.c, clamp01(local));
    }
  }
  return stops[stops.length - 1].c;
}

export default function FlameCursor() {
  const { flameIndex } = useFlameIndex();
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const idSeed = useId().replace(/:/g, "");
  const initialX = typeof window === "undefined" ? 0 : window.innerWidth / 2;
  const initialY = typeof window === "undefined" ? 0 : window.innerHeight / 2;

  const target = useRef({ x: initialX, y: initialY });
  const pos = useRef({ x: initialX, y: initialY });

  const [isHot, setIsHot] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const ids = { turb: `turb-${idSeed}`, glow: `glow-${idSeed}` };

  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (e.pointerType === "touch") setIsVisible(false);
    }
    function onMouseEnter() {
      setIsVisible(true);
    }
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("mouseenter", onMouseEnter);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("mouseenter", onMouseEnter);
    };
  }, []);

  useEffect(() => {
    const HOT_SELECTOR = 'a, button, [data-cursor="hot"], .a-card, .a-card-strong, input, textarea, select';

    function onMove(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      target.current.x = e.clientX;
      target.current.y = e.clientY;

      const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      const hot = !!(el && el.closest && el.closest(HOT_SELECTOR));
      setIsHot(hot);
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useEffect(() => {
    const el = cursorRef.current;
    if (!el) return;
    const cursorEl = el;

    const SMOOTH_BASE = 0.28;
    const SMOOTH_FAST = 0.42;
    const SPEED_TRIGGER = 18;

    let lastX = pos.current.x;
    let lastY = pos.current.y;

    function loop() {
      const dx = target.current.x - pos.current.x;
      const dy = target.current.y - pos.current.y;

      const vx = pos.current.x - lastX;
      const vy = pos.current.y - lastY;
      const speed = Math.sqrt(vx * vx + vy * vy);

      const s = speed > SPEED_TRIGGER ? SMOOTH_FAST : SMOOTH_BASE;

      pos.current.x += dx * s;
      pos.current.y += dy * s;

      lastX = pos.current.x;
      lastY = pos.current.y;

      cursorEl.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0) translate3d(-50%, -50%, 0)`;

      rafRef.current = requestAnimationFrame(loop);
    }

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const flameColor = flameColorFromIndex(flameIndex);
  const size = isHot ? 44 : 34;
  const cursorStyle = {
    width: size,
    height: size,
    "--flameColor": flameColor,
  } as React.CSSProperties;

  if (!isVisible) return null;

  return (
    <div
      ref={cursorRef}
      className={`a-flame-cursor ${isHot ? "a-flame-cursor--hot" : ""}`}
      style={cursorStyle}
      aria-hidden="true"
    >
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <filter id={ids.turb} x="-40%" y="-40%" width="180%" height="180%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="2" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="18" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id={ids.glow} x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="4.6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      <div className="a-flame-core" />
    </div>
  );
}
