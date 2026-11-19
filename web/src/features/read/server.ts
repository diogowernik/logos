import "server-only";
import { notFound, redirect } from "next/navigation";
import { BackendError, djangoFetch, getAuthToken } from "@/server/django";
import type { Collection, Project, ProjectContent, Text } from "@/features/library/types";
import { readBookPath, readTextPath } from "./paths";

async function readJson<T>(path: string, destination: string): Promise<T> {
  const token = await getAuthToken();
  const response = await djangoFetch(`/api/library/${path}`, {
    headers: { Authorization: `Token ${token}` },
  });
  if (response.status === 401 || response.status === 403) redirect(`/login?next=${destination}`);
  if (response.status === 404) notFound();
  if (!response.ok) throw new BackendError();
  return response.json().catch(() => { throw new BackendError(); });
}

export async function readLibrary() {
  const [projects, collections] = await Promise.all([
    readJson<Project[]>("projects/", "/read"),
    readJson<Collection[]>("collections/", "/read"),
  ]);
  return { projects: projects.filter((project) => !project.is_inbox), collections };
}

export async function readBook(reference: string, requestedGroup?: string) {
  if (requestedGroup !== undefined && (!/^[1-9]\d*$/.test(requestedGroup) || !Number.isSafeInteger(Number(requestedGroup)))) notFound();
  const project = await readJson<Project>(`projects/${encodeURIComponent(reference)}/`, "/read");
  if (project.is_inbox) notFound();
  if (project.slug !== reference) redirect(readBookPath(project.slug, requestedGroup ? Number(requestedGroup) : undefined));
  const destination = readBookPath(project.slug);
  const content = await readJson<ProjectContent>(`projects/${project.id}/content/${requestedGroup ? `?group=${requestedGroup}` : ""}`, destination);
  if (content.project.id !== project.id || content.group.project !== project.id) notFound();
  return content;
}

export async function readBookMarkdown(groupId: number, slug: string) {
  return (await readJson<{ markdown: string }>(`groups/${groupId}/markdown/`, readBookPath(slug))).markdown;
}

export async function readText(reference: string, id: string) {
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) notFound();
  const destination = readTextPath(reference, Number(id));
  const [project, text] = await Promise.all([
    readJson<Project>(`projects/${encodeURIComponent(reference)}/`, destination),
    readJson<Text>(`texts/${id}/`, destination),
  ]);
  if (project.is_inbox || text.project !== project.id) notFound();
  if (project.slug !== reference) redirect(readTextPath(project.slug, text.id));
  const content = await readJson<ProjectContent>(`projects/${project.id}/content/?group=${text.group}`, destination);
  if (content.project.id !== project.id || content.group.project !== project.id || content.group.id !== text.group
    || !content.texts.some((item) => item.id === text.id)) notFound();
  return { project, text, group: content.group, texts: content.texts };
}
