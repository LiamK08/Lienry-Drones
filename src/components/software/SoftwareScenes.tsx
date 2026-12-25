"use client";

import { useState, type KeyboardEvent } from "react";
import { BlockWindow } from "./BlockWindow";
import { HouseWindow } from "./HouseWindow";
import styles from "./SoftwareScenes.module.css";

const SCENES = [{ id: "house", name: "House" }, { id: "block", name: "Apartment block" }] as const;
type Scene = (typeof SCENES)[number]["id"];

/**
 * Our software over the example house or the example apartment block (/platform, /download): two tabs in a pill track, as on
 * /register-interest, over one window. Only the chosen scene is in the page: the other's 3D is let go before this one loads.
 * Both windows stand as tall at every width, so what follows them holds still.
 */
export function SoftwareScenes({ priority }: { priority?: boolean }) {
  const [scene, setScene] = useState<Scene>("house");
  const pick = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const to = e.key === "ArrowRight" || e.key === "ArrowLeft" ? 1 - i : e.key === "Home" ? 0 : e.key === "End" ? 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    setScene(SCENES[to].id);
    document.getElementById(`scene-tab-${SCENES[to].id}`)?.focus();
  };
  return (
    <>
      <div role="tablist" aria-label="Building in the demo" className={styles.switch} data-scene={scene}>
        <span aria-hidden="true" className={styles.pill} />
        {SCENES.map(({ id, name }, i) => (
          <button key={id} id={`scene-tab-${id}`} type="button" role="tab" aria-selected={id === scene} aria-controls="scene-panel" tabIndex={id === scene ? 0 : -1} onClick={() => setScene(id)} onKeyDown={(e) => pick(e, i)} className={styles.tab}>
            {name}
          </button>
        ))}
      </div>
      <div id="scene-panel" role="tabpanel" aria-labelledby={`scene-tab-${scene}`}>
        {scene === "house" ? <HouseWindow priority={priority} beside /> : <BlockWindow priority={priority} beside />}
      </div>
    </>
  );
}
