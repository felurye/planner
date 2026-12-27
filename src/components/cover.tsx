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
