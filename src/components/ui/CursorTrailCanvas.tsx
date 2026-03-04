"use client";

import { useEffect, useRef } from "react";

const FADE = 0.12;
const STRENGTH = 0.9;
const SIZE_MIN = 22;
const SIZE_MAX = 54;
const STAMPS_MAX = 3;
const BLUR = 10;
const STAMP_SPACING = 6;
const STILL_THRESHOLD = 0.2;
const FPS_CAP = 60;
const NOISE_SIZE = 128;

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function isTrailEnabled() {
  return (
    window.matchMedia("(pointer: fine)").matches &&
    window.matchMedia("(hover: hover)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function createNoiseTexture(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const context = canvas.getContext("2d");
  if (!context) {
    return canvas;
  }

  const imageData = context.createImageData(size, size);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const value = 210 + Math.floor(Math.random() * 45);
    data[i] = value;
    data[i + 1] = value;
    data[i + 2] = value;
    data[i + 3] = 30 + Math.floor(Math.random() * 120);
  }

  context.putImageData(imageData, 0, 0);
  return canvas;
}

export default function CursorTrailCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    if (!isTrailEnabled()) {
      canvas.style.display = "none";
      return;
    }

    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }

    const noiseTexture = createNoiseTexture(NOISE_SIZE);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let width = 0;
    let height = 0;
    let pointerX = window.innerWidth * 0.5;
    let pointerY = window.innerHeight * 0.5;
    let lastDrawX = pointerX;
    let lastDrawY = pointerY;
    let lastMoveX = pointerX;
    let lastMoveY = pointerY;
    let speed = 0;
    let lastMoveTime = performance.now();
    let lastFrameTime = lastMoveTime;
    let hasPointer = false;
    const minFrameDuration = 1000 / FPS_CAP;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);
    };

    const drawStamp = (x: number, y: number, speedNorm: number) => {
      const jitterX = (Math.random() - 0.5) * 4;
      const jitterY = (Math.random() - 0.5) * 4;
      const radiusBase = SIZE_MIN + (SIZE_MAX - SIZE_MIN) * speedNorm;
      const radius = radiusBase * (0.9 + Math.random() * 0.2);
      const centerX = x + jitterX;
      const centerY = y + jitterY;
      const alpha = STRENGTH * (0.58 + speedNorm * 0.35);

      context.globalCompositeOperation = "lighter";
      context.filter = `blur(${BLUR}px)`;

      const core = context.createRadialGradient(centerX, centerY, radius * 0.08, centerX, centerY, radius);
      core.addColorStop(0, `rgba(255,255,255,${alpha})`);
      core.addColorStop(0.55, `rgba(246,249,255,${alpha * 0.42})`);
      core.addColorStop(1, "rgba(255,255,255,0)");

      context.fillStyle = core;
      context.beginPath();
      context.arc(centerX, centerY, radius, 0, Math.PI * 2);
      context.fill();

      const halo = context.createRadialGradient(centerX, centerY, radius * 0.3, centerX, centerY, radius * 1.55);
      halo.addColorStop(0, `rgba(255,255,255,${alpha * 0.36})`);
      halo.addColorStop(1, "rgba(255,255,255,0)");
      context.fillStyle = halo;
      context.beginPath();
      context.arc(centerX, centerY, radius * 1.55, 0, Math.PI * 2);
      context.fill();

      context.filter = "none";
      context.save();
      context.globalCompositeOperation = "lighter";
      context.globalAlpha = 0.12 + speedNorm * 0.08;
      context.beginPath();
      context.arc(centerX, centerY, radius * 1.18, 0, Math.PI * 2);
      context.clip();
      context.drawImage(noiseTexture, centerX - radius, centerY - radius, radius * 2, radius * 2);
      context.restore();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        return;
      }

      const now = performance.now();
      const dt = Math.max(1, now - lastMoveTime);
      const dx = event.clientX - lastMoveX;
      const dy = event.clientY - lastMoveY;

      speed = Math.hypot(dx, dy) / dt;
      pointerX = event.clientX;
      pointerY = event.clientY;
      lastMoveX = pointerX;
      lastMoveY = pointerY;
      lastMoveTime = now;

      if (!hasPointer) {
        hasPointer = true;
        lastDrawX = pointerX;
        lastDrawY = pointerY;
      }
    };

    const onPointerLeave = () => {
      hasPointer = false;
      speed = 0;
    };

    const render = (time: number) => {
      if (time - lastFrameTime < minFrameDuration) {
        rafRef.current = requestAnimationFrame(render);
        return;
      }
      lastFrameTime = time;

      context.globalCompositeOperation = "destination-out";
      context.filter = "none";
      context.fillStyle = `rgba(0,0,0,${FADE})`;
      context.fillRect(0, 0, width, height);

      if (hasPointer && speed >= STILL_THRESHOLD) {
        const dx = pointerX - lastDrawX;
        const dy = pointerY - lastDrawY;
        const dist = Math.hypot(dx, dy);

        if (dist > 0) {
          const speedNorm = clamp(speed / 2.2, 0, 1);
          const stamps = clamp(Math.ceil(dist / STAMP_SPACING), 1, STAMPS_MAX);

          for (let i = 1; i <= stamps; i += 1) {
            const t = i / stamps;
            const x = lastDrawX + dx * t;
            const y = lastDrawY + dy * t;
            drawStamp(x, y, speedNorm);
          }
        }

        lastDrawX = pointerX;
        lastDrawY = pointerY;
      } else if (hasPointer) {
        lastDrawX = pointerX;
        lastDrawY = pointerY;
      }

      speed *= 0.88;
      rafRef.current = requestAnimationFrame(render);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    rafRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return <canvas ref={canvasRef} className="cursor-trail" aria-hidden="true" />;
}
