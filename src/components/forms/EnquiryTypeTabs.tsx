"use client";

import { useSearchParams } from "next/navigation";
import { createContext, Suspense, useActionState, useContext, useEffect, useLayoutEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { enquiryTypeLabels, enquiryTypes, type EnquiryType } from "@/lib/enquiry-schema";
import { sendEnquiry, type Posted } from "@/components/forms/sendEnquiry";
import { afterLoadIdle } from "@/lib/hooks";
import s from "./EnquiryScene.module.css";

// The enquirer type, shared on /register-interest by the choice beside the picture, the form it belongs to and
// the booking card's own select, so an answer in one place shows in all. The address's ?type= sets it until
// someone picks; a pick is kept only while the address's type is the one it was made under, so following a
// link to another ?type= on the same page still wins.

type Address = { type: EnquiryType | null; call: boolean };
type Picked = { type: EnquiryType; url: EnquiryType | null } | null;
type Shared = { type: EnquiryType; pick: (t: EnquiryType, url?: EnquiryType | null) => void; call: boolean; posted: Posted | null; post: (form: FormData) => void };

const Enquiry = createContext<Shared | null>(null);

/** The enquiry form's id: the choice stands outside the form and joins it by name (`form=`). */
export const ENQUIRY_FORM = "enquiry-form";

const asType = (v: string | null | undefined): EnquiryType | null => ((enquiryTypes as readonly string[]).includes(v ?? "") ? (v as EnquiryType) : null);

const noop = () => () => {};
const onPop = (on: () => void) => {
  window.addEventListener("popstate", on);
  return () => window.removeEventListener("popstate", on);
};
const typeInAddress = () => new URLSearchParams(window.location.search).get("type") ?? "";

/**
 * The page's own address, read after the page has drawn, never before: the form and the picture are in the
 * server's HTML, and only this empty leaf waits for the query.
 */
function ReadAddress({ onRead }: { onRead: (a: Address) => void }) {
  const q = useSearchParams();
  const type = asType(q.get("type"));
  const call = q.get("mode") === "call";
  useLayoutEffect(() => onRead({ type, call }), [type, call, onRead]);
  return null;
}

/** Ties the choice, the form, the booking card and the picture together (/register-interest). */
export function EnquiryTypeProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<Address>({ type: null, call: false });
  const [picked, setPicked] = useState<Picked>(null);
  const [posted, post] = useActionState(sendEnquiry, null);
  const type = picked && picked.url === address.type ? picked.type : (address.type ?? asType(posted?.values.type) ?? "homeowner");
  const value = useMemo<Shared>(() => ({ type, pick: (t, url = address.type) => setPicked({ type: t, url }), call: address.call, posted, post }), [type, address, posted, post]);
  return (
    <Enquiry.Provider value={value}>
      <Suspense fallback={null}>
        <ReadAddress onRead={setAddress} />
      </Suspense>
      {children}
    </Enquiry.Provider>
  );
}

/** What the address and a plain post say, inside the provider (nothing outside it). */
export function useEnquiry() {
  const shared = useContext(Enquiry);
  return { call: shared?.call ?? false, posted: shared?.posted ?? null, post: shared?.post };
}

/** The enquirer type and its setter: the shared one inside the provider, the card's own elsewhere (home). */
export function useEnquiryType(): [EnquiryType, (t: EnquiryType) => void] {
  const shared = useContext(Enquiry);
  const here = asType(useSyncExternalStore(onPop, typeInAddress, () => ""));
  const [own, setOwn] = useState<Picked>(null);
  if (shared) return [shared.type, shared.pick];
  return [own && own.url === here ? own.type : (here ?? "homeowner"), (t) => setOwn({ type: t, url: here })];
}

// Before the first paint on a full load, set the choice and the card's side from the address, so a link to
// ?type=investor or ?mode=call opens on its own picture and side; React then reads the same address.
const FROM_ADDRESS =
  'try{var q=new URLSearchParams(location.search),r=document.querySelector(\'#enquirer input[value="\'+(q.get("type")||"").replace(/[^a-z]/g,"")+\'"]\');if(r)r.checked=true;if(q.get("mode")==="call"||location.hash==="#book")document.getElementById("enquiry").setAttribute("data-mode","call")}catch(e){}';

