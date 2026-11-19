// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
import { readBook, readText, readLibrary, readBookMarkdown } from "@/features/read/server";
import { loginDestination, readDestination } from "@/features/read/paths";
import { readContent, readProject, readTexts } from "./read-fixture";
const mocks = vi.hoisted(() => ({ fetch: vi.fn(), token: vi.fn(),
  redirect: vi.fn((path: string) => { throw new Error(`redirect:${path}`); }),
  notFound: vi.fn(() => { throw new Error("not-found"); }),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/server/django", () => ({ djangoFetch: mocks.fetch, getAuthToken: mocks.token, BackendError: class extends Error {} }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect, notFound: mocks.notFound }));
beforeEach(() => {
  vi.clearAllMocks();
  mocks.token.mockResolvedValue("token");
  mocks.fetch.mockImplementation(async (path: string) => {
    if (path.includes("/content/")) return Response.json(readContent);
    if (path.includes("/texts/")) return Response.json(readTexts[1]);
    return Response.json(readProject);
  });
});
it("limits login destinations to known Read paths and the existing PWA", () => {
  for (const path of ["/read", "/read/books/memorias", "/read/books/memorias/texts/2"]) {
    expect(readDestination(path)).toBe(path);
    expect(loginDestination(path)).toBe(path);
  }
  for (const path of ["https://evil.test", "//evil.test", "/read-other", "/read?next=//evil.test", "/read/books/book/texts/0", "/read/books/book/new"]) {
    expect(readDestination(path)).toBeNull();
    expect(loginDestination(path)).toBe("/");
  }
  expect(loginDestination("/pwa")).toBe("/pwa");
});
it("loads an authenticated book and its selected version through GET requests", async () => {
  expect(await readBook("memorias", "1")).toEqual(readContent);
  expect(mocks.fetch).toHaveBeenLastCalledWith("/api/library/projects/1/content/?group=1", { headers: { Authorization: "Token token" } });
  expect(mocks.fetch.mock.calls.every(([, init]) => !init.method)).toBe(true);
});
it("rejects invalid groups without issuing an API request", async () => {
  for (const group of ["-1", "not-a-number", "9007199254740993"]) await expect(readBook("memorias", group)).rejects.toThrow("not-found");
  expect(mocks.fetch).not.toHaveBeenCalled();
});
it("does not read a text under a different book, even if the user owns both", async () => {
  mocks.fetch.mockImplementation(async (path: string) => Response.json(path.includes("/texts/") ? { ...readTexts[1], project: 2 } : readProject));
  await expect(readText("memorias", "2")).rejects.toThrow("not-found");
  expect(mocks.fetch.mock.calls.some(([path]) => path.includes("/content/"))).toBe(false);
});
it("checks that the loaded group and text belong to the requested book", async () => {
  const result = await readText("memorias", "2");
  expect(result.text.id).toBe(2);
  mocks.fetch.mockImplementation(async (path: string) => Response.json(path.includes("/content/") ? { ...readContent, group: { ...readContent.group, project: 2 } } : path.includes("/texts/") ? readTexts[1] : readProject));
  await expect(readText("memorias", "2")).rejects.toThrow("not-found");
});
it("keeps expired sessions in Read and does not expose inaccessible resources", async () => {
  mocks.fetch.mockResolvedValue(new Response(null, { status: 401 }));
  await expect(readLibrary()).rejects.toThrow("redirect:/login?next=/read");
  mocks.fetch.mockResolvedValue(new Response(null, { status: 404 }));
  await expect(readText("memorias", "2")).rejects.toThrow("not-found");
});
it("copies book Markdown using the existing compiler contract", async () => {
  mocks.fetch.mockResolvedValue(Response.json({ markdown: "## Conteúdo\n\nUma nota[^a].\n\n[^a]: Nota." }));
  expect(await readBookMarkdown(1, "memorias")).toContain("[^a]: Nota.");
  expect(mocks.fetch).toHaveBeenCalledWith("/api/library/groups/1/markdown/", expect.any(Object));
});
