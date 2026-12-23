"use client";

import type { ReactNode } from "react";

export type HubPart = { id: string; tab: string; glyph: ReactNode; panel: ReactNode };

/** Stand-in: every part's panel in a list, until the ring of tiles is built. */
export function PartsHubStage({ parts }: { id: string; label: string; pause: string; play: string; hose: ReactNode; badge: ReactNode; parts: readonly HubPart[] }) {
  return (
    <div>
      {parts.map((p) => (
        <div key={p.id} id={p.id}>
          {p.panel}
        </div>
      ))}
    </div>
  );
}
