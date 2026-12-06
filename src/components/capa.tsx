import { capas } from "@/planners/literario";

/** Capa desenhada no canvas (620×860), escalada para caber na largura disponível. */
export function Capa({ caderno }: { caderno: keyof typeof capas }) {
  return (
    <div className="capa">
      <div className="capa-inner" dangerouslySetInnerHTML={{ __html: capas[caderno] }} />
    </div>
  );
}

/** SVG decorativo vindo do conteúdo estático do canvas. */
export function Svg({ markup, className }: { markup: string; className?: string }) {
  return <div className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: markup }} />;
}
