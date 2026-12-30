import { memo, type CSSProperties, type ReactNode } from "react";
import { YEARLY_NAME } from "./plan";

type Area = { name: string; question: string; color: string; background: string; soft?: string; motif: ReactNode };

/** Áreas sugeridas. `color` recebe texto branco; `background` é a base da estampa. Motivos desenhados em 92×92. */
export const AREAS: Record<string, Area> = {
  saude: {
    name: "Saúde e corpo", question: "Como quero me sentir no meu corpo?", color: "#285E54", background: "#A9C6E4",
    motif: (
      <>
        <path d="M45 85Q39 57 47 23Q47 60 51 84Z M42 70Q13 71 8 43Q37 42 42 70Z M49 53Q49 21 83 21Q80 48 49 53Z" fill="#285E54" />
        <path d="M42 43Q13 39 16 13Q42 17 42 43Z M52 77Q56 53 83 55Q77 78 52 77Z" fill="#FFF9ED" />
        <circle cx="51" cy="15" r="8" fill="#B95438" />
      </>
    ),
  },
  trabalho: {
    name: "Trabalho", question: "Que trabalho quero estar fazendo?", color: "#304D73", background: "#304D73", soft: "#A9C6E4",
    motif: (
      <>
        <circle cx="24" cy="25" r="14" fill="#E9BE71" />
        <path d="M8 81L9 62L28 61L27 46L46 45L47 30L65 31L66 13L84 11V81Z" fill="#FFF9ED" />
        <path d="M29 81L28 68L48 67L47 52L65 51L66 37L84 35V81Z" fill="#B95438" />
        <path d="M50 81V72L69 71V58L84 56V81Z" fill="#A9C6E4" />
      </>
    ),
  },
  estudos: {
    name: "Estudos e leitura", question: "O que quero aprender?", color: "#993F2B", background: "#FFF9ED",
    motif: (
      <>
        <path d="M6 31Q29 27 46 36Q63 28 86 31L85 77Q64 72 46 82Q25 71 7 77Z" fill="#304D73" />
        <path d="M12 19Q28 18 44 33L44 74Q31 62 13 63Z" fill="#A9C6E4" />
        <path d="M80 19Q64 18 48 33L48 74Q61 62 79 63Z" fill="#B95438" />
        <path d="M46 6L50 14L58 17L50 20L46 28L42 20L34 17L42 14Z" fill="#621F32" />
      </>
    ),
  },
  dinheiro: {
    name: "Dinheiro", question: "Que tranquilidade quero ter?", color: "#285E54", background: "#E9BE71",
    motif: (
      <>
        <path d="M44 84Q9 73 8 31Q44 33 44 84Z M48 60Q47 13 84 8Q83 50 48 60Z" fill="#285E54" />
        <path d="M39 76Q32 54 16 40Q24 63 39 76Z M53 51Q69 44 76 18Q58 32 53 51Z" fill="#FFF9ED" />
        <circle cx="27" cy="17" r="9" fill="#B95438" /><circle cx="67" cy="72" r="11" fill="#621F32" />
      </>
    ),
  },
  afetos: {
    name: "Família e afetos", question: "Com quem quero estar mais?", color: "#8D3046", background: "#E9B9C4",
    motif: (
      <>
        <path d="M29 50C-12 20 14 -3 29 18C46 -3 69 23 29 50Z" fill="#621F32" />
        <path d="M63 85C23 55 49 32 63 53C80 32 103 58 63 85Z" fill="#B95438" />
        <path d="M72 9L76 18L85 22L76 26L72 35L68 26L59 22L68 18Z" fill="#FFF9ED" />
        <circle cx="20" cy="72" r="8" fill="#FFF9ED" />
      </>
    ),
  },
  casa: {
    name: "Casa", question: "Como quero que minha casa receba?", color: "#993F2B", background: "#F3CFB6",
    motif: (
      <>
        <path d="M17 38H75L74 82L18 81Z" fill="#FFF9ED" />
        <path d="M6 45Q25 25 45 9Q66 24 86 44Q47 47 6 45Z" fill="#B95438" />
        <path d="M35 82V64C35 47 57 48 57 64L58 82Z" fill="#304D73" />
        <circle cx="46" cy="31" r="6" fill="#E9BE71" />
      </>
    ),
  },
  lazer: {
    name: "Viagens e lazer", question: "Para onde quero ir?", color: "#304D73", background: "#A9C6E4",
    motif: (
      <>
        <path d="M44 7Q28 24 12 49L44 50Z" fill="#B95438" />
        <path d="M50 20Q64 28 78 50L49 49Z" fill="#FFF9ED" />
        <path d="M7 55Q43 58 85 55Q79 68 67 72H25Q13 68 7 55Z" fill="#304D73" />
        <path d="M6 80Q20 71 35 78T62 78Q75 72 86 79Q76 77 68 82Q52 90 34 83Q19 78 6 84Z" fill="#285E54" />
      </>
    ),
  },
  interior: {
    name: "Vida interior", question: "O que me traz paz?", color: "#621F32", background: "#E9B9C4",
    motif: (
      <>
        <path d="M56 12A35 35 0 1 0 82 64A29 29 0 0 1 56 12Z" fill="#621F32" />
        <path d="M73 17L77 28L88 32L77 36L73 47L69 36L58 32L69 28Z" fill="#FFF9ED" />
        <circle cx="54" cy="51" r="4.5" fill="#B95438" />
      </>
    ),
  },
};

