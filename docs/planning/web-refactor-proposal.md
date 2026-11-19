# Proposta de refatoração da web do Books

Desenho de refatoração baseado no [estudo das referências](web-architecture-study.md).
URLs comuns, organização por responsabilidades e TanStack Query foram aceitos
na rodada de planejamento. Read permanece restrito aos livros; endereços antigos
serão removidos sem redirecionamentos. Detalhes ainda pendentes estão identificados.
A sequência está no [plano de execução](web-refactor-execution.md). Esta rodada
continua sendo planejamento, sem início da implementação.

## 1. Objetivo e decisões confirmadas

Reorganizar diretamente para uma arquitetura final legível, sem manter a versão
atual ao lado da nova nem criar adaptadores de compatibilidade como estratégia de
migração. O usuário aceita indisponibilidade temporária durante a implementação.
Isso não autoriza perda de conteúdo, alterações de banco ou descarte de trabalho.

Confirmado:

- Work e Read são experiências distintas sobre os mesmos livros, grupos e textos.
- A navegação comum deve preservar o recurso e a versão na troca de modo.
- Read é o modo padrão quando não há contexto anterior explícito.
- Ao sair do Work com alterações não salvas, perguntar: salvar, descartar ou cancelar.
- A organização deve explicitar contextos, hooks e API; componentes não montam endpoints.
- Uma árvore comum de URLs representa os recursos, com `mode=work` para Trabalho.
- TanStack Query será responsável pelo estado remoto compartilhado.
- Read inclui biblioteca de livros, livro e textos de livro; textos soltos e
  navegação de coleção continuam exclusivos do Work nesta refatoração. O filtro
  por coleção na biblioteca Read permanece; isso não cria uma tela de coleção.
- Endereços antigos substituídos serão removidos, sem redireções ou aliases.
- MUI, Emotion e Geist continuam sendo a base visual. O cabeçalho comum usa o azul
  escuro e se adapta por largura: ícones no mobile, ícones e texto no desktop.
- A refatoração deve aproveitar comportamento existente, reorganizando ou removendo
  implementações concorrentes, sem impor etapas intermediárias utilizáveis.

## 2. Modelo central: recurso, modo e apresentação

A identidade navegável possui duas dimensões: recurso selecionado e modo. O
recurso pode ser biblioteca, coleção, livro ou texto. O livro pode ter um grupo
selecionado; o grupo de um texto salvo é determinado pela relação no Django.

Trocar de modo muda a apresentação. Não muda projeto, grupo padrão, conteúdo,
ordem dos textos ou qualquer autorização. O menu recebe um contexto já resolvido.
Não deve buscar textos nem descobrir qual livro contém um texto.

Para implementar isso, propor um contrato tipado de localização, com alternativas
explícitas por tipo de recurso. Evitar um objeto de dezenas de campos opcionais
que permita representar um texto sem identidade ou um grupo de outro livro.
O contexto resolvido diferencia recurso conhecido, carregando, indisponível e
criação ainda sem identidade persistida.

## 3. Proposta de navegação e URLs

### Recomendação

Usar uma árvore de recursos comum aos dois modos, com `mode=work` para Trabalho.
A ausência de modo significa Read. Não manter duas árvores paralelas, uma por modo.

| Contexto | Read | Work |
| --- | --- | --- |
| Biblioteca | `/` | `/?mode=work` |
| Coleção | Indisponível neste escopo | `/collections/<slug>?mode=work` |
| Livro, grupo padrão | `/books/<slug>` | `/books/<slug>?mode=work` |
| Livro, grupo selecionado | `/books/<slug>?group=<id>` | `/books/<slug>?group=<id>&mode=work` |
| Texto salvo em livro | `/texts/<id>` | `/texts/<id>?mode=work` |
| Texto solto salvo | Indisponível neste escopo | `/texts/<id>?mode=work` |
| Criar texto em um livro | Não possui texto salvo para ler | `/books/<slug>/texts/new?group=<id>&mode=work` |
| Criar texto solto | Não possui texto salvo para ler | `/texts/new?mode=work` |

O texto usa seu ID estável. Seu livro e grupo são resolvidos e autorizados a partir
desse texto; não dependem de um slug duplicado no endereço. O texto interno da
inbox é identificado como texto solto e continua exclusivo do Work. A coleção
não ganha uma apresentação Read nesta refatoração.

A troca de modo de um livro usa o grupo efetivamente selecionado, mesmo se ele foi
aberto inicialmente pelo padrão. Selecionar um grupo atualiza a localização e não
altera `default_group`. Uma URL direta reproduz o mesmo contexto após refresh.

Construção, validação e transformação dos destinos ficam na política comum de
navegação. Componentes usam intenções como abrir livro, abrir texto ou mudar modo;
não espalham concatenação de URLs ou regex. O retorno do login e a retomada do PWA
usam essa mesma política com listas explícitas de parâmetros permitidos.

