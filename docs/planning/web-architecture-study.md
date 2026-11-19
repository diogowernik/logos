# Estudo da arquitetura web para a refatoração do Books

Referência para as próximas rodadas de planejamento. Este estudo distingue
práticas observadas, diagnóstico e hipóteses; não aprova uma nova arquitetura
nem autoriza implementação. Escopo: web de Holding, Clareia, KidsFinance
(`finkids`) e sua relação com o Books. A análise foi estática, com amostras de
código e documentação; não inclui auditoria integral ou validação em navegador.

## 1. A filosofia encontrada

A prática comum é definir uma fonte para cada decisão compartilhada, mantendo
as experiências específicas próximas de seu domínio. A ordem explícita do
Clareia ajuda a expressar isso: DRY, depois KISS, depois separações justificadas
por responsabilidades reais. Ter muitos arquivos ou nomes iguais não demonstra
boa arquitetura; conseguir localizar e mudar uma regra em um lugar demonstra.

Os projetos adotam organizações diferentes. Holding trabalha principalmente
por features; Clareia separa camadas explícitas; KidsFinance combina features,
hooks, adaptadores e registros de experiências. O princípio é transferível;
a árvore de pastas depende do produto.

Em todos, Django é responsável por autorização e fatos persistidos. A web usa
o proxy Next com credencial HttpOnly. Uma projeção visual não cria um segundo
modelo de negócio. Compartilhar fatos permite apresentações diferentes.

## 2. Holding: contexto, features e padrões de composição

### Evidências

- [Arquitetura](/Users/diogo/Development/holding/docs/architecture.md) separa
  rotas, features, estado remoto, tema e primitivas de UI.
- [Guia de interface](/Users/diogo/Development/holding/docs/frontend-ui-guide.md)
  manda extrair padrões de usos reais e distingue padrão visual de geometria
  específica da feature.
- [AppShell](/Users/diogo/Development/holding/web/src/components/shell/AppShell.tsx)
  deriva a carteira da rota. Ao escolher outra carteira, preserva a seção da
  URL quando ela está no contexto de uma carteira.
- [Navegação do extrato](/Users/diogo/Development/holding/web/src/features/statement/navigation.ts)
  resolve filtros a partir da URL, valida entradas e concentra a navegação.
- [Consultas comuns](/Users/diogo/Development/holding/web/src/features/shared/queries.ts)
  nomeiam recursos por carteira e, quando pertinente, moeda.
- [CollapsibleSection](/Users/diogo/Development/holding/web/src/components/ui/CollapsibleSection.tsx)
  reúne o comportamento repetido de recolhimento, cabeçalho, ações e conteúdo.

### O que aproveitar

Uma troca de contexto preserva a tarefa quando existe um equivalente. A URL
representa o recurso atual; preferências lembradas complementam essa informação.
Componentes de feature compõem primitivas com contratos estáveis. O tema é dono
da linguagem visual e não uma coleção de correções específicas para cada página.

Para o Books, isso aponta para manter livro, versão e texto na troca Work/Read,
e para usar o mesmo contrato de navegação no switch, nos links contextuais e na
retomada do aplicativo.

### Limites da referência

O shell do Holding ainda reúne responsabilidades de navegação, seleção,
preferências e apresentação. Ele é uma evidência funcional útil, não um modelo
para copiar integralmente. O uso de TanStack Query também não torna obrigatória
uma troca de biblioteca no Books: primeiro se define a propriedade do estado.

## 3. Clareia: fronteiras explícitas e decisões declaradas uma vez

### Evidências

- [Regras do projeto](/Users/diogo/Development/clareia/AGENTS.md) explicitam
  DRY → KISS → SOLID, proíbem abstrações preventivas, pastas vazias e divisões
  motivadas somente por tamanho.
- [Arquitetura da trilha](/Users/diogo/Development/clareia/docs/trail-architecture.md)
  distingue processo persistido, apresentação, configuração e orquestração.
- [ESLint](/Users/diogo/Development/clareia/web/eslint.config.mjs) impede certas
  dependências entre browser, servidor e entradas de rota.
- [Configuração da trilha](/Users/diogo/Development/clareia/web/src/config/trail.ts)
  declara em um lugar rótulos, agrupamentos e comportamentos visuais comuns.
- [TrailPage](/Users/diogo/Development/clareia/web/src/components/trail/TrailPage.tsx)
  compõe o contexto e a experiência. A entrada de rota resolve parâmetros.
- [Workspace de revisão](/Users/diogo/Development/clareia/web/src/components/trail/TrailDocumentReviewWorkspace.tsx)
  é reutilizado por documentos diferentes; cada documento fornece seu conteúdo
  e suas ações.

### O que aproveitar

Uma regra central possui nome e responsável identificáveis, e as dependências
importantes podem ser verificadas por ferramenta. Estado visual não vira fato
do domínio. Abrir um painel não conclui uma tarefa; mudar a apresentação não
altera o conteúdo persistido.

