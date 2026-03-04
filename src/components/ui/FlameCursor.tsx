"use client";

import { useEffect, useRef, useState } from "react";

const FPS_DEFAULT = 30;
const SPEED_MULT = 1.0;
const FRAME_COUNT = 222;
const SMOOTHING_CURSOR = 0.4;
const SIZE = 88;
const SIZE_HOT = 110;
const HOT_SELECTOR = 'a, button, [data-cursor="hot"], .a-card, .a-card-strong, [role="button"]';

function isCursorEnabled() {
  return (
    window.matchMedia("(pointer: fine)").matches &&
    window.matchMedia("(hover: hover)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function toFrameSrc(index: number) {
  return `/cursor/flame_${String(index).padStart(3, "0")}.png`;
}

export default function FlameCursor() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const rafRef = useRef<number | null>(null);
  const preloadedRef = useRef<HTMLImageElement[]>([]);
  const targetRef = useRef({ x: 0, y: 0 });
  const positionRef = useRef({ x: 0, y: 0 });
  const sizeRef = useRef(SIZE);
  const hotRef = useRef(false);
  const visibleRef = useRef(false);
  const frameIndexRef = useRef(0);
  const frameAccumulatorRef = useRef(0);
  const lastTimeRef = useRef(0);

  const [isVisible, setIsVisible] = useState(false);
  const [isHot, setIsHot] = useState(false);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const image = imageRef.current;
    if (!wrapper || !image) {
      return;
    }

    if (!isCursorEnabled()) {
      wrapper.style.display = "none";
      return;
    }

    const centerX = window.innerWidth * 0.5;
    const centerY = window.innerHeight * 0.5;
    targetRef.current.x = centerX;
    targetRef.current.y = centerY;
    positionRef.current.x = centerX;
    positionRef.current.y = centerY;
    sizeRef.current = SIZE;
    wrapper.style.width = `${SIZE}px`;
    wrapper.style.height = `${SIZE}px`;
    wrapper.style.transform = `translate3d(${centerX - SIZE * 0.5}px, ${centerY - SIZE * 0.5}px, 0)`;

    preloadedRef.current = Array.from({ length: FRAME_COUNT }, (_, index) => {
      const frame = new Image();
      frame.decoding = "async";
      frame.src = toFrameSrc(index + 1);
      return frame;
    });

    const initialFrame = preloadedRef.current[0];
    if (initialFrame) {
      image.src = initialFrame.currentSrc || initialFrame.src;
    }

    const setVisible = (next: boolean) => {
      if (visibleRef.current === next) {
        return;
      }
      visibleRef.current = next;
      setIsVisible(next);
    };

    const setHot = (next: boolean) => {
      if (hotRef.current === next) {
        return;
      }
      hotRef.current = next;
      setIsHot(next);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        return;
      }

      targetRef.current.x = event.clientX;
      targetRef.current.y = event.clientY;
      setVisible(true);
    };

    const onPointerLeave = () => {
      setVisible(false);
      setHot(false);
    };

    const onPointerOver = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      if (target.closest(HOT_SELECTOR)) {
        setHot(true);
      }
    };

    const onPointerOut = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element) || !target.closest(HOT_SELECTOR)) {
        return;
      }

      const related = event.relatedTarget;
      if (related instanceof Element && related.closest(HOT_SELECTOR)) {
        return;
      }

      setHot(false);
    };

    const frameDuration = 1000 / (FPS_DEFAULT * SPEED_MULT);
    lastTimeRef.current = performance.now();
    frameAccumulatorRef.current = 0;
    frameIndexRef.current = 0;

    let previousX = Number.NaN;
    let previousY = Number.NaN;
    let previousSize = Number.NaN;
    let previousSrc = "";

    const render = (time: number) => {
      const dt = Math.max(1, Math.min(32, time - lastTimeRef.current));
      lastTimeRef.current = time;
      frameAccumulatorRef.current += dt;

      const smoothing = 1 - Math.pow(1 - SMOOTHING_CURSOR, dt / 16.67);
      positionRef.current.x += (targetRef.current.x - positionRef.current.x) * smoothing;
      positionRef.current.y += (targetRef.current.y - positionRef.current.y) * smoothing;

      const nextSize = hotRef.current ? SIZE_HOT : SIZE;
      sizeRef.current += (nextSize - sizeRef.current) * 0.28;

      const drawX = positionRef.current.x - sizeRef.current * 0.5;
      const drawY = positionRef.current.y - sizeRef.current * 0.5;

      if (Math.abs(drawX - previousX) > 0.02 || Math.abs(drawY - previousY) > 0.02) {
        wrapper.style.transform = `translate3d(${drawX}px, ${drawY}px, 0)`;
        previousX = drawX;
        previousY = drawY;
      }

      if (Math.abs(sizeRef.current - previousSize) > 0.08) {
        const px = `${sizeRef.current}px`;
        wrapper.style.width = px;
        wrapper.style.height = px;
        previousSize = sizeRef.current;
      }

      let advanced = false;
      while (frameAccumulatorRef.current >= frameDuration) {
        frameAccumulatorRef.current -= frameDuration;
        frameIndexRef.current = (frameIndexRef.current + 1) % preloadedRef.current.length;
        advanced = true;
      }

      if (advanced) {
        const frame = preloadedRef.current[frameIndexRef.current];
        if (frame) {
          const src = frame.currentSrc || frame.src;
          if (src && src !== previousSrc) {
            image.src = src;
            previousSrc = src;
          }
        }
      }

      rafRef.current = requestAnimationFrame(render);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    document.addEventListener("pointerover", onPointerOver, { passive: true });
    document.addEventListener("pointerout", onPointerOut, { passive: true });
    rafRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerout", onPointerOut);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      className={`flame-cursor ${isVisible ? "flame-cursor--visible" : ""} ${isHot ? "flame-cursor--hot" : ""}`}
      aria-hidden="true"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={imageRef} alt="" draggable={false} decoding="async" />
    </div>
  );
}
