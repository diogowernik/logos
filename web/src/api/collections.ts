import type { Collection } from "@/types/library";
import { endpoints } from "./endpoints";
import { libraryRequest } from "./library";
export const collectionsApi = {
  list: () => libraryRequest<Collection[]>(endpoints.collections),
  create: (data: { title: string }) =>
    libraryRequest<Collection>(endpoints.collections, "POST", data),
};
