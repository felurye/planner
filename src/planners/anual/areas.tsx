import { memo, type CSSProperties, type ReactNode } from "react";
import { YEARLY_NAME } from "./plan";

type Area = { name: string; question: string; color: string; background: string; motif: ReactNode };

/** Áreas sugeridas. `color` recebe texto branco; `background` é a base da estampa. Motivos desenhados em 92×92. */
export const AREAS: Record<string, Area> = {
  saude: {
    name: "Saúde e corpo", question: "Como quero me sentir no meu corpo?", color: "#24766F", background: "#CFE6D8",
    motif: (
      <>
        <path d="M46 84 V16" stroke="#24766F" strokeWidth="4" />
        <path d="M46 34 Q46 16 66 14 Q66 34 46 34 Z M46 70 Q46 52 66 50 Q66 70 46 70 Z" fill="#EE4A23" />
        <path d="M46 52 Q46 34 26 32 Q26 52 46 52 Z M46 84 Q46 68 26 66 Q26 84 46 84 Z" fill="#24766F" />
        <circle cx="46" cy="12" r="6" fill="#F3B33D" />
      </>
    ),
  },
  trabalho: {
    name: "Trabalho", question: "Que trabalho quero estar fazendo?", color: "#1F3F86", background: "#A8C3DC",
    motif: (
      <>
        <path d="M8 84 V66 H27 V50 H46 V34 H65 V18 H84 V84 Z" fill="#1F3F86" />
        <path d="M27 84 V72 H46 V56 H65 V40 H84 V84 Z" fill="#EE4A23" />
        <circle cx="24" cy="24" r="11" fill="#F6EFE2" />
      </>
    ),
  },
  estudos: {
    name: "Estudos e leitura", question: "O que quero aprender?", color: "#C23A13", background: "#F6CDA9",
    motif: (
      <>
        <path d="M46 74 Q28 60 8 66 V28 Q28 22 46 36 Q64 22 84 28 V66 Q64 60 46 74 Z" fill="#2E5CB0" />
        <path d="M46 66 Q32 54 16 57 V34 Q32 31 46 44 Q60 31 76 34 V57 Q60 54 46 66 Z" fill="#F6EFE2" />
        <path d="M46 36 V74" stroke="#2E5CB0" strokeWidth="4" />
        <circle cx="46" cy="18" r="7" fill="#EE4A23" />
      </>
    ),
  },
  dinheiro: {
    name: "Dinheiro", question: "Que tranquilidade quero ter?", color: "#2E6B45", background: "#F3B33D",
    motif: (
      <>
        <circle cx="28" cy="28" r="17" fill="#2E6B45" /><circle cx="28" cy="28" r="7" fill="#F6EFE2" />
        <circle cx="66" cy="64" r="17" fill="#2E6B45" /><circle cx="66" cy="64" r="7" fill="#F6EFE2" />
        <path d="M66 14 L78 28 L66 42 L54 28 Z M28 50 L40 64 L28 78 L16 64 Z" fill="#EE4A23" />
      </>
    ),
  },
  afetos: {
    name: "Família e afetos", question: "Com quem quero estar mais?", color: "#B5304C", background: "#D9D2EC",
    motif: (
      <>
        <path d="M32 52 L10 30 A12 12 0 0 1 32 18 A12 12 0 0 1 54 30 Z" fill="#E4566E" />
        <path d="M62 82 L42 62 A11 11 0 0 1 62 51 A11 11 0 0 1 82 62 Z" fill="#5A2A55" />
        <circle cx="72" cy="22" r="6" fill="#F3B33D" /><circle cx="20" cy="72" r="6" fill="#F3B33D" />
      </>
    ),
  },
  casa: {
    name: "Casa", question: "Como quero que minha casa receba?", color: "#8A4B12", background: "#F6DFA6",
    motif: (
      <>
        <path d="M18 44 H74 V82 H18 Z" fill="#F6EFE2" /><path d="M8 46 L46 14 L84 46 Z" fill="#EE4A23" />
        <path d="M38 82 V64 A8 8 0 0 1 54 64 V82 Z" fill="#24766F" />
        <circle cx="46" cy="34" r="5" fill="#F6DFA6" />
      </>
    ),
  },
  lazer: {
    name: "Viagens e lazer", question: "Para onde quero ir?", color: "#2E5CB0", background: "#F1E8D6",
    motif: (
      <>
        <path d="M44 12 V56 H14 Z" fill="#EE4A23" /><path d="M50 24 V56 H74 Z" fill="#F3B33D" />
        <path d="M10 60 H82 L70 76 H22 Z" fill="#2E5CB0" />
        <path d="M4 84 Q15 76 26 84 T48 84 T70 84 T92 84" stroke="#2E9A92" strokeWidth="4" fill="none" />
      </>
    ),
  },
  interior: {
    name: "Vida interior", question: "O que me traz paz?", color: "#5A2A55", background: "#E9B9C4",
    motif: (
      <>
        <path d="M54 14 A32 32 0 1 0 78 62 A26 26 0 1 1 54 14 Z" fill="#5A2A55" />
        <path d="M70 18 L74 28 L84 32 L74 36 L70 46 L66 36 L56 32 L66 28 Z" fill="#F6EFE2" />
        <circle cx="52" cy="50" r="4" fill="#EE4A23" />
      </>
    ),
  },
};

