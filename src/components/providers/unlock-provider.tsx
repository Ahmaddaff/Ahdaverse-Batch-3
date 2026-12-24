"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

const UNLOCK_KEY = "ahdaverse-runner-stages";

/** Single gate: the minigame opens the Certificates & SK page. */
export const STAGE_BY_HREF: Record<string, number> = {
  "#certificates": 1,
};
export const TOTAL_STAGES = 1;

type UnlockContextValue = {
  /** true once the minigame opens the Certificates & SK page */
  unlocked: boolean;
  /** number of stages open so far: 0..1 */
  unlockedStages: number;
  /** open up to `stage` (cumulative) */
  unlock: (stage: number) => void;
  /** clear all stages (used on replay / reset) */
  reset: () => void;
  /** whether a 1-based stage is open */
  isStageOpen: (stage: number) => boolean;
};

const UnlockContext = createContext<UnlockContextValue>({
  unlocked: false,
  unlockedStages: 0,
  unlock: () => {},
  reset: () => {},
  isStageOpen: () => false,
});

/**
 * Gate provider: the whole profile (About / Skills / Experience / Projects) is
 * open to everyone. Only the Certificates & SK page is gated behind Ahdaverse
 * Runner — finishing the run unlocks it (stage 1).
 *
 * A refresh always starts from the dashboard with progress reset to zero —
 * no localStorage persistence, and scroll restoration is forced to the top.
 */
export function UnlockProvider({ children }: { children: React.ReactNode }) {
  const [unlockedStages, setUnlockedStages] = useState(0);

  useEffect(() => {
    try {
      localStorage.removeItem(UNLOCK_KEY);
    } catch {
      /* private mode */
    }
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
  }, []);

  const unlock = useCallback((stage: number) => {
    setUnlockedStages((prev) =>
      Math.max(prev, Math.min(TOTAL_STAGES, Math.max(0, stage)))
    );
  }, []);

  const reset = useCallback(() => setUnlockedStages(0), []);

  const isStageOpen = useCallback(
    (stage: number) => unlockedStages >= stage,
    [unlockedStages]
  );

  return (
    <UnlockContext.Provider
      value={{
        unlocked: unlockedStages >= TOTAL_STAGES,
        unlockedStages,
        unlock,
        reset,
        isStageOpen,
      }}
    >
      {children}
    </UnlockContext.Provider>
  );
}

export function useUnlock() {
  return useContext(UnlockContext);
}
