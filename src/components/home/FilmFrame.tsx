import { film, why } from "@/content/home";
import { getVideo } from "@/lib/media";
import { Band, Container } from "@/components/ui/Band";
import { Picture } from "@/components/ui/Picture";
import { Headline } from "@/components/ui/SectionHead";
import { FilmPlayer } from "@/components/home/FilmPlayer";
import styles from "./FilmFrame.module.css";

/**
 * The framed film, on the page's first white ground after the night scan story: a night frame with a still
 * of the drone washing a glass wall going into the dark, the page's plain statement beside it, and a pill that
 * plays the hero's film clear of its veil (FilmPlayer). The whole frame is the pill's target.
 */
export function FilmFrame() {
  return (
    <Band id="film" tone="plaster" labelledBy="film-heading">
      <Container>
        <div data-film-frame="" className={`on-dark relative mx-auto max-w-[62.25rem] rounded-panel bg-night p-3 text-white shadow-float ${styles.frame}`}>
          <div className={styles.window}>
            <div className={styles.near}>
              <div className={styles.breath}>
                <div className={styles.still}>
                  <Picture id={film.still.id} alt={film.still.alt} fit="fill" rounded="none" sizes="(min-width: 1200px) 660px, (min-width: 1024px) 62vw, (min-width: 768px) 78vw, 112vw" className="h-full" />
                </div>
              </div>
            </div>
            <div className={styles.dusk} />
          </div>
          <div className={styles.words}>
            <h2 id="film-heading" className="em-accent text-balance text-h2 md:max-lg:text-h2s">
              <Headline text={why.headline} emphasis={why.emphasis} />
            </h2>
            <p className="mt-4 text-pretty text-body text-white/80 md:mt-5">{why.intro}</p>
            <FilmPlayer seconds={getVideo(film.videoId)?.duration ?? 0} />
          </div>
        </div>
      </Container>
    </Band>
  );
}
