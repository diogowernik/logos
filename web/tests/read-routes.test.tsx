vi.mock("server-only", () => ({}));
import BookPage from "@/app/(app)/books/[slug]/page";
import LibraryPage from "@/app/(app)/page";
import TextPage from "@/app/(app)/texts/[id]/page";
import { beforeEach, expect, it, vi } from "vitest";
import { readContent, readProject, readTexts } from "./read-fixture";
const mocks = vi.hoisted(() => ({
  requireUser: vi.fn(),
  loadLibrary: vi.fn(),
  loadBook: vi.fn(),
  loadMarkdown: vi.fn(),
  loadText: vi.fn(),
}));
vi.mock("@/server/auth", () => ({ requireUser: mocks.requireUser }));
vi.mock("@/server/library", () => mocks);
beforeEach(() => {
  vi.clearAllMocks();
  mocks.requireUser.mockResolvedValue({ id: 7 });
  mocks.loadLibrary.mockResolvedValue({
    projects: [readProject],
    collections: [],
  });
  mocks.loadBook.mockResolvedValue(readContent);
  mocks.loadMarkdown.mockResolvedValue({ markdown: "Compilado" });
  mocks.loadText.mockResolvedValue({ ...readContent, text: readTexts[1] });
});
it("guards every route before loading private content", async () => {
  mocks.requireUser.mockRejectedValue(new Error("login"));
  await expect(
    LibraryPage({ searchParams: Promise.resolve({}) }),
  ).rejects.toThrow("login");
  await expect(
    BookPage({
      params: Promise.resolve({ slug: "memorias" }),
      searchParams: Promise.resolve({}),
    }),
  ).rejects.toThrow("login");
  await expect(
    TextPage({
      params: Promise.resolve({ id: "2" }),
      searchParams: Promise.resolve({}),
    }),
  ).rejects.toThrow("login");
  expect(mocks.loadLibrary).not.toHaveBeenCalled();
  expect(mocks.loadBook).not.toHaveBeenCalled();
  expect(mocks.loadText).not.toHaveBeenCalled();
});
it("defaults to Read and sends only the selected text body to its view", async () => {
  const page = await TextPage({
    params: Promise.resolve({ id: "2" }),
    searchParams: Promise.resolve({}),
  });
  expect(page.props.text).toEqual(readTexts[1]);
  expect(page.props.texts.every((text: object) => !("markdown" in text))).toBe(
    true,
  );
});
it("uses the same resource for Work with its selected group", async () => {
  const page = await BookPage({
    params: Promise.resolve({ slug: "memorias" }),
    searchParams: Promise.resolve({ mode: "work", group: "1" }),
  });
  expect(page.props.location).toEqual({
    kind: "book",
    mode: "work",
    slug: "memorias",
    group: 1,
  });
  expect(page.props.initialContent).toEqual(readContent);
});
