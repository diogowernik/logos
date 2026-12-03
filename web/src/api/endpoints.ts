const id = (value: string | number) => encodeURIComponent(value);
export const endpoints = {
  books: "projects",
  book: (book: string | number) => `projects/${id(book)}`,
  content: (book: string | number, group?: number) =>
    `projects/${id(book)}/content${group ? `?group=${group}` : ""}`,
  collections: "collections",
  collection: (slug: string) => `collections/${id(slug)}`,
  text: (text: string | number) => `texts/${id(text)}`,
  markdown: (group: number) => `groups/${group}/markdown`,
};
export function libraryEndpointUrl(endpoint: string) {
  const [path, query] = endpoint.split("?");
  return `/api/library/${path.replace(/\/$/, "")}/${query ? `?${query}` : ""}`;
}