/** Runs in the served page only (a script React draws on the client never runs, and warns). */
export function OpenFromAddress() {
  return <script type={typeof window === "undefined" ? "text/javascript" : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: FROM_ADDRESS }} />;
}

/** The four choices' drawings, 48 by 36 in the kit's hand: a gabled house, a terrace, a block, our trailer. */
const GLYPHS: Record<EnquiryType, ReactNode> = {
  homeowner: (
    <>
      <path d="M17 20h14v14H17z" data-pane="" />
      <circle cx="24" cy="12.5" r="2.6" data-pane="" />
      <path d="M9 14.5V34h30V14.5M4 17.5 24 3l20 14.5M24 20v14M1 34h46" />
    </>
  ),
  landlord: (
    <>
      <path d="M13.5 8.500h8l-2 5h-8zM23.5 8.500h8l-2 5h-8zM11 21h5v7h-5zM21.5 21h5v7h-5zM32 21h5v7h-5z" data-pane="" />
      <path d="M6 17v17M42 17v17M3 17l6-12h30l6 12zM33 5V1h5v4M1 34h46" />
    </>
  ),
  commercial: (
    <>
      {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={16.5 + c * 5.5} y={5 + r * 6.5} width="4" height="4.5" data-pane="" style={{ "--n": r } as React.CSSProperties} />))}
      <path d="M13.5 34V1.500h21V34M1 34h46" />
    </>
  ),
  investor: (
    <>
      <path d="M20 12.500h11V21H20z" data-pane="" />
      <circle cx="11.500" cy="13" r="3" data-pane="" />
      <path d="M4 21h32v6.500H4zM36 23.500l8 2v2M7.500 21l4-8 4 8" />
      <circle cx="11.500" cy="13" r="6.500" />
      <path d="M20 21v-8.500h11V21M17.500 9.500h17M1 34h46" />
      <circle cx="21" cy="29.500" r="4.500" />
    </>
  ),
};

/**
 * "I am a": four large choices that stand on the picture's edge, one radio each. They belong to the enquiry
 * form beside them (`form=`), so a plain post carries the answer too, and the picture, the line under it and
 * the form's own labels all follow. The picture follows the checked radio itself, in CSS (EnquiryScene), so
 * it answers before and without script. The chosen tile fills with the accent and its panes light.
 */
export function EnquirerChoice({ className = "" }: { className?: string }) {
  const [type, pick] = useEnquiryType();
  // True only while the served page is being taken over: a choice made before then stands.
  const served = useSyncExternalStore(noop, () => false, () => true);
  const [warm, setWarm] = useState(false);
  useLayoutEffect(() => {
    if (!served) return;
    const now = asType(document.querySelector<HTMLInputElement>("#enquirer input:checked")?.value);
    const url = asType(typeInAddress());
    if (now && now !== (url ?? "homeowner")) (pick as Shared["pick"])(now, url);
    // Once, as the page is taken over.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // The three stills not showing are fetched once the page is idle, and one is decoded as the pointer or the
  // focus reaches its choice, so it wipes in whole.
  useEffect(() => afterLoadIdle(() => setWarm(true)), []);
  const ready = (t: EnquiryType) => {
    if (warm) document.querySelector<HTMLImageElement>(`[data-still="${t}"] img`)?.decode().catch(() => {});
  };
  return (
    <fieldset id="enquirer" data-warm={warm || undefined} className={`min-w-0 ${className}`}>
      <legend className="text-small font-medium text-fg">I am a</legend>
      <div className={s.tiles}>
        {enquiryTypes.map((t) => (
          <label key={t} className={s.tile} onPointerEnter={() => ready(t)}>
            <input type="radio" name="type" value={t} form={ENQUIRY_FORM} checked={type === t} onChange={() => pick(t)} onFocus={() => enquiryTypes.forEach(ready)} className={s.radio} />
            <svg viewBox="0 0 48 36" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={s.glyph}>
              {GLYPHS[t]}
            </svg>
            <span aria-hidden="true" className={s.dot}>
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m4.5 8.5 2.5 2.5 4.5-5.5" />
              </svg>
            </span>
            <span className={s.name}>{enquiryTypeLabels[t]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
