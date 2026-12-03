import { WorkLibraryScreen } from "@/components/library/WorkLibraryScreen";
import { locationUrl } from "@/navigation/location";
import { requireUser } from "@/server/auth";
import { loadCollection } from "@/server/library";
import { routeLocation, type RouteQuery } from "@/server/location";
export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RouteQuery>;
}) {
  const { slug } = await params;
  const location = routeLocation(`/collections/${slug}`, await searchParams);
  await requireUser(locationUrl(location));
  const collection = await loadCollection(slug);
  return (
    <WorkLibraryScreen
      collectionId={collection.id}
      collectionSlug={collection.slug}
    />
  );
}
