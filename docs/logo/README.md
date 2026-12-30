# Logo do Planner

Cinco azulejos formam o P. O sexto lugar fica vazio para o ano que você ainda vai montar. A curva que atravessa quatro peças dá origem à abertura da letra. Preserve as juntas e o espaço livre no canto inferior direito.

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

Os SVG são os originais. A pasta `png/` tem versões prontas para onde SVG não entra. A versão monocromática bordô mantém o sufixo histórico `-plum` para preservar os caminhos existentes.

Use `app-icon.svg` quando a peça precisar de cantos arredondados. Escolha `app-icon-square.svg` para plataformas que já recortam o ícone e `app-icon-maskable.svg` para máscaras adaptativas.

No site, a logo é o componente `src/components/logo.tsx`, com os mesmos desenhos. Os ícones ficam em `src/app/` (`icon.svg`, `favicon.ico`, `apple-icon.png`).

## Espaço e tamanho

- Deixe em volta da logo um espaço livre do tamanho de um azulejo dela.
- Mínimo na tela de 28 px de altura para a assinatura horizontal e de 33 px para o símbolo. De 16 a 32 px, use `small-*`, que alarga as juntas e a abertura do P para a grade de pixels.
- Mínimo impresso: horizontal com 25 mm de largura, símbolo com 8 mm de altura.

## Cores

| Peça | Cor sobre marfim | RGB | Cor sobre bordô | RGB |
|---|---|---|---|---|
| Superior esquerda | Azul tinta `#304D73` | 48, 77, 115 | Porcelana `#A9C6E4` | 169, 198, 228 |
| Superior direita | Terracota `#B95438` | 185, 84, 56 | Goiaba `#E88F70` | 232, 143, 112 |
| Central esquerda | Porcelana `#A9C6E4` | 169, 198, 228 | Azul médio `#729BC5` | 114, 155, 197 |
| Central direita | Ocre `#D49A46` | 212, 154, 70 | Ocre `#D49A46` | 212, 154, 70 |
| Base e nome | Bordô `#621F32` | 98, 31, 50 | Marfim `#FFF9ED` | 255, 249, 237 |

Use a assinatura colorida sobre marfim ou branco e a versão clara sobre bordô ou preto. Em azul porcelana, use a monocromática bordô. Em azul tinta, aplique a branca. Na capa estampada, reserve uma placa lisa com a margem de proteção. Para impressão, confirme o perfil de cor e faça uma prova no papel escolhido.

## Tipografia

O nome é Josefin Slab 700. Ele já está em curvas nos arquivos, e o site não carrega essa fonte. O site usa Shrikhand nos títulos, Outfit nos textos e controles e Source Serif 4 nas citações e nos trechos literários. Todas têm licença OFL, que permite uso em logo.

## Evite

- Trocar as cores dos azulejos ou a ordem deles.
- Preencher o lugar vago.
- Esticar, girar, pôr sombra, contorno ou degradê.
- Digitar o nome em vez de usar o arquivo.
- Usar a versão colorida sobre foto. Prefira a branca ou a preta em uma área calma.
