"use client";

import dynamic from "next/dynamic";

/**
 * The 404 page's wall. Next sends the not-found page inside the data of every page of the site, so here it is a
 * name and nothing more: the wall's code, its lines and its styles are fetched only where it is shown. The 404
 * itself is still served with the wall drawn.
 */
export const LazyWall = dynamic(() => import("./WashedWall").then((m) => m.WashedWall));
