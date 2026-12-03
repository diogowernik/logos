// @vitest-environment node
import {
  loadBook,
  loadLibrary,
  loadMarkdown,
  loadText,
} from "@/server/library";
import { beforeEach, expect, it, vi } from "vitest";
import { readContent, readProject, readTexts } from "./read-fixture";
const mocks = vi.hoisted(() => ({ fetch: vi.fn(), token: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/server/django", () => ({
  djangoFetch: mocks.fetch,
  getAuthToken: mocks.token,
  BackendError: class extends Error {},
}));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
  notFound: () => {
    throw new Error("not-found");
  },
}));
beforeEach(() => {
  vi.clearAllMocks();
  mocks.token.mockResolvedValue("token");
  mocks.fetch.mockImplementation(async (path: string) => {
    if (path.includes("/content/")) return Response.json(readContent);
    if (path.includes("/texts/")) return Response.json(readTexts[1]);
    return Response.json(readProject);
  });
});
it("loads the requested book group through the authorized transport", async () => {
  expect(await loadBook("memorias", "1")).toEqual(readContent);
  expect(mocks.fetch).toHaveBeenLastCalledWith(
    "/api/library/projects/1/content/?group=1",
    { headers: { Authorization: "Token token" } },
  );
});
it("rejects invalid groups before accessing the API", async () => {
  for (const group of ["0", "-1", "x", "9007199254740992"])
    await expect(loadBook("memorias", group)).rejects.toThrow("not-found");
  expect(mocks.fetch).not.toHaveBeenCalled();
});
it("checks the text's book and selected group relationships", async () => {
  mocks.fetch.mockImplementation(async (path: string) =>
    Response.json(
      path.includes("/content/")
        ? { ...readContent, group: { ...readContent.group, id: 99 } }
        : path.includes("/texts/")
          ? readTexts[1]
          : readProject,
    ),
  );
  await expect(loadText("2")).rejects.toThrow("not-found");
});
it("keeps authentication failures separate from missing resources", async () => {
  mocks.fetch.mockResolvedValue(new Response(null, { status: 401 }));
  await expect(loadBook("memorias")).rejects.toThrow("redirect:/login");
  mocks.fetch.mockResolvedValue(new Response(null, { status: 404 }));
  await expect(loadText("2")).rejects.toThrow("not-found");
});
it("copies the backend compilation without rebuilding it in the browser", async () => {
  mocks.fetch.mockResolvedValue(Response.json({ markdown: "Compilado" }));
  expect(await loadMarkdown(1)).toEqual({ markdown: "Compilado" });
});
it("filters the internal inbox from the reading library", async () => {
  mocks.fetch.mockImplementation(async (path: string) =>
    Response.json(
      path.includes("collections")
        ? []
        : [readProject, { ...readProject, id: 2, is_inbox: true }],
    ),
  );
  expect((await loadLibrary()).projects).toEqual([readProject]);
});
