# planner

Planner pessoal digital. O primeiro tipo de planner do sistema é o **Planner literário**, com dois cadernos:

- **Literatura Latino-Americana**: capa, sumário, lista "Livros que quero ler" e 8 temas com 62 livros indicados, onde você marca o que já leu e escreve suas notas.
- **Caligrafias do Leste Asiático**: apresentação, glossário, 7 eixos de leitura, 2026 em um olhar, metas, calendário mensal, semana, fichas de leitura e registro de leituras.

O conteúdo dos cadernos veio do canvas de design "Planner Literário" e fica em `src/planners/literario/content.json`.

## Rodando

Precisa do Node 24 ou mais novo (o banco usa o SQLite nativo do Node, `node:sqlite`).

```powershell
npm install
```

```powershell
npm run dev
```

Abra http://localhost:3000, crie uma conta e entre. Os dados ficam em `data/planner.db` (fora do Git). Para usar outro arquivo, defina `DATABASE_PATH`.

## Como funciona

- Login com e-mail e senha (hash `scrypt`), sessão em cookie `httpOnly` guardada no banco.
- Cada campo do planner (caixa de seleção, linha, nota) é salvo sozinho, com chave por usuário, planner e campo (tabela `entries`).
- Para adicionar um novo tipo de planner: crie a rota em `src/app/<tipo>`, inclua o id em `PLANNERS` (`src/lib/entries.ts`) e o card em `TIPOS` (`src/app/page.tsx`).

## Scripts

- `npm run dev`: servidor de desenvolvimento
- `npm run build`: build de produção
- `npm run lint`: ESLint
- `npm test`: autoteste do calendário
