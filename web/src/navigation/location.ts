export type Mode = "read" | "work";
export type AppLocation =
  | {
      kind: "library";
      mode: Mode;
      create?: "project" | "collection";
      search?: boolean;
    }
  | { kind: "collection"; mode: "work"; slug: string }
  | { kind: "book"; mode: Mode; slug: string; group?: number }
  | {
      kind: "text";
      mode: Mode;
      id: number;
      book?: { slug: string; group: number };
    }
  | { kind: "new"; mode: "work"; book?: { slug: string; group: number } };
const slugPattern = /^[a-z0-9_]+(?:-[a-z0-9_]+)*$/;
export function positiveId(value: unknown): number | undefined {
  const s = String(value ?? "");
  return /^[1-9]\d*$/.test(s) && Number.isSafeInteger(Number(s))
    ? Number(s)
    : undefined;
}
export function locationUrl(location: AppLocation): string {
  const query = new URLSearchParams();
  if (location.mode === "work") query.set("mode", "work");
  let path = "/";
  if (location.kind === "book") {
    path = `/books/${encodeURIComponent(location.slug)}`;
    if (location.group) query.set("group", String(location.group));
  }
  if (location.kind === "collection")
    path = `/collections/${encodeURIComponent(location.slug)}`;
  if (location.kind === "text") path = `/texts/${location.id}`;
  if (location.kind === "new") {
    path = location.book
      ? `/books/${encodeURIComponent(location.book.slug)}/texts/new`
      : "/texts/new";
    if (location.book) query.set("group", String(location.book.group));
  }
  if (location.kind === "library" && location.mode === "work") {
    if (location.create) query.set("create", location.create);
    if (location.search) query.set("search", "1");
  }
  return path + (query.size ? `?${query}` : "");
}
export function parseLocation(value: string): AppLocation | null {
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  const url = new URL(value, "http://books.local");
  if (
    url.hash ||
    [...url.searchParams.keys()].some(
      (key) => !["mode", "group", "create", "search"].includes(key),
    )
  )
    return null;
  if (
    [...url.searchParams.keys()].some(
      (key) => url.searchParams.getAll(key).length !== 1,
    )
  )
    return null;
  const rawMode = url.searchParams.get("mode");
  if (rawMode !== null && !["read", "work"].includes(rawMode)) return null;
  const mode: Mode = rawMode === "work" ? "work" : "read";
  const rawGroup = url.searchParams.get("group");
  const group = positiveId(rawGroup);
  if (rawGroup !== null && group === undefined) return null;
  const parts = url.pathname.split("/").filter(Boolean);
  const create = url.searchParams.get("create");
  const search = url.searchParams.get("search");
  if (create !== null || search !== null) {
    if (
      parts.length ||
      mode !== "work" ||
      (create !== null && create !== "project" && create !== "collection") ||
      (search !== null && search !== "1")
    )
      return null;
  }
  if (!parts.length && !group)
    return {
      kind: "library",
      mode,
      ...(create ? { create: create as "project" | "collection" } : {}),
      ...(search ? { search: true } : {}),
    };
  if (parts[0] === "books" && slugPattern.test(parts[1] ?? "")) {
    if (parts.length === 2)
      return { kind: "book", slug: parts[1], group, mode };
    if (
      parts.length === 4 &&
      parts[2] === "texts" &&
      parts[3] === "new" &&
      mode === "work" &&
      group
    )
      return { kind: "new", mode, book: { slug: parts[1], group } };
  }
  if (parts[0] === "texts" && parts.length === 2 && !group) {
    if (parts[1] === "new")
      return mode === "work" ? { kind: "new", mode } : null;
    const id = positiveId(parts[1]);
    if (id) return { kind: "text", id, mode };
  }
  if (
    parts[0] === "collections" &&
    parts.length === 2 &&
    slugPattern.test(parts[1]) &&
    mode === "work" &&
    !group
  )
    return { kind: "collection", slug: parts[1], mode };
  return null;
}
export function changeMode(
  location: AppLocation,
  mode: Mode,
): AppLocation | null {
  if (mode === "work") return { ...location, mode };
  if (
    location.kind === "collection" ||
    (location.kind === "new" && !location.book) ||
    (location.kind === "text" && !location.book)
  )
    return null;
  if (location.kind === "new" && location.book)
    return { kind: "book", mode, ...location.book };
  return { ...location, mode } as AppLocation;
}
export function loginDestination(value: unknown): string {
  if (value === "/pwa") return value;
  return typeof value === "string" && parseLocation(value)
    ? locationUrl(parseLocation(value)!)
    : "/";
}

export const bookPath = (slug: string, group?: number, mode: Mode = "read") =>
  locationUrl({ kind: "book", slug, group, mode });
export const textPath = (id: number, mode: Mode = "read") =>
  locationUrl({ kind: "text", id, mode });
