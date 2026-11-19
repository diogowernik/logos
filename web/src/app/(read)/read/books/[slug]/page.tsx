import { notFound } from "next/navigation";
import { requireUser } from "@/server/auth";
import { readBook, readBookMarkdown } from "@/features/read/server";
import { readBookPath } from "@/features/read/paths";
import { ReadBook } from "@/features/read/ReadBook";

export default async function ReadBookPage({ params, searchParams }: {
  params: Promise<{ slug: string }>; searchParams: Promise<{ group?: string | string[] }>;
}) {
  const { slug } = await params;
  const user = await requireUser(readBookPath(slug));
  const { group } = await searchParams;
  if (Array.isArray(group)) notFound();
  const content = await readBook(slug, group);
  const markdown = await readBookMarkdown(content.group.id, content.project.slug);
  return <ReadBook project={content.project} group={content.group} groups={content.groups}
    texts={content.texts.map(({ id, title, position, parent }) => ({ id, title, position, parent }))} markdown={markdown} userId={user.id} />;
}
