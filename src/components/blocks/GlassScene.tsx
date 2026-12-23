import type { ReactNode } from "react";
import type { ImageRef } from "@/lib/types";
import { Picture, type PictureAspect } from "@/components/ui/Picture";

/**
 * A still with a plate of glass laid over one side and a white coded card on the plate: how a product row
 * shows the picture and the software at once. The plate is a decorative layer of its own, so no text ever
 * sits on it; the card keeps its Demo data tag on its own white ground (check 13). `side` is the side away
 * from the drone. A dark still takes the smoked plate.
 *
 * From 1280 the plate stands 24px in from its side, centred in the picture's height. Below that the picture
 * is too small to carry it: the card follows the picture in the flow on a tint plate, rising over its foot.
 */
export function GlassScene({ image, card, side = "end", smoke = false, aspect = "3/2", aspectSm = "5/4", sizes, className = "" }: { image: ImageRef; card: ReactNode; side?: "start" | "end"; smoke?: boolean; aspect?: PictureAspect; aspectSm?: PictureAspect; sizes: string; className?: string }) {
  const end = side === "end";
  return (
    <div className={`relative ${className}`}>
      <Picture
        id={image.id}
        alt={image.alt}
        position={image.position}
        positionMd={image.positionMd}
        positionSm={image.positionSm}
        aspect={aspect}
        aspectMd={aspectSm}
        aspectSm={aspectSm}
        rounded="image"
        sizes={sizes}
      />
      <div className={`relative z-[1] mx-4 -mt-12 flex xl:absolute xl:inset-y-0 xl:mx-0 xl:mt-0 xl:items-center ${end ? "justify-end xl:right-6" : "justify-start xl:left-6"}`}>
        <div className="relative isolate p-3 xl:p-4">
          <div aria-hidden="true" data-glass-plate={smoke ? "smoke" : "clear"} className="glass-plate absolute inset-0 -z-10 rounded-panel max-xl:border-white max-xl:bg-tint max-xl:backdrop-filter-none" />
          {card}
        </div>
      </div>
    </div>
  );
}
