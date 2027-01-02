<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/logo/horizontal-on-dark.svg">
  <img src="docs/logo/horizontal-color.svg" alt="Planner" height="72">
</picture>

Planner pessoal ilustrado, em português: vision board, metas e leituras em cadernos. Tudo o que você escreve fica em uma pasta sua.

**[Abrir o Planner](https://felurye.github.io/planner/)** · sem cadastro, no Chrome ou no Edge do computador e no Chrome do Android

[Manual da marca](docs/brand/manual.pdf) · [Logo](docs/logo/README.md) · [Azulejos](docs/brand/tiles) · [Estampas](docs/brand/patterns)

![Capas dos cadernos: Curadoria de Cabeceira, Latino-Americana, Planner 2027, Leste Asiático e Minhas leituras](public/share.jpg)

## Os cadernos

**Planner anual**
- Vision board com várias fotos por área, do aparelho ou por link, inclusive do Pinterest. Você escolhe as áreas, os nomes e as estampas.
- Metas com plano de ação: passos diários, semanais, mensais, trimestrais ou únicos.
- Rotina para marcar os passos das metas, hábitos e registros (o que só se conta, como um remédio), e panorama do ano.
- Diário com o humor de cada dia, em 28 emoções ilustradas, um texto livre, uma colagem com fotos, stickers recortados, faixas e carimbos, e o painel de cores da semana, do mês e do ano.
- Na virada, as áreas e as metas que continuam vão para o ano seguinte, que abre em dezembro.

**Planner literário**
- *Minhas leituras*: os livros que você quer ler e os que já leu, com notas e capa de cada um. Reúne também o que foi marcado como lido nos outros cadernos.
- *Latino-Americana*: 8 temas e 62 livros indicados.
- *Leste Asiático*: 7 temas e 59 livros indicados, com o glossário da capa.
- *Curadoria de Cabeceira*: 17 temas e 158 livros, com um autor para cada estado do Brasil.
- Nos cadernos de indicações, você marca o que leu e escreve notas por tema.

Latino-Americana e Leste Asiático são baseados nos planners literários da TAG.

## Seus dados

O navegador lê e grava direto na pasta que você escolher:

- `planner.json` guarda os textos e as marcações.
- `fotos/` guarda as fotos do vision board e do diário e as capas dos livros, reduzidas a 1000 px. Remover ou trocar uma foto ou capa apaga o arquivo daqui.

**Capas dos livros:** o botão "Buscar capa" envia o título e a autoria do livro para a Apple e a Open Library, e só quando você clica.

**Fotos por link:** em "Usar link", no vision board ou no diário, o link vai para o site da imagem (ou para o Pinterest, se for um pin). Se o site bloquear, vai também para o [wsrv.nl](https://wsrv.nl), que busca a imagem. A foto fica salva na sua pasta. Fora isso e a busca de capas, o app não manda nada para fora.

**Em mais de um aparelho:** ponha a pasta no Dropbox, Google Drive ou OneDrive, com o app da nuvem instalado em cada um. O app junta as mudanças campo a campo, inclusive as cópias de conflito que a nuvem criar.

**Com senha:** ela é opcional e fica em "Meus dados". Textos e fotos passam a ser cifrados. Se você esquecer a senha, não há como recuperar.

**No celular:** funciona no Chrome do Android. No iPhone e no iPad, ainda não: o app depende da [File System Access API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API), e o Safari não deixa um site abrir uma pasta.

## Rodar no seu computador

Precisa do Node 24 ou mais novo.

```powershell
npm install
```

```powershell
npm run dev
```

Abra http://localhost:3000 e escolha uma pasta.

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Gera o site estático em `out/` |
| `npm run lint` | ESLint |
| `npm test` | Testes do plano de ação, das leituras, da busca de capas, das fotos por link, da fila de gravação e da pasta com senha |
| `npm run export -- <pasta>` | Leva os dados da versão antiga (`data/planner.db`) para uma pasta, sem alterar o banco |

## Código

Next.js com exportação estática, React e TypeScript, sem servidor.

| Onde | O que tem |
|---|---|
| `src/lib/vault.ts` | Arquivo, senha e junção das mudanças |
| `src/components/vault.tsx` | Abertura da pasta e aviso de gravação |
| `src/components/store.tsx` | Leitura e gravação dos campos nas telas |
| `src/lib/covers.ts` | Busca de capas na Apple e na Open Library |
| `src/lib/photo-link.ts` | Fotos por link, inclusive de pins do Pinterest |
| `src/planners/anual/` | Regras do planner anual |
| `src/planners/literario/content.json` | Temas, livros e glossário |
| `src/planners/literario/index.ts` | Cadernos de indicações e regras de "Minhas leituras" |
| `src/components/notebook.tsx` | Partes das páginas dos cadernos de indicações |
| `src/app/(app)/` | Páginas dos planners |

**Para criar outro tipo de planner:**
1. Crie a rota em `src/app/(app)/<tipo>`, com `<PlannerStore planner="<tipo>">` no layout.
2. Inclua os cadernos dele no painel, em `src/components/dashboard.tsx`.
3. Inclua o link na barra lateral, em `src/components/sidebar.tsx`.

Mais detalhes: [planner anual](docs/planejamento-anual.md), [logo](docs/logo/README.md) e [convenções do código](AGENTS.md).

## Publicação

Cada push na `main` roda lint, testes e build, e publica no GitHub Pages ([pages.yml](.github/workflows/pages.yml)). Os anos disponíveis, de 2025 a 2050, saem da lista em `src/app/(app)/anual/[year]/layout.tsx`.

## Licença

Código sob licença [MIT](LICENSE). As fontes têm licença [OFL](src/app/fonts/OFL.txt).