/** Todas as estampas que uma área pode vestir: as das áreas sugeridas e mais quatro. */
export const PATTERNS: Record<string, Pick<Area, "name" | "color" | "background" | "motif">> = {
  ...AREAS,
  sol: {
    name: "Sol", color: "#94470B", background: "#F9D98A",
    motif: (
      <>
        <path d="M46 6 L56 28 L80 22 L68 44 L86 60 L62 62 L58 86 L44 68 L22 80 L28 56 L6 46 L28 36 L22 14 L42 26 Z" fill="#EE4A23" />
        <circle cx="46" cy="46" r="15" fill="#F6EFE2" /><circle cx="46" cy="46" r="6" fill="#5A2A55" />
      </>
    ),
  },
  passaro: {
    name: "Pássaro", color: "#17697A", background: "#F1E8D6",
    motif: (
      <>
        <path d="M14 34 A26 26 0 0 1 66 34 L84 30 L68 46 A28 28 0 0 1 40 72 L8 80 L24 60 A26 26 0 0 1 14 34 Z" fill="#17697A" />
        <path d="M28 40 H58 A18 18 0 0 1 28 58 Z" fill="#F3B33D" /><circle cx="52" cy="26" r="5" fill="#F6EFE2" />
      </>
    ),
  },
  flor: {
    name: "Flor", color: "#A02C6B", background: "#CFE6D8",
    motif: (
      <>
        <circle cx="46" cy="22" r="16" fill="#E4566E" /><circle cx="46" cy="70" r="16" fill="#E4566E" />
        <circle cx="22" cy="46" r="16" fill="#A02C6B" /><circle cx="70" cy="46" r="16" fill="#A02C6B" />
        <circle cx="46" cy="46" r="11" fill="#F3B33D" />
      </>
    ),
  },
  onda: {
    name: "Onda", color: "#1E4F4B", background: "#BFDDE0",
    motif: (
      <>
        <path d="M0 30 Q23 6 46 30 T92 30 V46 Q69 22 46 46 T0 46 Z" fill="#2E9A92" />
        <path d="M0 66 Q23 42 46 66 T92 66 V82 Q69 58 46 82 T0 82 Z" fill="#1E4F4B" />
        <circle cx="70" cy="14" r="7" fill="#EE4A23" />
      </>
    ),
  },
};

const patternFor = (id: string) => PATTERNS[Object.hasOwn(PATTERNS, id) ? id : "saude"];

export const areaColors = (pattern: string) => {
  const { color, background } = patternFor(pattern);
  return { "--accent": color, "--brand": color, "--accent-soft": background } as CSSProperties;
};

/** Um azulejo só. */
export const Tile = memo(function Tile({ pattern }: { pattern: string }) {
  return (
    <svg className="tile" viewBox="0 0 92 92" aria-hidden="true">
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

const COVER = ["interior", "estudos", "saude", "casa", "afetos", "trabalho", "lazer", "dinheiro", "interior", "saude", "casa", "estudos"];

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
