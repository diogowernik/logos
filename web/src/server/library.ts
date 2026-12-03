import { endpoints, libraryEndpointUrl } from "@/api/endpoints";
import { positiveId } from "@/navigation/location";
import type {
  Collection,
  Project,
  ProjectContent,
  Text,
} from "@/types/library";
import { notFound, redirect } from "next/navigation";
import "server-only";
import { BackendError, djangoFetch, getAuthToken } from "./django";
async function read<T>(endpoint: string): Promise<T> {
  const token = await getAuthToken();
  const response = await djangoFetch(libraryEndpointUrl(endpoint), {
    headers: { Authorization: `Token ${token}` },
  });
  if (response.status === 401 || response.status === 403) redirect("/login");
  if (response.status === 404) notFound();
  if (!response.ok) throw new BackendError();
  return response.json();
}
export async function loadLibrary() {
  const [projects, collections] = await Promise.all([
    read<Project[]>(endpoints.books),
    read<Collection[]>(endpoints.collections),
  ]);
  return { projects: projects.filter((book) => !book.is_inbox), collections };
}
export async function loadBook(slug: string, group?: string) {
  const selectedGroup = group === undefined ? undefined : positiveId(group);
  if (group !== undefined && selectedGroup === undefined) notFound();
  const project = await read<Project>(endpoints.book(slug));
  if (project.is_inbox || project.slug !== slug) notFound();
  const content = await read<ProjectContent>(
    endpoints.content(project.id, selectedGroup),
  );
  if (content.project.id !== project.id || content.group.project !== project.id)
    notFound();
  return content;
}
export async function loadText(id: string) {
  if (!positiveId(id)) notFound();
  const text = await read<Text>(endpoints.text(id));
  const project = await read<Project>(endpoints.book(text.project));
  const content = await read<ProjectContent>(
    endpoints.content(project.id, text.group),
  );
  if (
    text.project !== project.id ||
    content.group.id !== text.group ||
    content.group.project !== project.id ||
    !content.texts.some((item) => item.id === text.id)
  )
    notFound();
  return {
    project,
    text,
    group: content.group,
    groups: content.groups,
    texts: content.texts,
  };
}
export const loadMarkdown = (group: number) =>
  read<{ markdown: string }>(endpoints.markdown(group));
export const loadCollection = (slug: string) =>
  read<Collection>(endpoints.collection(slug));
