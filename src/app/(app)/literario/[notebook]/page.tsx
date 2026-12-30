import { notFound } from "next/navigation";
import { Cover } from "@/components/cover";
import { Glossary, Quote, ThemeList } from "@/components/notebook";
import { notebooks, isNotebook } from "@/planners/literario";

export function generateStaticParams() {
  return Object.keys(notebooks).map((notebook) => ({ notebook }));
}

export async function generateMetadata({ params }: PageProps<"/literario/[notebook]">) {
  const { notebook } = await params;
  return { title: isNotebook(notebook) ? notebooks[notebook].name : undefined };
}

export default async function Contents({ params }: PageProps<"/literario/[notebook]">) {
  const { notebook } = await params;
  if (!isNotebook(notebook)) notFound();
  const c = notebooks[notebook];

  return (
    <main className={`reading ${notebook}`}>
      <div className="spread">
        <section className="page page-center">
          <Cover notebook={notebook} />
        </section>
        <section className="page contents">
          <h1>{c.name}</h1>
          <p className="description">{c.intro}</p>
          <h2>Temas</h2>
          <ThemeList notebook={notebook} themes={c.themes} />
          {c.quote && <Quote quote={c.quote} />}
          {c.credit && <p className="credit">{c.credit}</p>}
        </section>
      </div>
      {c.glossary && <div className="spread"><Glossary items={c.glossary} /></div>}
    </main>
  );
}
