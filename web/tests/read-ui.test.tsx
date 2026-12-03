import { AppFrame } from "@/components/app/AppFrame";
import { ReadBook } from "@/components/books/ReadBook";
import { ReadLibrary } from "@/components/library/ReadLibrary";
import { ReadText } from "@/components/texts/ReadText";
import {
  bookReadingKey,
  favoritesKey,
  readingKey,
  sizeKey,
} from "@/utils/reading-storage";
import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { readContent, readGroup, readProject, readTexts } from "./read-fixture";
import { render } from "./render";
const router = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => router,
  usePathname: () => "/",
}));
const clipboard = vi.fn();
const api = vi.hoisted(() => ({ apiRequest: vi.fn() }));
vi.mock("@/api/client", () => api);
beforeEach(() => {
  localStorage.clear();
  router.push.mockReset();
  clipboard.mockReset().mockResolvedValue(undefined);
  api.apiRequest.mockReset().mockResolvedValue(readTexts[1]);
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: clipboard },
  });
  window.matchMedia = vi.fn(
    (query: string) =>
      ({
        matches: true,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }) as unknown as MediaQueryList,
  );
});
it("filters the reading library by title without accents and collection, without editing actions", async () => {
  render(
    <ReadLibrary
      projects={[
        readProject,
        {
          ...readProject,
          id: 2,
          slug: "outro",
          title: "Outro livro",
          collection: null,
        },
      ]}
      collections={[
        {
          id: 3,
          slug: "biografias",
          title: "Biografias",
          description: "",
          position: 0,
        },
      ]}
      userId={7}
    />,
  );
  const user = userEvent.setup();
  expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Filtrar biblioteca" }));
  await user.type(
    screen.getByRole("searchbox", { name: "Buscar livro ou autor" }),
    "memorias",
  );

  expect(
    screen.getByRole("link", { name: /Memórias de um Engenheiro/ }),
  ).toHaveAttribute("href", "/books/memorias");
  expect(
    screen.queryByRole("link", { name: "Outro livro" }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: /Criar|Excluir|Importar/ }),
  ).not.toBeInTheDocument();
});
it("shows continue only inside the matching book and account", async () => {
  const saved = JSON.stringify({
    path: "/texts/2",
    bookTitle: readProject.title,
    textTitle: "Segundo",
    block: 0,
    offset: 0,
  });
  localStorage.setItem(bookReadingKey(7, readProject.id), saved);
  const library = render(
    <ReadLibrary projects={[readProject]} collections={[]} userId={7} />,
  );
  await act(async () => {});
  expect(
    screen.queryByRole("link", { name: /Continuar/ }),
  ).not.toBeInTheDocument();
  library.unmount();
  const other = render(
    <ReadBook {...readContent} markdown="Livro" userId={8} />,
  );
  await act(async () => {});
  expect(
    screen.queryByRole("link", { name: /Continuar/ }),
  ).not.toBeInTheDocument();
  other.unmount();
  render(<ReadBook {...readContent} markdown="Livro" userId={7} />);
  expect(
    await screen.findByRole("link", { name: /Continuar/ }),
  ).toHaveAttribute("href", "/texts/2");
});
it("opens versions and texts through reading URLs and copies the compiler result", async () => {
  render(
    <ReadBook
      {...readContent}
      userId={7}
      groups={[
        readGroup,
        { ...readGroup, id: 3, name: "Legado", is_default: false },
      ]}
      markdown="Compilado com notas"
    />,
  );
  expect(screen.getByRole("link", { name: "Segundo" })).toHaveAttribute(
    "href",
    "/texts/2",
  );
  fireEvent.click(
    screen.getByRole("button", { name: "Copiar todos os textos" }),
  );
  await waitFor(() =>
    expect(clipboard).toHaveBeenCalledWith("Compilado com notas"),
  );
  const user = userEvent.setup();
  await user.click(screen.getByRole("combobox", { name: "Versão" }));
  await user.click(screen.getByRole("option", { name: "Legado" }));
  expect(router.push).toHaveBeenCalledWith("/books/memorias?group=3");
});
it("reads and copies a chapter, with correct previous/next links and account-scoped preferences", async () => {
  render(<ReadText {...readContent} text={readTexts[1]} userId={7} />);
  expect(screen.getByRole("article")).toHaveTextContent(
    "Conteúdo privado de exemplo.",
  );
  expect(
    screen.getByRole("link", { name: "Anterior · Primeiro" }),
  ).toHaveAttribute("href", "/texts/1");
  expect(
    screen.getByRole("link", { name: "Próximo · Terceiro" }),
  ).toHaveAttribute("href", "/texts/3");
  expect(screen.getByRole("link", { name: "Voltar ao livro" })).toHaveAttribute(
    "href",
    "/books/memorias?group=1",
  );
  fireEvent.click(screen.getByRole("button", { name: "Copiar Markdown" }));
  await waitFor(() =>
    expect(clipboard).toHaveBeenCalledWith(readTexts[1].compiled_markdown),
  );
  const saved = localStorage.getItem(readingKey(7))!;
  expect(saved).toContain("/texts/2");
  expect(saved).not.toContain("Conteúdo privado de exemplo");
  expect(localStorage.getItem(readingKey(8))).toBeNull();
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Aumentar texto" }));
  expect(screen.getByRole("article")).toHaveAttribute("data-scale", "130");
  expect(localStorage.getItem(sizeKey(7))).toBe("130");
  await user.click(
    screen.getByRole("button", { name: "Restaurar tamanho do texto" }),
  );
  expect(screen.getByRole("article")).toHaveAttribute("data-scale", "125");
});
it("opens and closes the mobile table of contents", async () => {
  window.matchMedia = vi.fn(
    (query: string) =>
      ({
        matches: false,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }) as unknown as MediaQueryList,
  );
  render(<ReadText {...readContent} text={readTexts[1]} userId={7} />);
  expect(
    screen.queryByRole("navigation", { name: "Sumário do livro" }),
  ).not.toBeInTheDocument();
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Sumário" }));
  const toc = await screen.findByRole("navigation", {
    name: "Sumário do livro",
  });
  expect(within(toc).getByRole("link", { name: "Segundo" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await user.keyboard("{Escape}");
  await waitFor(() =>
    expect(
      screen.queryByRole("navigation", { name: "Sumário do livro" }),
    ).not.toBeInTheDocument(),
  );
});
it("keeps the document available when copying is denied", async () => {
  clipboard.mockRejectedValue(new Error("denied"));
  render(<ReadText {...readContent} text={readTexts[1]} userId={7} />);
  fireEvent.click(screen.getByRole("button", { name: "Copiar Markdown" }));
  expect(await screen.findByRole("status")).toHaveTextContent(
    "selecionar e copiar manualmente",
  );
  expect(screen.getByRole("article")).toHaveTextContent(
    "Conteúdo privado de exemplo.",
  );
});

it("favorites stay separate per account and survive reopening the library", async () => {
  const view = render(
    <ReadLibrary projects={[readProject]} collections={[]} userId={7} />,
  );
  const user = userEvent.setup();
  await user.click(
    screen.getByRole("button", { name: `Favoritar: ${readProject.title}` }),
  );
  expect(localStorage.getItem(favoritesKey(7))).toBe("[1]");
  expect(
    screen.getByRole("list", { name: "Livros favoritos" }),
  ).toBeInTheDocument();
  view.unmount();
  const other = render(
    <ReadLibrary projects={[readProject]} collections={[]} userId={8} />,
  );
  await act(async () => {});
  expect(
    screen.queryByRole("list", { name: "Livros favoritos" }),
  ).not.toBeInTheDocument();
  other.unmount();
  render(<ReadLibrary projects={[readProject]} collections={[]} userId={7} />);
  expect(
    await screen.findByRole("list", { name: "Livros favoritos" }),
  ).toBeInTheDocument();
});
it("copies an individual chapter on demand and refuses a mismatched book", async () => {
  render(<ReadBook {...readContent} userId={7} markdown="Livro completo" />);
  fireEvent.click(screen.getByRole("button", { name: "Copiar Segundo" }));
  await waitFor(() =>
    expect(clipboard).toHaveBeenCalledWith(readTexts[1].compiled_markdown),
  );
  expect(api.apiRequest.mock.calls[0][0]).toBe("/api/library/texts/2/");
  clipboard.mockClear();
  api.apiRequest.mockResolvedValue({ ...readTexts[1], project: 999 });
  fireEvent.click(screen.getByRole("button", { name: "Copiar Segundo" }));
  await waitFor(() =>
    expect(screen.getByRole("status")).toHaveTextContent(
      "Não foi possível copiar",
    ),
  );
  expect(clipboard).not.toHaveBeenCalled();
});
it("restores the account font preference and respects both limits", async () => {
  localStorage.setItem(sizeKey(7), "160");
  render(<ReadText {...readContent} text={readTexts[1]} userId={7} />);
  await waitFor(() =>
    expect(
      screen.getByRole("button", { name: "Aumentar texto" }),
    ).toBeDisabled(),
  );
  const decrease = screen.getByRole("button", { name: "Diminuir texto" });
  for (let i = 0; i < 15; i++) fireEvent.click(decrease);
  expect(decrease).toBeDisabled();
  expect(screen.getByRole("article")).toHaveAttribute("data-scale", "95");
  expect(localStorage.getItem(sizeKey(8))).toBeNull();
});

it("shows the logo and mode selector, keeping account actions in the popover", async () => {
  render(
    <AppFrame location={{ kind: "library", mode: "read" }}>
      <p>Leitura</p>
    </AppFrame>,
  );
  expect(
    screen.getByRole("link", { name: "books — biblioteca" }),
  ).toHaveAttribute("href", "/");
  expect(screen.getByRole("img", { name: "Wtree" })).toBeInTheDocument();
  expect(
    screen.getByRole("switch", { name: "Modo de leitura" }),
  ).toHaveAttribute("aria-checked", "true");
  expect(
    screen.getByRole("switch", { name: "Modo de leitura" }),
  ).toHaveAttribute("href", "/?mode=work");
  const user = userEvent.setup();
  await user.click(
    screen.getByRole("button", { name: "Opções do aplicativo" }),
  );
  const options = await screen.findByRole("dialog", {
    name: "Opções do aplicativo",
  });
  expect(
    within(options).getByRole("button", { name: "Sair" }),
  ).toBeInTheDocument();
  await user.keyboard("{Escape}");
  await waitFor(() =>
    expect(
      screen.queryByRole("dialog", { name: "Opções do aplicativo" }),
    ).not.toBeInTheDocument(),
  );
  expect(
    screen.getByRole("button", { name: "Opções do aplicativo" }),
  ).toHaveFocus();
});

it("copies the default version of a book directly from the library", async () => {
  api.apiRequest.mockResolvedValue({ markdown: "Livro compilado" });
  render(<ReadLibrary projects={[readProject]} collections={[]} userId={7} />);
  fireEvent.click(
    screen.getByRole("button", { name: `Copiar ${readProject.title}` }),
  );
  await waitFor(() =>
    expect(clipboard).toHaveBeenCalledWith("Livro compilado"),
  );
  expect(api.apiRequest.mock.calls[0][0]).toBe(
    `/api/library/groups/${readProject.default_group}/markdown/`,
  );
  expect(router.push).not.toHaveBeenCalled();
});
it("keeps filters when the panel closes and lets the user clear them", async () => {
  render(
    <ReadLibrary
      projects={[
        readProject,
        {
          ...readProject,
          id: 2,
          slug: "outro",
          title: "Outro livro",
          collection: null,
        },
      ]}
      collections={[
        {
          id: 3,
          slug: "biografias",
          title: "Biografias",
          description: "",
          position: 0,
        },
      ]}
      userId={7}
    />,
  );
  const user = userEvent.setup();
  const filter = screen.getByRole("button", { name: "Filtrar biblioteca" });
  await user.click(filter);
  await user.click(screen.getByRole("combobox", { name: "Coleção" }));
  await user.click(screen.getByRole("option", { name: "Sem coleção" }));

  expect(
    screen.queryByRole("link", { name: /Memórias/ }),
  ).not.toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: "Outro livro Autor" }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("searchbox", { name: "Buscar livro ou autor" }),
  ).toBeVisible();
  await user.click(filter);
  await waitFor(() =>
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument(),
  );
  expect(filter).toHaveAttribute("aria-expanded", "false");
  expect(screen.getByRole("link", { name: "Outro livro Autor" })).toBeVisible();
  await user.click(filter);
  expect(screen.getByRole("combobox", { name: "Coleção" })).toHaveTextContent(
    "Sem coleção",
  );
  await user.click(screen.getByRole("button", { name: "Limpar filtros" }));

  expect(screen.getByRole("link", { name: /Memórias/ })).toBeInTheDocument();
});