### Por que esta alternativa

Um recurso continua sendo o mesmo recurso ao trocar de modo. Uma única entrada de
texto evita que Work e Read resolvam sua identidade por mecanismos concorrentes.
O recurso fica legível no endereço e o modo pode ser compartilhado por um link.

Não é uma exigência do Next. Manter prefixos de modo também seria possível com um
resolver comum, mas conservaria duas árvores e mais pontos de manutenção sem uma
necessidade de produto identificada até aqui.

### Retomada e entradas antigas

- Entrada normal sem modo explícito: Read.
- URL explícita: respeitar o modo do link.
- PWA com contexto válido salvo: retomar recurso, modo e grupo permitido.
- Preferência inválida ou recurso sem acesso: apresentar o estado correspondente;
  a retomada opcional pode voltar à biblioteca sem revelar conteúdo privado.
- Não manter um segundo parser de URLs só para o PWA.

Decisão: remover as famílias substituídas (`/read/...`, `/projects/...` e aliases
legados), sem redireções. Caminhos que pertencem à estrutura final, como `/` e
`/texts/<id>`, continuam existindo com a nova semântica; não são aliases.

Destinos antigos armazenados no PWA não serão convertidos por um parser de
compatibilidade: um destino inválido é ignorado e a abertura retorna à biblioteca
Read. Preferências sem mudança de significado, como fonte e favoritos por ID,
podem conservar suas chaves. Não apagar dados de domínio nem storage alheio.

## 4. Contrato de edição e saída

Read mostra o conteúdo salvo. O rascunho pertence à edição do Work e não é uma
segunda cópia dos dados remotos.

| Situação | Comportamento proposto |
| --- | --- |
| Texto salvo sem alterações | Alternar modo no mesmo texto |
| Livro aberto | Alternar mantendo livro e grupo efetivo |
| Texto com alterações: salvar | Salvar; após confirmação da escrita, abrir o mesmo texto no destino |
| Texto com alterações: descartar | Restaurar a base salva e efetivar o destino solicitado |
| Texto com alterações: cancelar | Permanecer no Work, com texto, rascunho e modo inalterados |
| Salvamento falhou | Preservar rascunho, mostrar erro e permanecer no Work |
| Salvamento confirmou, recarga falhou | Não apresentar a escrita como falha nem permitir criação duplicada por retry |
| Novo texto: salvar | Criar uma vez e usar o ID retornado para resolver o destino |
| Novo texto de livro: descartar | Se o destino era Read, abrir o livro no grupo atual |
| Operação incompatível em andamento | Não permitir navegação que abandone ou duplique a operação; informar estado |

A intenção de navegação precisa sobreviver enquanto o diálogo está aberto. O
switch deriva o modo efetivo da localização confirmada, sem um segundo booleano
que anuncia a troca antes de ela acontecer.

Em textos soltos, coleções e criação de texto solto, Read está indisponível: o
switch mantém Work e explica a limitação. Não altera a URL nem manda o usuário
para outro recurso. Durante carregamento do contexto, não adivinhar o destino.

A proteção deve ser uma única política usada por links internos, comandos de
navegação, troca de grupo e switch. O Next instalado documenta `Link.onNavigate`
para bloqueio compartilhado por contexto. Navegação programática passa pelo mesmo
ponto; não repetir confirmações em cada botão nem depender de um listener global
de todos os cliques como única proteção.

Refresh e saída da página usam o aviso nativo permitido pelo navegador. A cobertura
de Voltar/Avançar precisa ser validada com as capacidades reais do App Router:
`onNavigate` sozinho não comprova bloqueio do histórico. Fechar esse caso sem
introduzir remendos de `history` ou prometer uma proteção não verificada é um
critério de desenho, não uma tarefa a deixar para o final.

## 5. Propriedade do estado

| Estado | Fonte / responsável proposto |
| --- | --- |
| Usuário e acesso | Django; contexto de sessão contém somente a representação autorizada |
| Modo, recurso e grupo selecionado | Localização normalizada da URL e relações autorizadas |
| Livro, grupo, textos, arquivos e jobs | API; camada única de consultas e operações |
| Título e corpo em edição | Hook de edição, com base salva e estado dirty explícitos |
| Diálogo de saída e destino pendente | Contexto/política comum de navegação |
| Painéis abertos do Work | Contexto de layout do Work |
| Busca e filtro da biblioteca | Hook de filtros da tela, fornecido ao cabeçalho e à lista |
| Favoritos, fonte e posição de leitura | Preferências por conta e recurso neste dispositivo |
| Instalação | Provider PWA existente, com sua responsabilidade preservada |

A proposta não cria um contexto global que concentre tudo. Contexto serve para
coordenação compartilhada com consumidores reais. Hooks de dados não copiam o
mesmo recurso para contextos e estados locais concorrentes.

