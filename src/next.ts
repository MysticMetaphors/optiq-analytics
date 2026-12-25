"use client";

import { useParams, usePathname } from "next/navigation.js";
import { createElement, Suspense, useEffect } from "react";

import { start, type Options } from "./index.js";
import { routeFromParams } from "./routes.js";

/** Put once in the root layout. Detects dynamic routes by itself. Renders nothing. */
export function OptiqAnalytics(options: Options) {
  // Next.js can require a boundary around hooks that read the address.
  return createElement(Suspense, { fallback: null }, createElement(Tracker, options));
}

function Tracker(options: Options) {
  const pathname = usePathname();
  const params = useParams();
  useEffect(() => {
    // The Pages Router has no parameters until it is ready.
    if (params) start(options)?.(routeFromParams(location.pathname, params));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- options are read once
  }, [pathname, params]);
  return null;
}
