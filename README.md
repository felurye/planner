# planner

Planner pessoal digital. O primeiro tipo de planner do sistema é o **Planner literário**, com dois cadernos:

- **Literatura Latino-Americana**: capa, sumário e 8 temas com 62 livros indicados, onde você marca o que já leu e escreve suas notas.
- **Caligrafias do Leste Asiático**: apresentação, glossário da capa e 7 eixos com livros indicados e notas de leitura.

Os dois são baseados nos planners literários da TAG.

O segundo é o **Planner anual** (Almanaque): abertura do ano, vision board com várias fotos por área (áreas personalizáveis, board inteiro ou uma área por vez), metas com plano de ação (passos diários, semanais, mensais, trimestrais ou únicos), semana para marcar e panorama do ano. Desenho, regras de progresso e design system em [docs/planejamento-anual.md](docs/planejamento-anual.md).

O conteúdo dos cadernos literários veio do canvas de design "Planner Literário" e fica em `src/planners/literario/content.json`.

## Rodando

Precisa do Node 24 ou mais novo (o banco usa o SQLite nativo do Node, `node:sqlite`).

```powershell
npm install
```

```powershell
npm run dev
```

Abra http://localhost:3000, crie uma conta e entre. A página inicial (`/`) é pública; seus planners ficam em `/painel`. Os dados ficam em `data/planner.db` (fora do Git). Para usar outro arquivo, defina `DATABASE_PATH`.

## Como funciona

- Login com e-mail e senha (hash `scrypt`), sessão em cookie `httpOnly` guardada no banco.
- Cada campo do planner (caixa de seleção, linha, nota) é salvo sozinho, com chave por usuário, planner e campo (tabela `entries`). As imagens do vision board ficam na tabela `images`.
- Para adicionar um novo tipo de planner: crie a rota em `src/app/(app)/<tipo>`, inclua o id em `PLANNERS` (`src/lib/entries.ts`) e os cadernos dele no painel (`src/app/(app)/painel/page.tsx`) e o link na barra lateral (`src/components/lateral.tsx`).

## Scripts

- `npm run dev`: servidor de desenvolvimento
- `npm run build`: build de produção
- `npm run lint`: ESLint
- `npm test`: autoteste do plano de ação
