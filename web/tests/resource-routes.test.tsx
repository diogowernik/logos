import {
  changeMode,
  locationUrl,
  loginDestination,
  parseLocation,
} from "@/navigation/location";
import { expect, it } from "vitest";
it("keeps book and group across both mode transitions", () => {
  const location = parseLocation("/books/livro?group=8")!;
  expect(changeMode(location, "work")).toEqual({
    kind: "book",
    slug: "livro",
    group: 8,
    mode: "work",
  });
  expect(locationUrl(changeMode(location, "work")!)).toBe(
    "/books/livro?mode=work&group=8",
  );
});
it("preserves the saved text identity and disallows Read on Work-only resources", () => {
  expect(
    changeMode(
      { kind: "text", id: 4, mode: "work", book: { slug: "livro", group: 8 } },
      "read",
    )?.kind,
  ).toBe("text");
  expect(changeMode({ kind: "text", id: 4, mode: "work" }, "read")).toBeNull();
  expect(
    changeMode({ kind: "collection", slug: "colecao", mode: "work" }, "read"),
  ).toBeNull();
});
it("rejects retired URLs, external returns and invalid queries", () => {
  for (const url of [
    "/read",
    "/projects/livro",
    "//evil.example",
    "/books/livro?group=0",
    "/?mode=other",
    "/?mode=work&mode=read",
  ])
    expect(parseLocation(url)).toBeNull();
  expect(loginDestination("https://evil.example")).toBe("/");
  expect(loginDestination("/texts/4?mode=work")).toBe("/texts/4?mode=work");
});
