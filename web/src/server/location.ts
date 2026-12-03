import { parseLocation } from "@/navigation/location";
import { notFound } from "next/navigation";
import "server-only";
export type RouteQuery = Record<string, string | string[] | undefined>;
export function routeLocation(path: string, query: RouteQuery) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (Array.isArray(value)) notFound();
    if (value !== undefined) params.set(key, value);
  }
  const location = parseLocation(path + (params.size ? `?${params}` : ""));
  if (!location) notFound();
  return location;
}
