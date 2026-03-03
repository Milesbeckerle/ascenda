"use client";

import { useEffect, useMemo, useRef } from "react";

const FPS = 30;
const SMOOTHING = 0.45;
const SIZE = 96;
const SIZE_HOT = 124;
const OFFSET_X = 0;
const OFFSET_Y = 0;
const FRAME_COUNT = 210;

const HOT_SELECTOR = 'a, button, [data-cursor="hot"], .a-card, .a-card-strong';

const toFrameSrc = (index: number) => `/cursor/flame_${String(index).padStart(3, "0")}.png`;

export function FlameCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const frames = useMemo(
    () => Array.from({ length: FRAME_COUNT }, (_, index) => toFrameSrc(index + 1)),
    [],
  );

  useEffect(() => {
    const cursor = cursorRef.current;
    const image = imageRef.current;

    if (!cursor || !image) {
      return;
    }

    const hasFinePointer = window.matchMedia("(pointer: fine)").matches;
    const hasHover = window.matchMedia("(hover: hover)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!hasFinePointer || !hasHover || prefersReducedMotion) {
      cursor.style.display = "none";
      return;
    }

    for (const src of frames) {
      const preload = new Image();
      preload.src = src;
    }

    const frameDuration = 1000 / FPS;

    let rafId = 0;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.5;
    let smoothX = targetX;
    let smoothY = targetY;
    let smoothScale = 1;
    let currentFrame = 0;
    let lastTime = performance.now();
    let frameAccumulator = 0;
    let isVisible = false;
    let isHot = false;

    cursor.style.width = `${SIZE}px`;
    cursor.style.height = `${SIZE}px`;
    image.src = frames[currentFrame];

    const setHotState = (value: boolean) => {
      if (value === isHot) {
        return;
      }

      isHot = value;
      cursor.classList.toggle("flame-cursor--hot", value);
    };

    const updateHoverState = () => {
      const element = document.elementFromPoint(smoothX, smoothY);
      const nextIsHot = element instanceof Element && Boolean(element.closest(HOT_SELECTOR));
      setHotState(nextIsHot);
    };

    const onMouseMove = (event: MouseEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;

      if (!isVisible) {
        isVisible = true;
        smoothX = targetX;
        smoothY = targetY;
        cursor.style.opacity = "1";
      }
    };

    const onMouseEnter = () => {
      if (!isVisible) {
        isVisible = true;
        cursor.style.opacity = "1";
      }
    };

    const onMouseLeave = () => {
      isVisible = false;
      cursor.style.opacity = "0";
    };

    const tick = (time: number) => {
      const delta = time - lastTime;
      lastTime = time;
      frameAccumulator += delta;

      smoothX += (targetX - smoothX) * SMOOTHING;
      smoothY += (targetY - smoothY) * SMOOTHING;
      updateHoverState();
      const targetScale = isHot ? SIZE_HOT / SIZE : 1;
      smoothScale += (targetScale - smoothScale) * 0.36;

      const drawX = smoothX - SIZE * 0.5 + OFFSET_X;
      const drawY = smoothY - SIZE * 0.5 + OFFSET_Y;
      cursor.style.transform = `translate3d(${drawX}px, ${drawY}px, 0) scale(${smoothScale})`;

      while (frameAccumulator >= frameDuration) {
        frameAccumulator -= frameDuration;
        currentFrame = (currentFrame + 1) % frames.length;
        image.src = frames[currentFrame];
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseenter", onMouseEnter, { passive: true });
    window.addEventListener("mouseleave", onMouseLeave, { passive: true });

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseenter", onMouseEnter);
      window.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [frames]);

  return (
    <div ref={cursorRef} className="flame-cursor" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={imageRef} alt="" draggable={false} decoding="async" />
    </div>
  );
}
