"use client";

import React, { createContext, useContext, useMemo, useState } from "react";

type FlameIndexContextValue = {
  flameIndex: number; // 0..1
  setFlameIndex: (v: number) => void;
};

const FlameIndexContext = createContext<FlameIndexContextValue | null>(null);

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}

export function FlameIndexProvider({ children }: { children: React.ReactNode }) {
  const [flameIndex, _setFlameIndex] = useState(0);

  const value = useMemo(
    () => ({
      flameIndex,
      setFlameIndex: (v: number) => _setFlameIndex(clamp01(v)),
    }),
    [flameIndex]
  );

  return <FlameIndexContext.Provider value={value}>{children}</FlameIndexContext.Provider>;
}

export function useFlameIndex() {
  const ctx = useContext(FlameIndexContext);
  if (!ctx) throw new Error("useFlameIndex must be used inside FlameIndexProvider");
  return ctx;
}
