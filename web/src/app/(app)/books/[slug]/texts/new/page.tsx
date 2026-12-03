import { WorkBookScreen } from "@/components/books/WorkBookScreen";
import { locationUrl } from "@/navigation/location";
import { requireUser } from "@/server/auth";
import { loadBook } from "@/server/library";
import { routeLocation, type RouteQuery } from "@/server/location";
export default async function NewBookTextPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RouteQuery>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const location = routeLocation(`/books/${slug}/texts/new`, query);
  await requireUser(locationUrl(location));
  const content = await loadBook(
    slug,
    typeof query.group === "string" ? query.group : undefined,
  );
  return (
    <WorkBookScreen
      projectId={content.project.id}
      initialContent={content}
      creating
      location={{
        kind: "new",
        mode: "work",
        book: { slug, group: content.group.id },
      }}
    />
  );
}