Para o Books: o modo escolhido não muda a identidade do livro nem a versão
padrão. Ler, recolher e ajustar fonte não editam textos. O cabeçalho consome o
contexto atual; não precisa redescobrir relações do domínio.

### Limites da referência

Clareia usa Pages Router e uma linguagem visual baseada em CSS/Tailwind. Seu
mapa de responsabilidades é útil ao Books, que continua com App Router,
TypeScript, MUI, Emotion e Geist. Não é necessário importar sua estrutura ou
suas classes. Uma configuração central deve declarar decisões conhecidas,
sem virar um motor genérico de telas.

## 4. KidsFinance: experiências distintas sobre os mesmos fatos

O repositório local é `/Users/diogo/Development/finkids`.

### Evidências

- [Regras de UX](/Users/diogo/Development/finkids/docs/UI_UX_GUIDELINES.md)
  orientam usar o layout compartilhado e o mesmo controller na prévia e no
  modo real, preservando as experiências aprovadas.
- A [rota da criança](/Users/diogo/Development/finkids/web/src/pages/child/[id].js)
  é uma entrada fina para uma feature.
- [ChildModePage](/Users/diogo/Development/finkids/web/src/features/child-mode/ChildModePage.js)
  e [ParentChildModePreviewPanel](/Users/diogo/Development/finkids/web/src/features/child-mode/ParentChildModePreviewPanel.js)
  carregam dados e usam o mesmo
  [ChildExperienceController](/Users/diogo/Development/finkids/web/src/features/child-mode/ChildExperienceController.js).
- Esse controller encaminha os dados aos layouts Infantil, Teen e Jovem Adulto;
  as interfaces continuam distintas.
- [Adaptadores de experiência](/Users/diogo/Development/finkids/web/src/api/adapters/experience.js)
  traduzem o contrato remoto para a configuração visual.
- [Chaves de consulta](/Users/diogo/Development/finkids/web/src/hooks/queryKeys.js)
  e [useChildExperience](/Users/diogo/Development/finkids/web/src/hooks/useChildExperience.js)
  identificam dados por família/criança e reconciliam atualizações com a API.
- [Registro dos módulos](/Users/diogo/Development/finkids/web/src/features/child-mode/moduleRegistry.js)
  e [testes arquiteturais](/Users/diogo/Development/finkids/web/tests/architecture/experience-registry.test.js)
  conectam identidades estáveis a apresentações e configurações válidas.

### O que aproveitar

Compartilhar coordenação e fatos não exige compartilhar o layout inteiro. Um
adaptador central pode oferecer dados consistentes a consumidores distintos.
Configuração, dados reais e recursos visuais têm papéis explícitos.

Para o Books: Work e Read podem consumir os mesmos livros, grupos e textos,
com seleção e navegação coerentes, sem transformar Read em um editor reduzido
nem Work em um leitor com ferramentas extras.

### Limites da referência

O controller tem um escopo concreto: escolher e alimentar as experiências. Isso
não justifica um controller único que também concentre todas as operações do
Books. A documentação do KidsFinance contém registros históricos e pontos que
não descrevem integralmente o runtime atual — por exemplo, menções antigas a
`age_range`, enquanto o código usa `experience_type`. O estudo considera o
código e os contratos vigentes quando há divergência.

## 5. Diagnóstico do Books

Há uma base aproveitável: dados compartilhados no Django, tipos definidos,
proxy privado, tema central, páginas protegidas e composição separada de Work e
Read. As falhas observadas estão na distribuição de responsabilidades e no
contrato entre os modos.

### 5.1 Troca de modo sem contexto

[WorkReadSwitch](/Users/diogo/Development/logos/web/src/components/WorkReadSwitch.tsx)
fixa os destinos em `/` e `/read`. Já
[ReadBook](/Users/diogo/Development/logos/web/src/features/read/ReadBook.tsx) e
[ReadText](/Users/diogo/Development/logos/web/src/features/read/ReadText.tsx)
montam links contextuais para Work. Existem, portanto, políticas diferentes
para a mesma intenção de mudar de modo. O problema relatado pelo usuário é
confirmado diretamente no código.

O switch também mantém uma seleção visual local além do modo recebido. A
refatoração deve definir a relação entre destino resolvido, navegação pendente,
cancelamento e modo efetivo, evitando uma seleção que anuncie outra tela antes
de a navegação se confirmar.

### 5.2 Conhecimento comum localizado em uma experiência

Tipos de livros, grupos e textos vivem em `features/library`, que também abriga
a implementação de Work. Read depende desse local. Por outro lado,
[server/auth](/Users/diogo/Development/logos/web/src/server/auth.ts) importa a
política de retorno de login de `features/read/paths`. A sessão comum passou a
depender de uma experiência específica. São indícios de fronteiras inadequadas,
não motivos para apenas renomear diretórios.

### 5.3 Estado e coordenação sobrepostos

