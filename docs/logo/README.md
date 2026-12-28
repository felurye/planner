# Logo do Planner

Um P de azulejos, com um lugar ainda vago na parede: o ano que você ainda vai montar.

![Prancha da logo](prancha.png)

## Qual arquivo usar

| Situação | Arquivo |
|---|---|
| Uso geral, fundo claro | `horizontal-color.svg` |
| Fundo escuro | `horizontal-on-dark.svg` |
| Espaço quadrado ou estreito | `stacked-*.svg` |
| O nome já aparece por perto | `symbol-*.svg` |
| Até 32 px | `small-*.svg` |
| Uma cor só (carimbo, bordado, impressão) | `*-black.svg`, `*-plum.svg`, `*-white.svg` |
| Ícone de aplicativo | `app-icon*.svg` |

Os SVG são os originais; `png/` tem versões prontas para onde SVG não entra. O nome já está em curvas: não precisa da fonte.

No site, a logo é o componente `src/components/logo.tsx`, com os mesmos desenhos. Os ícones ficam em `src/app/` (`icon.svg`, `favicon.ico`, `apple-icon.png`).

## Espaço e tamanho

- Deixe em volta da logo um espaço livre do tamanho de um azulejo dela.
- Mínimo na tela: horizontal com 28 px de altura, símbolo com 33 px. Abaixo disso, use `small-*`, que vai até 16 px.
- Mínimo impresso: horizontal com 25 mm de largura, símbolo com 8 mm de altura.

## Cores

| Cor | Fundo claro | Fundo escuro | RGB (claro) | CMYK aproximado |
|---|---|---|---|---|
| Ameixa / creme | `#5A2A55` | `#F6EFE2` | 90, 42, 85 | 0, 53, 6, 65 |
| Azul | `#2E5CB0` | `#A8C3DC` | 46, 92, 176 | 74, 48, 0, 31 |
| Laranja | `#EE4A23` | `#EE4A23` | 238, 74, 35 | 0, 69, 85, 7 |
| Verde | `#24766F` | `#2E9A92` | 36, 118, 111 | 69, 0, 6, 54 |
| Amarelo | `#F3B33D` | `#F3B33D` | 243, 179, 61 | 0, 26, 75, 5 |

Fundos aprovados: branco, papel `#FBF6EC`, ameixa escura `#3E2440` e preto. Sobre outras cores, use uma versão de uma cor só. O CMYK foi calculado, sem prova de impressão: confira com a gráfica.

## Tipografia

O nome é Josefin Slab 700. Ele já está em curvas nos arquivos, e o site não carrega essa fonte. Nos textos do site, títulos e corpo em Source Serif 4 e botões em Outfit. Todas têm licença OFL, que permite uso em logo.

## Evite

- Trocar as cores dos azulejos ou a ordem deles.
- Preencher o lugar vago.
- Esticar, girar, pôr sombra, contorno ou degradê.
- Digitar o nome em vez de usar o arquivo.
- Usar a versão colorida sobre foto: prefira a branca ou a preta em uma área calma.
