import { covers, notebooks, type NotebookId } from "@/planners/literario";

/** Capa desenhada no canvas (620×860), escalada para caber na largura disponível. */
export function Cover({ notebook }: { notebook: NotebookId }) {
  return (
    <div className="cover" role="img" aria-label={`Capa: ${notebooks[notebook].name}`}>
      <div className="cover-inner" dangerouslySetInnerHTML={{ __html: covers[notebook] }} />
    </div>
  );
}

/** SVG decorativo vindo do conteúdo estático do canvas. */
export function Svg({ markup, className }: { markup: string; className?: string }) {
  return <div className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: markup }} />;
}

const SPINES = [
  [44, 150, "#B95438"], [38, 180, "#253F67"], [60, 128, "#D49A46"], [42, 168, "#55998B"], [52, 140, "#E8B9BD"], [36, 176, "#A23F29"],
  [58, 156, "#A9C6E4"], [40, 134, "#FFF9ED"], [48, 172, "#28675E"], [44, 146, "#EDC6A3"],
] as const;

/** Uma prateleira de lombadas, começando em outra cor a cada linha. */
function Shelf({ y, start }: { y: number; start: number }) {
  const spines = [...SPINES.slice(start), ...SPINES.slice(0, start)];
  return (
    <>
      {spines.map(([w, h, color], i) => {
        const left = spines.slice(0, i).reduce((x, [width]) => x + width + 4, 60);
        return <g key={color}><rect x={left} y={y - h} width={w} height={h} fill={color} /><path d={`M${left} ${y - h + 20} h${w} M${left} ${y - 22} h${w}`} stroke="#621F32" strokeWidth="5" /></g>;
      })}
      <rect x="36" y={y} width="548" height="16" fill="#D49A46" />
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
