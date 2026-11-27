# Publicações do sindicato

O Payload CMS reúne conteúdo de vários sites. A listagem, os parâmetros gerados no build e a leitura de uma publicação filtram pelo site configurado e pelo status publicado. A página de uma publicação usa também o slug da rota e limita a consulta a um resultado. Quando o site ou a publicação estiver ausente, o Next.js usa a página de conteúdo indisponível.

A listagem em /publicacoes carrega até 100 publicações recentes. A busca do cabeçalho abre essa página com a consulta no parâmetro q. A lista aplica o termo ao título, ignorando acentos e maiúsculas, e preserva os filtros de categoria e a paginação. A leitura da consulta ocorre dentro de Suspense. O restante da página pode ser pré-renderizado e os dados do CMS usam o perfil de cache days.

O webhook do CMS está em app/api/revalidate. A coleção posts invalida a tag de publicações e os caminhos associados, incluindo o detalhe quando chega um slug. A configuração do webhook usa uma credencial compartilhada entre o Payload e o frontend.

## Verificar localmente

- Use um Payload de desenvolvimento com publicações de dois sites. Confirme que a listagem e o acesso por slug retornam só conteúdo publicado do site configurado.
- Digite no cabeçalho um título sem acentos. Confirme o termo no campo da lista e compare os resultados com a consulta sem filtro.
- Navegue na paginação pelo teclado e confirme a página atual. Altere a busca ou a categoria e confira a volta à primeira página.
