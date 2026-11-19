import { beforeEach, expect, it, vi } from "vitest";
import ReadPage from "@/app/(read)/read/page";
import ReadBookPage from "@/app/(read)/read/books/[slug]/page";
import ReadTextPage from "@/app/(read)/read/books/[slug]/texts/[id]/page";
import { readContent, readProject, readTexts } from "./read-fixture";
const mocks = vi.hoisted(() => ({ requireUser: vi.fn(), readLibrary: vi.fn(), readBook: vi.fn(), readBookMarkdown: vi.fn(), readText: vi.fn() }));
vi.mock("@/server/auth", () => ({ requireUser: mocks.requireUser }));
vi.mock("@/features/read/server", () => mocks);
vi.mock("@/features/read/ReadLibrary", () => ({ ReadLibrary: () => null }));
vi.mock("@/features/read/ReadBook", () => ({ ReadBook: () => null }));
vi.mock("@/features/read/ReadText", () => ({ ReadText: () => null }));
beforeEach(() => {
  vi.clearAllMocks();
  mocks.requireUser.mockResolvedValue({ id: 7 });
  mocks.readLibrary.mockResolvedValue({ projects: [readProject], collections: [] });
  mocks.readBook.mockResolvedValue(readContent);
  mocks.readBookMarkdown.mockResolvedValue("Compilado");
  mocks.readText.mockResolvedValue({ ...readContent, text: readTexts[1] });
});
it("requires a session on every Read page before loading private content", async () => {
  mocks.requireUser.mockRejectedValue(new Error("login"));
  await expect(ReadPage()).rejects.toThrow("login");
  await expect(ReadBookPage({ params: Promise.resolve({ slug: "memorias" }), searchParams: Promise.resolve({}) })).rejects.toThrow("login");
  await expect(ReadTextPage({ params: Promise.resolve({ slug: "memorias", id: "2" }) })).rejects.toThrow("login");
  expect(mocks.readLibrary).not.toHaveBeenCalled();
  expect(mocks.readBook).not.toHaveBeenCalled();
  expect(mocks.readText).not.toHaveBeenCalled();
});
it("passes account identity and reading content without serializing other text bodies", async () => {
  const library = await ReadPage();
  expect(library.props.userId).toBe(7);
  const page = await ReadTextPage({ params: Promise.resolve({ slug: "memorias", id: "2" }) });
  expect(page.props.text).toEqual(readTexts[1]);
  expect(page.props.texts.every((text: object) => !("markdown" in text))).toBe(true);
});
