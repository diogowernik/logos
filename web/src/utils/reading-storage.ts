import { parseLocation } from "@/navigation/location";
export type ReadingPlace = {
  path: string;
  bookTitle: string;
  textTitle: string;
  block: number;
  offset: number;
};
export const DEFAULT_FONT_SCALE = 125;
export const MIN_FONT_SCALE = 95;
export const MAX_FONT_SCALE = 160;
export const favoritesKey = (userId: number) =>
  `books.read.favorites.${userId}`;
export const bookReadingKey = (userId: number, projectId: number) =>
  `books.read.book.${userId}.${projectId}`;
export const readingKey = (userId: number) => `books.read.last.${userId}`;
export const placeKey = (userId: number, textId: number) =>
  `books.read.place.${userId}.${textId}`;
export const sizeKey = (userId: number) => `books.read.size.${userId}`;

export function storedReading(
  userId: number,
  projectId?: number,
): ReadingPlace | null {
  try {
    const value = JSON.parse(
      localStorage.getItem(
        projectId === undefined
          ? readingKey(userId)
          : bookReadingKey(userId, projectId),
      ) || "null",
    );
    if (
      !value ||
      typeof value.path !== "string" ||
      !parseLocation(value.path) ||
      !/^\/texts\/[1-9]\d*$/.test(value.path) ||
      typeof value.bookTitle !== "string" ||
      typeof value.textTitle !== "string" ||
      !Number.isSafeInteger(value.block) ||
      value.block < 0 ||
      !Number.isFinite(value.offset) ||
      value.offset < 0 ||
      value.offset > 1
    )
      return null;
    return value;
  } catch {
    return null;
  }
}

export function storedFavorites(userId: number): number[] {
  try {
    const value: unknown = JSON.parse(
      localStorage.getItem(favoritesKey(userId)) || "[]",
    );
    return Array.isArray(value)
      ? value.filter((id): id is number => Number.isSafeInteger(id) && id > 0)
      : [];
  } catch {
    return [];
  }
}

export function storedFontScale(userId: number): number {
  try {
    const value = localStorage.getItem(sizeKey(userId));
    // Keep preferences saved by the first Read implementation.
    if (value === "small") return 110;
    if (value === "large") return 145;
    const scale = Number(value);
    if (
      Number.isInteger(scale) &&
      scale >= MIN_FONT_SCALE &&
      scale <= MAX_FONT_SCALE &&
      scale % 5 === 0
    )
      return scale;
  } catch {
    /* Reading works without local storage. */
  }
  return DEFAULT_FONT_SCALE;
}
