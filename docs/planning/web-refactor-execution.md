# Execução da refatoração web

Sequência de trabalho para o [desenho da web](web-refactor-proposal.md).
O desenho é responsável por URLs, escopo, estado e comportamento; este documento
é responsável pela sequência de reorganização e sua verificação. Não registra
implementação concluída nem autoriza publicação.

A rodada atual continua em planejamento. Fechar o comportamento de histórico
indicado no desenho antes de implementar o estado de edição.

## Forma de execução

Reorganizar diretamente para os destinos finais. As frentes abaixo podem quebrar
a web temporariamente, conforme autorizado, e não são versões intermediárias
publicáveis. Atualizar os consumidores ao mover uma responsabilidade, removendo
as implementações substituídas sem wrappers de reexportação.

Preservar o trabalho já existente no checkout. A referência é o estado atual do
app, não apenas o último commit. A refatoração não envolve banco, segredos,
configuração de ambiente nem código dos aplicativos de referência.

## A. Contratos, navegação e API

| Origem | Destino / transformação |
| --- | --- |
| `features/library/types`, `import-types`, `source-types` | Contratos neutros em `types`, compartilhados pelas experiências e transportes |
| `features/read/paths`, `library/resource-location`, validação de retorno em auth e PWA | Política pura em `navigation/location`; sessão não depende de Read |
| `api/client` e helper `libraryRequest` | Preservar transporte e envelope de erro; expor operações tipadas por domínio |
| Endpoints montados em componentes/hooks | Operações nomeadas nos módulos de API responsáveis |
| `features/read/server` e `server/library` | Resolução autorizada comum dos recursos |
| Proxy library | Preservar segurança, arquivos e timeouts; extrair somente o que tiver responsabilidade real |

Não alterar o contrato Django para renomear arquivos da web. Resolução de
projeto/grupo/texto continua usando relações autorizadas. Não criar um segundo
cliente HTTP completo para cada modo.

**Aceite:** navegação e tipos não importam Work/Read; componentes não montam
endpoints; transportes browser e server-only não se misturam. Testes da política
de localização exercitam a matriz de recursos e capacidades definida no desenho.

## B. Estado remoto, hooks e contextos

- Instalar TanStack Query na implementação e configurar a instância por sessão.
- Distribuir os carregamentos de `LibraryShell` e `read/server` conforme a
  propriedade definida no desenho, usando dados iniciais sem duplicação acidental.
- Separar as responsabilidades de `useProjectEditor`: consultas, rascunho,
  ações de texto, operações de grupo e coordenação de saída.
- Reaproveitar os hooks existentes de fontes/importações e ajustar dependências
  para os módulos finais. Não reimplementar os processamentos do backend.
- Substituir caches manuais e eventos de refresh por reconciliação da camada
  remota; retirar o mecanismo anterior quando seus consumidores forem migrados.
- Implementar a política de saída num ponto comum, com links e comandos do app.
- Conectar sessão e painéis aos respectivos contextos, sem um provider global de
  todos os dados e estados.

**Aceite:** chaves distinguem conta e grupo; consultas atrasadas não trocam o
recurso atual; rascunho não é sobrescrito por refresh; criação confirmada conserva
seu ID mesmo se uma leitura posterior falhar. Salvar/descartar/cancelar e a decisão
sobre histórico cumprem o desenho, sem confirmações duplicadas.

## C. Rotas e composições

- Substituir as árvores por modo pela árvore de recursos aprovada.
- Fazer cada entrada resolver parâmetros e proteger dados antes do carregamento.
- Conectar as composições de biblioteca, livro e texto ao mesmo contexto semântico.
- Preservar grade de Work, lista de Read e ferramentas existentes nas suas
  apresentações responsáveis; não criar uma tela universal com muitas flags.
- Compor estado de filtros, cabeçalho e conteúdo na mesma coordenação, removendo
  o portal exclusivo do filtro de Read.
- Alimentar o switch com destino e capacidade da navegação comum, sem estado
  visual concorrente com a localização confirmada.
- Atualizar login, entrada PWA, links e preferências que referenciam recursos.

**Aceite:** URL direta, troca de modo, escolha de grupo e retorno de login
reproduzem o contexto definido. Read não ganha páginas de coleção ou textos
soltos. Seu filtro por coleção permanece disponível na biblioteca. Cabeçalho e
controles comuns conservam uma implementação; layouts e ferramentas dos modos
permanecem distintos.

## D. Remoção e fechamento

- Apagar rotas e módulos substituídos depois de atualizar seus consumidores.
- Remover imports, handlers, helpers, estilos e dependências sem uso.
- Ajustar as regras de importação para as fronteiras finais, evitando exceções
  por arquivo para sustentar o desenho anterior.
- Migrar os testes de comportamento para os contratos finais; remover testes
  exclusivos de mecanismos eliminados.
- Consolidar contratos duráveis nos documentos responsáveis. Enxugar os planos
  quando suas decisões forem incorporadas, sem transformá-los em diário.

**Aceite:** uma única política de localização, uma única API do produto e fontes
explícitas de estado. Sem árvores antigas de Work/Read ou código reservado para
uma futura limpeza sem finalidade aprovada.

## Validação do conjunto final

| Área | Verificação necessária |
| --- | --- |
| Navegação | Recursos, grupos, capacidades, URLs diretas e modo efetivo |
| Edição | Saída, criação, falhas de escrita/recarga e rascunhos |
| Dados | Concorrência, invalidação e isolamento por conta |
| Segurança | Guards de página, proxy, origem, login e retorno |
| Recursos atuais | Operações afetadas de livros, grupos, textos, fontes, EPUB e arquivos |
| PWA | Retomada válida e destino antigo ignorado conforme o desenho |
| Interface | Teclado, foco, nomes acessíveis e responsividade comum |
| Arquitetura | Sentido das importações, donos das regras e mecanismos antigos removidos |

Executar tipos, lint, testes pertinentes e build em `.next-codex`. Preservar e
executar `scripts/test_auth.py` com banco descartável. A validação visual continua
pelos prints do usuário. Falhas existentes precisam ser distinguidas de regressões;
contagem de testes e build não demonstram, sozinhos, qualidade arquitetural.

Commit, push, deploy e qualquer mudança de dados são ações separadas. A aceitação
de indisponibilidade temporária não autoriza publicar um estado parcial.
