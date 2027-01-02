# Planner

Site estático (Next.js, `output: "export"`) que lê e grava em uma pasta da pessoa, no computador ou no Android. Não há servidor, conta nem banco. O que o app faz e como rodar está no [README](README.md); as regras do planner anual, em [docs/planejamento-anual.md](docs/planejamento-anual.md).

## Antes de terminar

Rode `npm run lint`, `npm test` e `npm run build`. O workflow roda os três a cada push na `main` e publica o site.

## Não quebre os dados de quem já usa

Estes nomes estão gravados na pasta e no navegador das pessoas. Mudar um deles faz o app não achar o que foi salvo:

- O formato do `planner.json` (`planner`, `campos`, `cifra`, `dados`) e a pasta `fotos/`.
- Os nomes dos planners (`anual`, `literario`), todas as chaves de campo (`2027.meta.<id>.titulo`, `2027.rotina.ids`, `2027.registro.<id>.d<data>.<id>`, `2027.dia.<data>.humor`, `2027.dia.<data>.texto`, `2027.dia.<data>.pecas`, `2027.peca.<id>.lugar`, `latino.<tema>.lido.<livro>`, `curadoria.<tema>.notas`, `leituras.<id>.notas`) e os ids de áreas, estampas, ritmos, emoções, molduras, estilos de texto (`faixa`, `palavra`), temas e livros.
- O banco `planner` do IndexedDB, onde fica a pasta escolhida.
- As chaves `planner.apagar.<id>` do localStorage: fotos removidas que ainda faltam sair da pasta.

Por isso eles continuam em português, mesmo com o código em inglês. Não os traduza.

## Convenções

- Identificadores, arquivos, classes, ids e variáveis de CSS em inglês. Textos da tela, comentários e endereços das páginas em português.
- Nada de chamadas a serviços de fora: as fontes ficam em `src/app/fonts/`. As únicas exceções são a busca de capas (`src/lib/covers.ts`) e as fotos por link (`src/lib/photo-link.ts`), que só rodam quando a pessoa clica e avisam o que enviam.
- Toda rota precisa existir no build. O que a pessoa cria vai na query: `/anual/2027/metas/meta?id=…`.
- O site é publicado em `/planner`. Use `<Link>`, que já põe esse prefixo; fora dele, use `process.env.BASE_PATH`.
- Para mostrar dados, use `useField`, `useSelection` ou `useYearData`, com o menor recorte possível. `useStore().get` não atualiza a tela: é para eventos.
- Todo livro de `content.json` segue o tipo `BookInfo` (`src/planners/literario/index.ts`): `title`, `author`, `country` (de onde vem quem escreveu) e `year` (primeira publicação); `state` só no tema por estado. As chaves ficam em inglês e os valores em português. Para mostrar país e ano, use `placeAndYear`.
- Páginas dos cadernos de indicações: monte com `src/components/notebook.tsx`. Título, texto e tamanhos são iguais em todos; cada caderno só escolhe `--ink` e `--accent` em `globals.css`. A capa do tema sai dos dados: `iconSvg` e `color`, com o fundo do ícone em cor bem diferente da capa.
- `shortcut:` em um comentário marca um limite conhecido e quando resolvê-lo.
- Ícones: `lucide-react`, importados um a um. A logo vem de `src/components/logo.tsx`; regras de uso em [docs/logo](docs/logo/README.md).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
