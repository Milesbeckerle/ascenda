"use client";

import { useEffect, useRef } from "react";

const TRAIL_SMOOTHING = 0.42;
const TRAIL_STEP = 5;
const TRAIL_FADE_ALPHA = 0.06;
const TRAIL_POINT_ALPHA = 0.28;
const TRAIL_BASE_RADIUS = 4;
const TRAIL_MAX_RADIUS = 10;
const TRAIL_SHADOW_BLUR = 12;
const TRAIL_SHADOW_ALPHA = 0.18;

export function CursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const hasFinePointer = window.matchMedia("(pointer: fine)").matches;
    const hasHover = window.matchMedia("(hover: hover)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!hasFinePointer || !hasHover || prefersReducedMotion) {
      canvas.style.display = "none";
      return;
    }

    const context = canvas.getContext("2d");

    if (!context) {
      return;
    }

    let width = 0;
    let height = 0;
    let rafId = 0;
    let lastTime = performance.now();

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.5;
    let smoothX = targetX;
    let smoothY = targetY;
    let previousX = smoothX;
    let previousY = smoothY;
    let hasPointer = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.globalCompositeOperation = "source-over";
      context.clearRect(0, 0, width, height);
    };

    const drawPoint = (x: number, y: number, radius: number, alpha: number) => {
      context.shadowBlur = TRAIL_SHADOW_BLUR;
      context.shadowColor = `rgba(0, 0, 0, ${TRAIL_SHADOW_ALPHA})`;
      context.fillStyle = `rgba(0, 0, 0, ${alpha})`;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    };

    const onMouseMove = (event: MouseEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;

      if (!hasPointer) {
        hasPointer = true;
        smoothX = targetX;
        smoothY = targetY;
        previousX = targetX;
        previousY = targetY;
      }
    };

    const onMouseEnter = () => {
      hasPointer = true;
    };

    const onMouseLeave = () => {
      hasPointer = false;
    };

    const tick = (time: number) => {
      const delta = Math.max(1, Math.min(time - lastTime, 32));
      lastTime = time;

      context.shadowBlur = 0;
      context.shadowColor = "transparent";
      context.fillStyle = `rgba(0, 0, 0, ${TRAIL_FADE_ALPHA})`;
      context.fillRect(0, 0, width, height);

      if (hasPointer) {
        smoothX += (targetX - smoothX) * TRAIL_SMOOTHING;
        smoothY += (targetY - smoothY) * TRAIL_SMOOTHING;

        const dx = smoothX - previousX;
        const dy = smoothY - previousY;
        const distance = Math.hypot(dx, dy);

        if (distance > 0.01) {
          const steps = Math.max(1, Math.ceil(distance / TRAIL_STEP));
          const speed = distance / delta;
          const dynamicRadius = Math.min(TRAIL_MAX_RADIUS, TRAIL_BASE_RADIUS + speed * 10);

          for (let index = 1; index <= steps; index += 1) {
            const t = index / steps;
            const pointX = previousX + dx * t;
            const pointY = previousY + dy * t;
            const radius = Math.max(2.5, dynamicRadius * (1 - t * 0.16));
            const alpha = Math.max(0.1, TRAIL_POINT_ALPHA * (1 - t * 0.28));
            drawPoint(pointX, pointY, radius, alpha);
          }

          previousX = smoothX;
          previousY = smoothY;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    resize();
    rafId = window.requestAnimationFrame(tick);

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseenter", onMouseEnter, { passive: true });
    window.addEventListener("mouseleave", onMouseLeave, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseenter", onMouseEnter);
      window.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="cursor-trail" aria-hidden="true" />;
}
