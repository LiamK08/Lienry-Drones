import type { ReactNode } from "react";
import { Band, Container } from "@/components/ui/Band";
import { Headline } from "@/components/ui/SectionHead";
import { RecordPicture } from "./RecordPicture";
import { ScanPicture } from "./ScanPicture";
import { WashPicture } from "./WashPicture";
import { ZonesPicture } from "./ZonesPicture";

export type DesktopRow = { id: "model" | "zones" | "live" | "record"; title: string; emphasis?: string; text: string; note: string };

const pictures: Record<DesktopRow["id"], ReactNode> = { model: <ScanPicture />, zones: <ZonesPicture />, live: <WashPicture />, record: <RecordPicture /> };

/**
 * One thing the software does: a heading, two lines and a large coded picture on its own ground. The picture takes
 * seven of the twelve columns and the sides alternate (`right` says which it stands on); below 1024 the words
 * come first.
 */
export function DesktopRow({ row, tone, right }: { row: DesktopRow; tone: "plaster" | "tint" | "paper"; right: boolean }) {
  return (
    <Band id={row.id} tone={tone} pad="feature" labelledBy={`${row.id}-heading`} className="scroll-mt-(--nav-h)">
      <Container>
        <div className="grid items-center gap-y-9 lg:grid-12 lg:gap-y-0">
          <div className={`max-lg:max-w-[34rem] lg:row-start-1 ${right ? "lg:col-span-5 lg:pr-6 xl:pr-10" : "lg:col-span-5 lg:col-start-8 lg:pl-6 xl:pl-10"}`}>
            <h2 id={`${row.id}-heading`} className="em-accent text-balance text-h2">
              <Headline text={row.title} emphasis={row.emphasis} />
            </h2>
            <p className="mt-5 max-w-[27rem] text-pretty text-lead text-fg-muted">{row.text}</p>
            <p className="mt-6 max-w-[24rem] text-small text-fg-muted">{row.note}</p>
          </div>
          <div className={`min-w-0 lg:row-start-1 lg:col-span-7 ${right ? "lg:col-start-6" : "lg:col-start-1"}`}>{pictures[row.id]}</div>
        </div>
      </Container>
    </Band>
  );
}
