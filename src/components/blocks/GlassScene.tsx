import type { CSSProperties, ReactNode } from "react";
import type { ImageRef } from "@/lib/types";
import { coverSizes, getImage, ratio } from "@/lib/media";
import { Picture, type PictureAspect } from "@/components/ui/Picture";
import styles from "./GlassScene.module.css";

/** A still brought in on its subject: `position` picks the part (as object-position does) and `zoom` how close,
 *  with their own values for the tall frame. `lift` brightens a still that would read as a hole on a light band. */
export type SceneImage = ImageRef & { zoom?: number; zoomSm?: number; lift?: number };

export type GlassSceneProps = {
  image?: SceneImage;
  /** In place of the still: a scene drawn in code, which fills the frame and brings its own alt text. */
  drawn?: ReactNode;
  /** The coded screen that stands on the glass. It brings its own Demo data tag (RowPanel). */
  card: ReactNode;
  /** The side the glass stands on: the one away from the drone or the trailer. */
  side?: "start" | "end";
  /** A smoked plate, for a dark still. */
  smoke?: boolean;
  /** The frame where the scene is at least 40rem wide. */
  aspect?: PictureAspect;
  /** The frame where it is narrower: taller, with the glass over its foot. */
  aspectSm?: PictureAspect;
  /** The scene's width, as `sizes`; the cover factor and the zoom are worked in here. */
  sizes: string;
  className?: string;
};

/**
 * A still with a sheet of glass laid over one side and a white coded card standing on the glass: the picture and
 * the software at once. The scene follows its own width, not the screen's. From 40rem the glass stands on the side
 * away from the subject, centred, and runs 28px past the picture's edge, so the edge is seen through it. Below
 * that it lies over the picture's foot and hangs under it, and the frame grows taller so the subject stays clear
 * above. The glass is a decorative layer with no text in it; the card keeps its own white ground (check 13).
 */
export function GlassScene({ image, drawn, card, side = "end", smoke = false, aspect = "7/5", aspectSm = "7/8", sizes, className = "" }: GlassSceneProps) {
  const { zoom = 1, zoomSm = zoom, lift = 1 } = image ?? {};
  const still = image ? getImage(image.id) : undefined;
  const own = still?.width && still?.height ? still.width / still.height : 1;
  // The width asked for: the frame's own, times how far the still overruns it (the cover factor and the zoom).
  const over = (frame: PictureAspect, z: number) => 1 / (Math.max(1, own / (ratio(frame) ?? own)) * z);
  const vars = {
    "--scene-aspect": aspect,
    "--scene-aspect-tall": aspectSm,
    "--scene-at": image?.position ?? "50% 50%",
    "--scene-at-tall": image?.positionSm ?? image?.position ?? "50% 50%",
    "--scene-zoom": zoom,
    "--scene-zoom-tall": zoomSm,
    "--scene-lift": lift,
  } as CSSProperties;
  return (
    <div className={`${styles.scene} ${className}`} style={vars}>
      <div className={styles.stage} data-side={side}>
        <div className={styles.frame}>
          {image ? <Picture id={image.id} alt={image.alt} fit="fill" rounded="none" sizes={coverSizes(sizes, { sm: over(aspectSm, zoomSm), md: over(aspect, zoom), lg: over(aspect, zoom) }, 1)} className="absolute inset-0" imgClassName={styles.still} /> : drawn}
        </div>
        <div className={styles.hold}>
          <span aria-hidden="true" data-glass-plate={smoke ? "smoke" : "clear"} className={styles.glass} />
          {card}
        </div>
      </div>
    </div>
  );
}
