import { endpoints, libraryEndpointUrl } from "@/api/endpoints";
import { locationUrl, parseLocation } from "@/navigation/location";
export const lastPageKey = (userId: number) => `books.pwa.lastPage.${userId}`;
export function resumablePage(path: string | null): string | null {
  const location = path ? parseLocation(path) : null;
  if (!location || location.kind === "new") return null;
  return locationUrl(
    location.kind === "library"
      ? { kind: "library", mode: location.mode }
      : location,
  );
}
export function resumeEndpoint(path: string): string | null {
  const location = parseLocation(path);
  if (!location || location.kind === "library" || location.kind === "new")
    return null;
  return libraryEndpointUrl(
    location.kind === "text"
      ? endpoints.text(location.id)
      : location.kind === "book"
        ? location.group
          ? endpoints.content(location.slug, location.group)
          : endpoints.book(location.slug)
        : endpoints.collection(location.slug),
  );
}
