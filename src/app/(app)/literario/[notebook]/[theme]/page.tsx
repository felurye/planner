import Link from "next/link";
import { notFound } from "next/navigation";
import { ThemeSpread } from "@/components/notebook";
import { Page, TurnLink } from "@/components/page-turn";
import { notebooks, isNotebook } from "@/planners/literario";

export function generateStaticParams() {
  return Object.entries(notebooks).flatMap(([notebook, c]) => c.themes.map((t) => ({ notebook, theme: t.id })));
}

export async function generateMetadata({ params }: PageProps<"/literario/[notebook]/[theme]">) {
  const { notebook, theme } = await params;
  return { title: isNotebook(notebook) ? notebooks[notebook].themes.find((t) => t.id === theme)?.title : undefined };
}

export default async function Theme({ params }: PageProps<"/literario/[notebook]/[theme]">) {
  const { notebook, theme } = await params;
  if (!isNotebook(notebook)) notFound();
  const { themes } = notebooks[notebook];
  const i = themes.findIndex((t) => t.id === theme);
  if (i < 0) notFound();
  const prev = themes[i - 1];
  const next = themes[i + 1];

  return (
    <main className={`reading ${notebook}`}>
      <Page side="stack">
        <div className="notebook">
          <ThemeSpread notebook={notebook} theme={themes[i]} position={`Tema ${i + 1} de ${themes.length}`} />
          <nav className="pager" aria-label="Outras páginas do caderno">
            {prev && <TurnLink back href={`/literario/${notebook}/${prev.id}`}>Anterior: {prev.title}</TurnLink>}
            <Link href={`/literario/${notebook}`}>Todos os temas</Link>
            {next && <TurnLink href={`/literario/${notebook}/${next.id}`}>Próximo: {next.title}</TurnLink>}
          </nav>
        </div>
      </Page>
    </main>
  );
}
