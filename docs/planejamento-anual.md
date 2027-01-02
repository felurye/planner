# Planner anual

Terceiro caderno do sistema: sonhar o ano, transformar em metas e acompanhar.

## Fluxo

1. **Abertura** (`/anual/2027`): palavra do ano, como quero me sentir, o que deixo para trás.
2. **Vision board**: cada área reúne várias cenas (foto, frase ou as duas). "Virar meta" cria a meta já ligada à cena.
   - `/visao`: o board inteiro, montado em colagem com todas as áreas.
   - `/visao/area?id=<área>`: uma área aberta, para pôr fotos (várias de uma vez, ou por link), escrever e virar meta. No board e na área, cada cena tem lápis (trocar a foto, escolher o ponto que o corte preserva, frase, área) e lixeira.
   - `/visao/areas`: escolher as áreas do ano, renomear, trocar estampa e criar novas. Área desmarcada sai do board e guarda as cenas.
3. **Metas** (`/metas`): lista do ano. Cada meta (`/metas/meta?id=<id>`) tem o porquê e o **plano de ação**: passos com ritmo diário, semanal, mensal, trimestral ou único.
4. **Rotina** (`/semana`): onde se marca o que foi feito, com filtro por origem. O endereço continua o antigo para não quebrar links.
   - Passos do vision board e das metas: a mesma marcação aparece na meta.
   - Hábitos: têm ritmo, mas não pertencem a uma meta nem contam no progresso dela.
   - Registros: sem ritmo nem esperado, só quantas vezes e quando (um remédio, uma dor de cabeça).
   - `/semana/acompanhar`: criar, ajustar e remover hábitos e registros.
5. **Diário** (`/diario`): como foi cada dia, por semana, mês ou ano.
   - `/diario/dia?data=<data>`: até três emoções, a primeira pinta o dia, e um texto livre. "Como foi hoje?" aparece também no painel inicial.
   - **Colagem** do dia (`src/components/collage.tsx`): fotos, stickers, faixas, palavras e carimbos, que se arrastam, giram e mudam de tamanho. Tudo também se faz por teclado e botões.
   - Um sticker guarda só o contorno (`src/planners/anual/pieces.ts`); a foto continua inteira e em JPG, o único formato que a senha reconhece.
   - No mês, a célula mostra a primeira foto do dia, com o humor no canto.
   - São 28 emoções em 7 famílias (`src/planners/anual/emotions.ts`), cada família com cor e forma próprias. O resumo conta em quantos dias cada uma apareceu, sem dar nota ao período.
   - Dia que ainda não chegou não abre.
6. **Panorama** (`/panorama`): progresso por meta e por mês, comparado com o ritmo esperado até hoje, e as cores do ano. A partir de dezembro, abre com o fechamento do ano.
7. **Virada**: o ano seguinte só aparece em dezembro (`plannerYears`), ou antes se já tiver algo escrito. Na abertura do ano seguinte, a pessoa traz as áreas, as metas, os hábitos e os registros que continuam. Os passos vêm sem marcações nem prazos.

## Referências open source

| Projeto | O que inspirou |
|---|---|
| [Mindful Milestones](https://github.com/ggar46/mindfulmilestones) | A meta nasce de uma imagem do board, e a ligação continua visível |
| [bises/goal-tracker](https://github.com/bises/goal-tracker) (MIT) | Progresso das partes sobe para a meta |
| [Loop Habit Tracker](https://github.com/iSoron/uhabits) (GPL-3.0) | "X vezes por semana" em vez de só diário; falhar um dia não zera nada |
| [Neohabit](https://github.com/Vsein/Neohabit) (AGPL-3.0) | Mapa de calor para ver o ano |

Só as ideias foram aproveitadas; nenhum código foi copiado.

## Regras do progresso

- Cada passo tem N marcações por período. Total = N × períodos entre "a partir de" e "até", dentro do ano.
- **Esperado até hoje** conta só períodos já encerrados: a semana em curso nunca aparece como atraso.
- Progresso da meta = média dos passos. "Meta cumprida" vale 100%.
- No panorama, cada período entra no mês em que termina.
- Cada ritmo guarda as próprias marcações: trocar o ritmo de um passo avisa, oferece desfazer e não apaga nada.
- Remover cena, meta, passo ou área apaga na hora os textos do `planner.json` e a foto de `fotos/`. Por 10 segundos dá para desfazer, e a foto volta para a pasta.

## Dados

Em `planner.json`, planner `anual`, uma chave por campo: `<ano>.areas` (vazia = as oito sugeridas), `<ano>.area.<id>.nome`, `<ano>.visao.<id>.frase`, `<ano>.meta.<id>.titulo`, `<ano>.acao.<id>.ritmo`, `<ano>.acao.<id>.<período>.<n>`. Um hábito é uma `acao` listada em `<ano>.rotina.ids`, com `estampa`. Um registro fica em `<ano>.registro.ids`, com `<ano>.registro.<id>.titulo` e `.estampa`; cada vez é um campo `<ano>.registro.<id>.d<data>.<id>`, com a hora ou `1`. Um dia do diário fica em `<ano>.dia.<data>.humor` (ids das emoções separados por vírgula), `.texto` e `.pecas` (ids da de baixo à de cima). Uma peça fica em `<ano>.peca.<id>`: `.lugar` ("x y largura giro", em % da folha e graus), `.imagem` com `.moldura` ou `.recorte` ("1000,altura x,y x,y…"), `.carimbo`, ou `.estilo` e `.texto`. As imagens ficam em `fotos/<id>.jpg`, na mesma pasta.

## Design system

Estilos em `src/app/(app)/anual/anual.css`; áreas e estampas em `src/planners/anual/areas.tsx`. A página inicial e o painel (`src/components/dashboard.tsx`) usam os mesmos tokens, em `src/app/home.css`.

- **Herdado dos cadernos literários:** spread de duas páginas, capa 620×860 em grade de azulejos 3×4, página de estampa com placa de título, papel quadriculado, linhas e caixas de marcar.
- **Próprio:** tinta bordô `#621F32`, abas de índice coloridas e azulejos que se preenchem conforme o mês avança.
- **Tipos:** Shrikhand (títulos), Outfit (textos, rótulos e números) e Source Serif 4 (citações e trechos literários).
- **Tokens:** `--ink`, `--paper`, `--rule`, `--brand`, `--accent` (cor forte da área, com texto branco) e `--accent-soft` (fundo claro da interface, que pode diferir da estampa).

| Área | `--accent` | `--accent-soft` | Motivo |
|---|---|---|---|
| Saúde e corpo | `#285E54` | `#A9C6E4` | ramo |
| Trabalho | `#304D73` | `#A9C6E4` | degraus |
| Estudos e leitura | `#993F2B` | `#FFF9ED` | livro |
| Dinheiro | `#285E54` | `#E9BE71` | sementes |
| Família e afetos | `#8D3046` | `#E9B9C4` | corações |
| Casa | `#993F2B` | `#F3CFB6` | casa |
| Viagens e lazer | `#304D73` | `#A9C6E4` | barco |
| Vida interior | `#621F32` | `#E9B9C4` | lua |

Quatro estampas extras para áreas próprias: sol, pássaro, flor e onda.
