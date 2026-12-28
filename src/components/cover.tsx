import { covers } from "@/planners/literario";

const NAMES = { latino: "Latino-Americana", leste: "Leste Asiático" };

/** Capa desenhada no canvas (620×860), escalada para caber na largura disponível. */
export function Cover({ notebook }: { notebook: keyof typeof covers }) {
  return (
    <div className="cover" role="img" aria-label={`Capa: ${NAMES[notebook]}`}>
      <div className="cover-inner" dangerouslySetInnerHTML={{ __html: covers[notebook] }} />
    </div>
  );
}

/** SVG decorativo vindo do conteúdo estático do canvas. */
export function Svg({ markup, className }: { markup: string; className?: string }) {
  return <div className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: markup }} />;
}

const SPINES = [
  [44, 150, "#EE4A23"], [38, 180, "#1F3F86"], [60, 128, "#F3B33D"], [42, 168, "#2E9A92"], [52, 140, "#E9B9C4"], [36, 176, "#C23A13"],
  [58, 156, "#A8C3DC"], [40, 134, "#F6EFE2"], [48, 172, "#24766F"], [44, 146, "#F6CDA9"],
] as const;

/** Uma prateleira de lombadas, começando em outra cor a cada linha. */
function Shelf({ y, start }: { y: number; start: number }) {
  const spines = [...SPINES.slice(start), ...SPINES.slice(0, start)];
  return (
    <>
      {spines.map(([w, h, color], i) => {
        const left = spines.slice(0, i).reduce((x, [width]) => x + width + 4, 60);
        return <g key={color}><rect x={left} y={y - h} width={w} height={h} fill={color} /><path d={`M${left} ${y - h + 20} h${w} M${left} ${y - 22} h${w}`} stroke="#5A2A55" strokeWidth="5" /></g>;
      })}
      <rect x="36" y={y} width="548" height="16" fill="#F3B33D" />
    </>
  );
}

/** Capa de Minhas leituras: a mesma moldura do planner anual, com uma estante no lugar dos azulejos. */
export function ReadingsCover() {
  return (
    <div className="cover" role="img" aria-label="Capa: Minhas leituras">
      <div className="cover-inner cover-readings">
        <svg viewBox="0 0 620 860" aria-hidden="true">
          <Shelf y={236} start={0} /><Shelf y={620} start={3} /><Shelf y={820} start={6} />
        </svg>
        <div className="cover-plate"><strong>Minhas leituras</strong></div>
      </div>
    </div>
  );
}
