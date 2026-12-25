"use client";

import { useEffect } from "react";

import { init, type Options } from "./index.js";

/** Put once near the root of the app. Renders nothing. */
export function OptiqAnalytics(options: Options) {
  // eslint-disable-next-line react-hooks/exhaustive-deps -- options are read once
  useEffect(() => init(options), []);
  return null;
}
