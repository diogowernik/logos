const slug = "[a-z0-9_]+(?:-[a-z0-9_]+)*";
const readPath = new RegExp(`^/read(?:/books/${slug}(?:/texts/[1-9]\\d*)?)?$`);

export function readDestination(value: unknown): string | null {
  return typeof value === "string" && readPath.test(value) ? value : null;
}

export function loginDestination(value: unknown): string {
  return value === "/pwa" ? "/pwa" : readDestination(value) ?? "/";
}

export function readBookPath(slug: string, group?: number) {
  return `/read/books/${encodeURIComponent(slug)}${group ? `?group=${group}` : ""}`;
}

export function readTextPath(slug: string, textId: number) {
  return `${readBookPath(slug)}/texts/${textId}`;
}
