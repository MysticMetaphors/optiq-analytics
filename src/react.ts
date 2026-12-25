"use client";

import { useEffect } from "react";

import { init, type Options } from "./index.js";

/** Put once in the root layout. Renders nothing. */
export function OptiqAnalytics({ siteId, endpoint }: Options) {
  useEffect(() => init({ siteId, endpoint }), [siteId, endpoint]);
  return null;
}
