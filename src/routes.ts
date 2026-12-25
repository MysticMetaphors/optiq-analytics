// Turns an address into the route behind it: /blog/my-post becomes /blog/[slug].

const decode = (segment: string) => {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
};
const segments = (path: string) => path.split("/").filter(Boolean);

/** Rewrites `:slug` (Vue, React Router, Express) and `*` as `[slug]` and `[...rest]`. */
export function normalizePattern(pattern: string): string {
  const parts = segments(pattern.replace(/\((?:\\.|[^()\\]|\([^()]*\))*\)/g, "")).map((part) =>
    part === "*"
      ? "[...rest]"
      : part.replace(/:(\w+)([*+?]?)/g, (_, name, many) =>
          many === "*" || many === "+" ? `[...${name}]` : `[${name}]`,
        ),
  );
  return `/${parts.join("/")}`;
}

/** The first pattern that fits the path. Put specific patterns before general ones. */
export function matchRoute(path: string, patterns: readonly string[]): string | undefined {
  const actual = segments(path);
  return patterns.map(normalizePattern).find((pattern) => {
    const parts = segments(pattern);
    const rest = parts.findIndex((part) => part.startsWith("[..."));
    const fixed = rest === -1 ? parts : parts.slice(0, rest);
    if (rest === -1 ? actual.length !== parts.length : actual.length < fixed.length) return false;
    return fixed.every((part, i) => part.includes("[") || part === decode(actual[i]));
  });
}

/** Puts the names of a router's parameters back in place of their values. */
export function routeFromParams(
  path: string,
  params: Record<string, string | string[] | undefined>,
): string | undefined {
  const parts = segments(path).map(decode);
  let found = false;
  // From the end, since a value is likelier to repeat an earlier fixed part.
  for (const [name, value] of Object.entries(params).reverse()) {
    if (value === undefined) continue;
    const values = (Array.isArray(value) ? value : [value]).map(decode);
    for (let i = parts.length - values.length; values.length > 0 && i >= 0; i--) {
      if (values.every((v, j) => parts[i + j] === v)) {
        parts.splice(i, values.length, Array.isArray(value) ? `[...${name}]` : `[${name}]`);
        found = true;
        break;
      }
    }
  }
  return found ? `/${parts.join("/")}` : undefined;
}
