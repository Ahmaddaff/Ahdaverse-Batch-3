"use client";

import { Certificates } from "./certificates";
import { useUnlock } from "@/components/providers/unlock-provider";
import { ErrorBoundary } from "@/components/error-boundary";

/**
 * The profile (About / Skills / Experience) and Projects are always open.
 * Only the Certificates & SK carousel is sealed behind the minigame: finishing
 * Ahdaverse Runner opens stage 1 and reveals it. While sealed, it is not
 * rendered at all so there are no dead links or blank gaps on the page.
 */
export function GatedCertificates() {
  const { isStageOpen } = useUnlock();

  return isStageOpen(1) ? (
    <ErrorBoundary label="certificates">
      <Certificates />
    </ErrorBoundary>
  ) : null;
}
