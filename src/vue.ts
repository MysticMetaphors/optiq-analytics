import { start, type Options } from "./index.js";
import { normalizePattern } from "./routes.js";

type Route = { matched: readonly { path: string }[] };

/** The parts of a vue-router (4 or later) router used here. */
export type VueRouter = {
  currentRoute: { value: Route };
  isReady(): Promise<unknown>;
  afterEach(guard: (to: Route, from: Route, failure?: unknown) => void): unknown;
};

/** Call once where the router is created. Detects dynamic routes by itself. */
export function trackRouter(router: VueRouter, options: Options): void {
  const pageview = start(options);
  if (!pageview) return;
  const send = (route: Route) => {
    const pattern = route.matched[route.matched.length - 1]?.path;
    pageview(pattern?.includes(":") ? normalizePattern(pattern) : undefined);
  };
  router.afterEach((to, _from, failure) => {
    if (!failure) send(to);
  });
  router.isReady().then(
    () => send(router.currentRoute.value),
    () => undefined,
  );
}
