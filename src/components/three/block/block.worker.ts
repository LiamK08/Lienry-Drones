import { handed } from "../survey/build";
import { build } from "./build";

/** Builds the example apartment block beside the page, so the page never waits for it. */
self.onmessage = (e: MessageEvent<number>) => {
  const built = build(e.data);
  (self as unknown as Worker).postMessage(built, handed(built));
};