/** Todas as estampas que uma área pode vestir: as das áreas sugeridas e mais quatro. */
export const PATTERNS: Record<string, Omit<Area, "question">> = {
  ...AREAS,
  sol: {
    name: "Sol", color: "#993F2B", background: "#FFF9ED",
    motif: (
      <>
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} transform={`rotate(${30 * i} 46 46)`} d="M40 26C46 17 39 13 48 4C45 15 53 16 51 26Z" fill="#B95438" />
        ))}
        <circle cx="46" cy="46" r="17" fill="#E9BE71" />
        <circle cx="46" cy="46" r="8" fill="#621F32" />
      </>
    ),
  },
  passaro: {
    name: "Pássaro", color: "#304D73", background: "#E9BE71",
    motif: (
      <>
        <path d="M70 25L87 28L70 37Z" fill="#B95438" />
        <path d="M6 81L24 56Q38 51 40 31C42 5 73 5 73 31Q72 69 36 69Z" fill="#304D73" />
        <path d="M54 54Q17 65 8 20Q38 22 54 54Z" fill="#FFF9ED" />
        <circle cx="60" cy="25" r="4" fill="#FFF9ED" />
      </>
    ),
  },
  flor: {
    name: "Flor", color: "#621F32", background: "#621F32", soft: "#E9B9C4",
    motif: (
      <>
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} transform={`rotate(${60 * i} 46 46)`} d="M46 40C25 22 36 4 48 6C62 9 60 23 46 40Z" fill={i % 2 ? "#E9B9C4" : "#A9C6E4"} />
        ))}
        <circle cx="46" cy="46" r="9" fill="#E9BE71" />
      </>
    ),
  },
  onda: {
    name: "Onda", color: "#285E54", background: "#B9D4C7",
    motif: (
      <>
        <circle cx="67" cy="19" r="11" fill="#B95438" />
        <path d="M7 43C31 42 23 8 51 15C41 21 42 46 63 40Q74 35 86 40C67 60 45 53 34 42Q20 54 7 43Z" fill="#304D73" />
        <path d="M7 58Q24 46 43 56T85 50Q73 76 46 65T7 67Z" fill="#FFF9ED" />
        <path d="M7 75Q24 63 43 73T85 67Q73 93 46 82T7 84Z" fill="#285E54" />
      </>
    ),
  },
};

const patternFor = (id: string) => PATTERNS[Object.hasOwn(PATTERNS, id) ? id : "saude"];

export const areaColors = (pattern: string) => {
  const { color, background, soft } = patternFor(pattern);
  return { "--accent": color, "--brand": color, "--accent-soft": soft ?? background } as CSSProperties;
};

/** Um azulejo só. */
export const Tile = memo(function Tile({ pattern }: { pattern: string }) {
  return (
    <svg className="tile" viewBox="0 0 92 92" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="92" height="92" fill={patternFor(pattern).background} />
      {patternFor(pattern).motif}
    </svg>
  );
});

/** O azulejo repetido, cobrindo todo o espaço do pai. */
export function Pattern({ pattern }: { pattern: string }) {
  const id = `pattern-${pattern}`;
  return (
    <svg className="pattern-fill" aria-hidden="true">
      <defs>
        <pattern id={id} width="92" height="92" patternUnits="userSpaceOnUse">{patternFor(pattern).motif}</pattern>
      </defs>
      <rect width="100%" height="100%" fill={patternFor(pattern).background} />
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

// A mesma cor de fundo não se repete nas peças vizinhas, nem nas diagonais.
const COVER = [
  "interior", "saude", "sol",
  "trabalho", "dinheiro", "onda",
  "estudos", "afetos", "casa",
  "passaro", "flor", "lazer",
];

/** Capa 620×860 com 12 azulejos, um por mês, na mesma grade dos cadernos literários. */
export function YearlyCover({ year }: { year: string }) {
  return (
    <div className="cover">
      <div className="cover-inner cover-yearly">
        {COVER.map((a, i) => <Tile key={i} pattern={a} />)}
        <div className="cover-plate">
          <strong>{YEARLY_NAME}</strong>
          <span>{year}</span>
        </div>
      </div>
    </div>
  );
}