[LibraryShell](/Users/diogo/Development/logos/web/src/features/library/LibraryShell.tsx)
coordena dados, cache local, seleção ativa e guarda de navegação.
[useProjectEditor](/Users/diogo/Development/logos/web/src/features/library/useProjectEditor.ts)
reúne carregamento, versão selecionada, edição, operações e proteção de saída.
Read possui seus próprios carregamentos e preferências. Essas escolhas podem
existir juntas, mas falta um contrato que separe recurso selecionado, estado
remoto, rascunho e estado de apresentação.

### 5.4 Cabeçalho compartilhado ainda não é navegação compartilhada

O cabeçalho e seus controles já têm implementação comum. Porém o filtro do Read
é conectado por um portal próprio da experiência, os controles do Work vêm de
outro shell, e o switch resolve seu destino isoladamente. Essa composição não
é errada por definição; é preciso justificar quem produz o contexto e as ações,
quem cuida do ciclo de vida e quem apenas apresenta. Adicionar mais slots sem
esse contrato continuaria acumulando exceções.

### 5.5 URLs e preferências com políticas distintas

O grupo do livro é representado por query em parte da navegação; textos resolvem
seu grupo por identidade; a retomada do PWA guarda somente caminhos.
[Política de PWA](/Users/diogo/Development/logos/web/src/components/pwa/navigation.ts)
e [paths de Read](/Users/diogo/Development/logos/web/src/features/read/paths.ts)
reconhecem rotas por regras próprias. A proposta deve decidir qual contexto é
compartilhável pela URL e qual é apenas preferência local, antes de unificar
construção, validação e retomada dos destinos.

## 6. Critérios para uma arquitetura amigável a humanos e agentes

| Pergunta de manutenção | Responsabilidade que deve ser localizável |
| --- | --- |
| Qual livro, versão e texto estão abertos? | Contexto semântico derivado da rota e dos dados autorizados |
| Para onde vai a troca de modo? | Política de navegação comum, consumida pelo switch e pelos outros links |
| Quem pode acessar os dados? | Django; páginas e proxy cumprem o contrato da sessão |
| Onde buscar e atualizar um livro/texto? | Contrato de dados comum, sem obrigar consumidores ao controller de edição |
| Onde está o rascunho? | Estado de edição do Work e uma política explícita para sair dele |
| O que o menu apresenta? | Composição comum alimentada pelo contexto e pelas capacidades do modo |
| Como se apresenta cada experiência? | Composições próprias de Work e Read |
| Onde muda a aparência de um controle repetido? | Tema ou primitiva compartilhada responsável |
| O que permanece neste dispositivo? | Preferências locais, identificadas por conta/recurso quando necessário |

Uma mudança comum deve ter um dono; diferenças legítimas devem ser explícitas.
Os nomes precisam indicar a tarefa e o domínio. Pastas seguem essas fronteiras,
sem camadas vazias, reexports de conveniência ou componentes universais. Linhas
de código e quantidade de arquivos não são critérios de qualidade isolados.

O caminho de dependências deve ser legível: entrada de rota → composição da
experiência → dados e comportamentos compartilhados. Servidor e browser mantêm
suas fronteiras. Código comum não depende de detalhes de uma experiência.

AGENTS deve fornecer regras curtas e apontar para um índice. Cada contrato tem
um documento responsável. Uma especificação em discussão não vira regra vigente.
As fronteiras relevantes devem ser verificáveis por lint ou testes pequenos;
comportamentos e acessibilidade importam mais que snapshots de marcação ou
contagens de arquivos. Os testes não precisam reproduzir literalmente cada
componente para que a arquitetura fique protegida.

## 7. Próximas rodadas de planejamento

### Rodada de navegação e estado

Fechar a matriz biblioteca/livro/texto × Work/Read. A hipótese já discutida é
preservar livro, grupo e texto na alternância. Ainda precisamos definir:

- tratamento de rascunho não salvo e conteúdo mostrado no Read após a troca;
- destino de criação sem texto salvo, inbox e recursos indisponíveis;
- seleção de grupo, filtros e comportamento de Voltar;
- o que URLs, retomada do PWA e preferências devem preservar.

### Rodada de arquitetura concreta

Comparar alternativas de URL e de fronteiras sem assumir uma reescrita. Entregar
um mapa pequeno de responsabilidades, árvore proposta, sentido das importações,
propriedade do estado e classificação do que será mantido, movido, consolidado
ou removido. Avaliar gestão de estado remoto pelo problema que resolve, sem
acrescentar dependência como requisito de organização.

### Rodada de execução

Definir uma sequência incremental, com critérios observáveis por etapa. Exemplos
que a proposta deve cobrir: trocar de modo sem perder o livro/grupo/texto;
cancelar saída sem perder rascunho nem alterar o modo visual; abrir uma URL direta
no contexto correto; manter autorização; apresentar os mesmos controles comuns
em ambos os modos e preservar as experiências visuais aprovadas.

A autorização atual cobre o estudo e o planejamento. Implementação, alterações
de dados, commit, push e deploy pertencem a pedidos próprios.
