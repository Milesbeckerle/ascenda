"use client";

import React, { useEffect, useRef } from "react";

type TrailPoint = {
  x: number;
  y: number;
  t: number;
  v: number;
};

export default function CursorTrailCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointsRef = useRef<TrailPoint[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const canvasEl = canvas;
    const context = ctx;

    const DPR = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvasEl.style.width = `${w}px`;
      canvasEl.style.height = `${h}px`;
      canvasEl.width = Math.floor(w * DPR);
      canvasEl.height = Math.floor(h * DPR);
      context.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    let lastX = window.innerWidth / 2;
    let lastY = window.innerHeight / 2;
    let lastTime = performance.now();

    function onMove(e: PointerEvent) {
      if (e.pointerType === "touch") return;

      const now = performance.now();
      const dt = Math.max(1, now - lastTime);
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const speed = dist / dt;
      const v = Math.max(0, Math.min(1, speed / 2));

      pointsRef.current.push({ x: e.clientX, y: e.clientY, t: now, v });
      if (pointsRef.current.length > 120) pointsRef.current.splice(0, pointsRef.current.length - 120);

      lastX = e.clientX;
      lastY = e.clientY;
      lastTime = now;
    }

    window.addEventListener("pointermove", onMove, { passive: true });

    const LIFETIME = 950;
    const MAX_WIDTH = 22;
    const MIN_WIDTH = 6;
    const BLUR = 10;

    function draw() {
      const now = performance.now();
      context.clearRect(0, 0, canvasEl.width, canvasEl.height);

      const pts = pointsRef.current;
      while (pts.length && now - pts[0].t > LIFETIME) pts.shift();

      if (pts.length >= 2) {
        context.save();
        context.globalCompositeOperation = "source-over";
        context.lineCap = "round";
        context.lineJoin = "round";
        context.filter = `blur(${BLUR}px)`;

        for (let i = 1; i < pts.length; i++) {
          const p0 = pts[i - 1];
          const p1 = pts[i];

          const age = now - p1.t;
          const life = 1 - Math.max(0, Math.min(1, age / LIFETIME));
          const w = (MIN_WIDTH + (MAX_WIDTH - MIN_WIDTH) * p1.v) * life;

          context.strokeStyle = `rgba(0,0,0,${0.22 * life})`;
          context.lineWidth = w;

          context.beginPath();
          context.moveTo(p0.x, p0.y);
          context.lineTo(p1.x, p1.y);
          context.stroke();
        }

        context.restore();
      }

      rafRef.current = requestAnimationFrame(draw);
    }

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return <canvas ref={canvasRef} className="a-trail-canvas" aria-hidden="true" />;
}