### Estado remoto

Decisão: usar TanStack Query, como Holding e KidsFinance, para consultas, mutações
e reconciliação. A necessidade concreta é coordenar recursos comuns entre
biblioteca, editor e leitor, substituindo caches manuais e refreshs por eventos
globais. A dependência será acrescentada na implementação, não nesta rodada.

As chaves identificam conta, recurso e grupo quando pertinente. Trocar de grupo
não reaproveita o conteúdo de outro; trocar de conta ou sair não revela cache da
sessão anterior. Mutações usam a resposta confirmada e invalidam os recursos
afetados, sem transformar uma falha posterior de consulta em falha de escrita.
Rascunhos continuam separados do cache remoto.

O carregamento server-side continua possível e apropriado nas rotas protegidas.
Uma política comum define como usar dados iniciais sem buscar o mesmo conteúdo
duas vezes por acidente. Não criar um cache próprio em paralelo à biblioteca.

## 6. Estrutura proposta

A árvore ilustra fronteiras e arquivos com usos concretos. Não é uma instrução
para criar pastas vazias ou um arquivo por função. Nomes finais serão conferidos
no mapeamento de migração.

```text
web/src/
  app/                         entradas Next, layouts de acesso e proxies
    (app)/                     uma área autenticada para os dois modos
      page.tsx                 biblioteca
      books/[slug]/            livro e criação de texto no livro
      texts/[id]/              texto salvo
      texts/new/               criação de texto solto
      collections/[slug]/      coleção
    api/                       somente adaptadores HTTP do Next
    login/
    pwa/

  api/                         interface tipada para a API do produto
    client.ts                  transporte HTTP do browser
    auth.ts
    books.ts
    groups.ts
    texts.ts
    collections.ts
    files.ts
    sources.ts
    imports.ts
    endpoints.ts               caminhos internos, sem React ou credenciais

  server/                      código server-only
    django.ts                  transporte autenticado Next → Django
    auth.ts                    sessão e guards
    library.ts                 resolução autorizada das entradas
    proxy.ts                   encaminhamento HTTP quando necessário

  types/
    library.ts                 contratos comuns de livro, grupo e texto
    sources.ts
    imports.ts

  navigation/
    location.ts                tipos, parse, construção de URL e troca de modo
    AppLink.tsx                links internos sujeitos à política de saída

  context/
    SessionContext.tsx         identidade da sessão consumida pela web
    NavigationContext.tsx      localização e coordenação da saída pendente
    WorkLayoutContext.tsx      abertura e coordenação dos painéis do Work

  hooks/
    books/                     consultas e operações de livros/grupos
    texts/                     consulta, edição e operações de textos
    sources/                   fontes Markdown, EPUB e importação
    useLibraryFilters.ts
    useReadingProgress.ts
    useReadingPreferences.ts
    useClipboard.ts

  components/
    app/                       cabeçalho, switch, menu, composição comum
    library/                   apresentação da biblioteca por modo
    books/                     telas/composições do livro por modo
    texts/                     editor, leitura e sumário
    sources/                   upload, prévias e processamento
    files/                     arquivos, capas e saídas
    ui/                        primitivas com reutilização comprovada
    icons/
    pwa/                       componentes/providers PWA existentes

  theme/
    index.ts                   tema comum e tokens da identidade
    components.ts              defaults MUI
    header.ts                  composição e padrões do cabeçalho
    work.ts                    geometria específica do Work
    read.ts                    geometria e conteúdo de leitura
    ...                        módulos especializados que continuarem necessários
```

Esta proposta adota a organização por responsabilidades que o usuário prefere,
com subdivisões de domínio onde já há complexidade. Não acrescenta uma pasta
`features` com uma segunda cópia de `hooks`, `context`, `api` e `components`.
`components/books` e `components/texts` mantêm a coesão das apresentações de cada
domínio, em vez de espalhá-las numa pasta plana.

### Contextos necessários, sem duplicações

- `SessionContext` evita propagar o ID da conta por todos os componentes que usam
  preferências; não substitui guards de página nem autorização do Django.
- `NavigationContext` coordena localização e saída; não armazena o catálogo de livros.
- `WorkLayoutContext` cuida de painéis; não decide o destino do switch nem busca textos.
- Um `BookContext` só entra se a composição demonstrar necessidade além das
  assinaturas comuns de consulta. Não é criado apenas porque existe um livro.

## 7. API encapsulada e sentido das dependências

As chamadas existentes ao proxy e os contratos do Django são aproveitados. Não
é preciso alterar o backend porque a web passa a chamar um Project de livro.

