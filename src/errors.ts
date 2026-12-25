/** Removes parts of a message that can hold personal data. */
export const scrub = (text: string) =>
  text
    .replace(/([a-z][\w+.-]*:\/\/[^\s?#"')]+)[?#][^\s"')]*/gi, "$1")
    .replace(/[^\s@"'<>()]+@[^\s@"'<>()]+\.[^\s@"'<>()]+/g, "[email]");

const EXTENSION = /(chrome|moz|safari-web|webkit-masked)-(extension|url):/;

/** Message and place of an error, or `undefined` when it says nothing about the website. */
export function describeError(
  reason: unknown,
  message = "",
  place = "",
): { message: string; detail?: string } | undefined {
  if (reason instanceof Error) {
    message ||= `${reason.name}: ${reason.message}`;
    if (EXTENSION.test(reason.stack ?? "")) return undefined;
    place ||= /https?:\/\/[^\s()]+:\d+:\d+/.exec(reason.stack ?? "")?.[0] ?? "";
  } else if (typeof reason === "string") {
    message ||= reason;
  }
  // Other sites' scripts hide their errors behind "Script error.", and the
  // ResizeObserver notice is harmless.
  if (/^(Script error\.?)?$|ResizeObserver loop/.test(message) || EXTENSION.test(place)) {
    return undefined;
  }
  return {
    message: scrub(message).slice(0, 300),
    detail: place ? scrub(place).slice(0, 300) : undefined,
  };
}
