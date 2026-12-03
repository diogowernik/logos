import type { Project, ProjectContent, Text } from "@/types/library";
import { group as baseGroup } from "./group-fixture";
export const readProject: Project = {
  id: 1,
  slug: "memorias",
  title: "Memórias de um Engenheiro",
  subtitle: "",
  author: "Autor",
  collection: 3,
  default_group: 1,
  is_inbox: false,
  text_count: 3,
  updated_at: "",
  cover_url: null,
};
export const readGroup = { ...baseGroup, text_count: 3 };
export const readTexts: Text[] = [
  {
    id: 1,
    project: 1,
    group: 1,
    parent: null,
    title: "Primeiro",
    markdown: "Texto um.",
    position: 0,
  },
  {
    id: 2,
    project: 1,
    group: 1,
    parent: null,
    title: "Segundo",
    markdown: "Conteúdo privado de exemplo.",
    compiled_markdown: "Conteúdo privado de exemplo.",
    position: 1,
  },
  {
    id: 3,
    project: 1,
    group: 1,
    parent: null,
    title: "Terceiro",
    markdown: "Texto três.",
    position: 2,
  },
];
export const readContent: ProjectContent = {
  project: readProject,
  group: readGroup,
  groups: [readGroup],
  texts: readTexts,
};
