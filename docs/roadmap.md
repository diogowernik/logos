# Pendências

Esta lista orienta próximas decisões, sem impor etapas ou ordem de implementação.
Concluir ou abandonar um item exige removê-lo; não converter a lista em histórico.

## Recursos ainda sem implementação completa

- Snackbar compartilhado e filtros da Biblioteca.
- Capa própria e ordenação dos livros nas coleções, mantendo capa e nome por item.
- Gestão de arquivos: upload, copiar endereço e excluir; associação das imagens
  relativas nos Markdown importados.
- Recuperação de jobs interrompidos; processamento assíncrono quando necessário.
- Validação com EPUBCheck e avaliação de compatibilidade Kindle.
- Enviar ao Kindle: remetente transacional `books@wtr.ee` por API HTTPS, sem
  caixa de entrada ou servidor SMTP próprio. Manter credencial somente no
  backend, enviar o EPUB existente ao endereço Kindle configurado pelo usuário
  e não aceitar destinatário arbitrário. A interface deve informar envio,
  sucesso e falha sem bloquear o restante do livro.

## Direções a avaliar pelo uso

- Estudo e laterais redimensionáveis.
- Opções de idioma e tratamento de conteúdo especializado.
- Áudio e links de vídeo no livro, considerados para MVP3.

## Próximos MVPs de leitura

- `/kindle`: experiência leve para o navegador do Kindle físico, aproveitando
  a proposta do legado, com pouco JavaScript. Não exigir EPUB.js; validar no aparelho.
- Leitor EPUB em página inteira no Read, reutilizando o motor do modal e
  oferecendo as versões disponíveis do livro.
- Preferências de tema para leitura, conforme o uso.
- Download para leitura offline no Read, com atualização dos arquivos e
  armazenamento privado definidos.

As experiências compartilham livros e backend com Trabalho; não duplicar projetos
nem grupos para atender cada dispositivo. A ordem dos MVPs segue o uso.

Ajustes de layout seguem o uso real e o padrão do app; não são um projeto de
estilos por página.
