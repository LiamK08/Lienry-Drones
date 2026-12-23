import type { CSSProperties } from "react";
import { enquiryTypes } from "@/lib/enquiry-schema";
import { registerPage } from "@/content/register";
import { Picture } from "@/components/ui/Picture";
import { TextLink } from "@/components/ui/TextLink";
import s from "./EnquiryScene.module.css";

/**
 * The picture that answers (/register-interest): one large still for each kind of enquirer, on one spot. The
 * chosen one wipes in across the last on a slant, as a blade clears a pane (650ms), and settles; its line, and
 * a link to the page behind it, stand on a card at the picture's foot. Which one shows follows the checked
 * radio in the same board (EnquiryScene.module.css), so it works before and without script, and under reduced
 * motion the change is immediate. Only the first still is fetched with the page.
 */
export function EnquiryScene() {
  const t = registerPage.types;
  return (
    <>
      <div className={s.frame}>
        {enquiryTypes.map((k, i) => {
          const im = t[k].image;
          return (
            <div key={k} data-for={k} data-still={k} className={s.still} style={{ "--z": im.zoom, "--z-sm": im.zoomSm, "--at": im.position, "--at-sm": im.positionSm, "--lift": im.lift } as CSSProperties}>
              <Picture
                id={im.id}
                alt={im.alt}
                fit="fill"
                frameAspect={1.75}
                position={im.position}
                positionMd={im.positionSm}
                rounded="none"
                priority={i === 0}
                sizes={`(min-width: 1024px) ${Math.round(74 * im.zoom)}vw, ${Math.round(100 * im.zoomSm)}vw`}
                className="h-full"
                imgClassName={s.img}
              />
            </div>
          );
        })}
      </div>
      <div className={s.answers}>
        {enquiryTypes.map((k) => (
          <div key={k} data-for={k} className={s.answer}>
            <p className="text-pretty text-body leading-[1.55] text-ink">{t[k].line}</p>
            <p className="mt-1 text-small">
              <TextLink href={t[k].link.href} className="inline-flex min-h-11 items-center">
                {t[k].link.label}
              </TextLink>
            </p>
          </div>
        ))}
      </div>
    </>
  );
}
