"use client";

import { useEffect, useRef } from "react";

const FLAME_OFFSET_X = 9;
const FLAME_OFFSET_Y = 24;

export function FlameCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const flameRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const flame = flameRef.current;

    if (!cursor || !flame) {
      return;
    }

    const hasFinePointer =
      window.matchMedia("(pointer: fine)").matches && window.matchMedia("(hover: hover)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!hasFinePointer || prefersReducedMotion) {
      cursor.style.display = "none";
      return;
    }

    let frameId = 0;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let targetScale = 1;
    let currentScale = 1;
    let isVisible = false;
    let isHoverTarget = false;

    const applyHoverStyle = (active: boolean) => {
      flame.style.filter = active
        ? "blur(1px) drop-shadow(0 0 12px rgba(255,120,0,0.4))"
        : "blur(1px)";
      cursor.style.opacity = active ? "1" : isVisible ? "0.92" : "0";
    };

    const animate = () => {
      currentX += (targetX - currentX) * 0.24;
      currentY += (targetY - currentY) * 0.24;
      currentScale += (targetScale - currentScale) * 0.2;

      cursor.style.transform = `translate3d(${currentX - FLAME_OFFSET_X}px, ${currentY - FLAME_OFFSET_Y}px, 0) scale(${currentScale})`;
      frameId = window.requestAnimationFrame(animate);
    };

    const handleMouseMove = (event: MouseEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;

      if (!isVisible) {
        isVisible = true;
        cursor.style.opacity = isHoverTarget ? "1" : "0.92";
      }

      const targetElement = event.target instanceof Element ? event.target : null;
      const shouldHover = Boolean(targetElement?.closest("a, button, .a-card"));

      if (shouldHover !== isHoverTarget) {
        isHoverTarget = shouldHover;
        targetScale = isHoverTarget ? 1.4 : 1;
        applyHoverStyle(isHoverTarget);
      }
    };

    const handleMouseEnter = () => {
      isVisible = true;
      cursor.style.opacity = isHoverTarget ? "1" : "0.92";
    };

    const handleMouseLeave = () => {
      isVisible = false;
      targetScale = 0.92;
      cursor.style.opacity = "0";
    };

    applyHoverStyle(false);
    frameId = window.requestAnimationFrame(animate);

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseenter", handleMouseEnter, { passive: true });
    window.addEventListener("mouseleave", handleMouseLeave, { passive: true });

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseenter", handleMouseEnter);
      window.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[80] w-[18px] opacity-0 will-change-transform"
      style={{ transition: "opacity 180ms ease-out" }}
    >
      <svg
        ref={flameRef}
        width="18"
        height="auto"
        viewBox="0 0 32 48"
        aria-hidden="true"
        style={{
          display: "block",
          mixBlendMode: "screen",
          filter: "blur(1px)",
        }}
      >
        <defs>
          <radialGradient id="flameGrad" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFD166" />
            <stop offset="40%" stopColor="#FF7A00" />
            <stop offset="70%" stopColor="#FF006E" stopOpacity="0.6" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>
        <path
          d="M16 46C10.5 42 7 36.2 7 29.8C7 24.4 9.5 20.2 13.1 16.1C14.5 14.5 15.4 12.9 15.9 11.1C16.1 14.3 17.5 16.6 19.6 19.2C22.3 22.6 25 26.3 25 31.2C25 37.7 21.3 42.8 16 46Z"
          fill="url(#flameGrad)"
        />
      </svg>
    </div>
  );
}