A superfície proposta oferece operações nomeadas, como obter livro, carregar
conteúdo de grupo, salvar texto, mover texto ou gerar EPUB. Hooks chamam essas
operações; telas recebem dados e callbacks. Componentes não recebem um helper
genérico de strings que apenas desloca a montagem do endpoint para outro lugar.

`api/endpoints.ts` concentra a definição dos caminhos quando houver consumo real
pelos dois transportes. `api/client.ts` usa HTTP same-origin; `server/django.ts`
acrescenta o token exclusivamente no servidor. Código de browser não importa
transporte server-only. O BFF não ganha regra de autorização ou domínio.

A URL pública da chamada Next continua existindo na rede. O encapsulamento impede
que a apresentação conheça endpoints e mantém origem privada/credenciais no
servidor; não pretende esconder do navegador a requisição que ele mesmo faz.

Direção das dependências:

```text
app (entrada)
  → composição da tela
    → hooks / contextos de coordenação
      → API tipada
        → transporte browser → proxy Next → Django

rota protegida → server-only → Django

apresentação → UI / tema
navegação pura e tipos comuns → não dependem de Work, Read ou React
```

Importações proibidas podem ser verificadas por lint, no espírito do Clareia:
componentes não importam servidor ou entradas de rota; código comum de sessão e
navegação não importa a implementação de um modo; operações HTTP do produto não
ficam espalhadas por componentes. As regras devem refletir o desenho aprovado,
sem impedir usos legítimos nem virar uma lista de exceções por arquivo.

## 8. Cabeçalho sem conexão indireta de ações

Manter a experiência aprovada e uma implementação comum do cabeçalho. A tela de
biblioteca compõe seu hook de filtros, as ações do cabeçalho e a apresentação da
lista. A composição do livro/texto fornece suas ações de contexto pelo mesmo
contrato explícito. Isso permite remover o portal exclusivo do filtro de Read.

Work preserva seus painéis e suas operações. Read preserva a leitura leve. O
cabeçalho não é dono desses estados: apresenta o que a composição informa.
Diferenças ficam declaradas no recurso/modo; não surgem como CSS de página ou
registro de elementos DOM a partir de componentes distantes.

A composição comum pode aparecer em entradas distintas. DRY significa uma única
implementação e um contrato previsível, não exigir que toda árvore React exista
num layout global incapaz de receber o contexto de seus filhos.

## 9. Mapeamento do código existente

| Hoje | Direção proposta |
| --- | --- |
| Tipos em `features/library` | `types` comuns, sem dependência de Work |
| `libraryRequest(path, method, data)` usado pelas telas | Operações tipadas de `api`, consumidas pelos hooks |
| `useProjectEditor` | Separar consultas, edição, ações de texto/grupo e saída pelas responsabilidades reais |
| `LibraryShell` | Separar dados remotos, navegação e layout de painéis |
| Carregamentos e preferências dentro de `ReadLibrary`, `ReadBook`, `ReadText` | Hooks comuns de domínio e hooks específicos de apresentação |
| `read/server`, `server/library` e paths por modo | Resolução autorizada e política comum de recursos |
| `AppNavigationHeader`, switch e controles | Preservar a composição útil e retirar resolução própria de destinos |
| `ReadHeaderSlot` / portal do filtro | Remover ao compor cabeçalho e tela sob a mesma coordenação |
| Proteções por `guardRef`, confirmação local e captura de clique | Uma política de saída usada por todas as entradas de navegação |
| Eventos globais de refresh | Reconciliação do estado remoto pela camada definida |
| Primitivas MUI, Markdown, importação e leitor EPUB | Preservar capacidades; mover ou separar somente onde houver mudança de responsabilidade |

Não manter arquivos antigos como wrappers de reexportação depois de mover seus
consumidores. Não conservar dois parsers, duas APIs ou duas fontes de estado
para viabilizar uma sequência de commits. As referências dos imports e os testes
acompanham a estrutura final.

## 10. Execução direta e critérios de aceite

A sequência, o mapeamento das frentes e a validação estão no
[plano de execução](web-refactor-execution.md). As responsabilidades e os
contratos de comportamento pertencem a este desenho; não devem ser redefinidos
no plano ou por conveniência durante a implementação.

A execução vai para a estrutura final e pode interromper a web durante a
reorganização. Isso não exige manter módulos de compatibilidade nem libera
alterar dados, publicar ou transportar banco.

## 11. Fechamento técnico

URLs, fronteiras, estado remoto e limites de Read estão definidos acima. A última
escolha de comportamento em discussão é Voltar/Avançar: preservar o rascunho em
memória no contexto autenticado ou exigir também um diálogo de bloqueio no
histórico. A escolha será registrada no plano de execução antes de implementar.
Não assumir que `Link.onNavigate` intercepta ações do histórico.

Alterar tabelas, transportar banco, trocar infraestrutura e publicar não faz parte
desta proposta. Código, dados e ambiente não foram modificados nesta rodada.
