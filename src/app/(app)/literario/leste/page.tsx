import Link from "next/link";
import { Capa } from "@/components/capa";
import { leste } from "@/planners/literario";

export default function Leste() {
  return (
    <main className="leste">
      <div className="spread">
        <section className="page page-center">
          <Capa caderno="leste" />
        </section>
        <section className="page apresentacao">
          <h1>Um mapa de leitura</h1>
          <p>{leste.intro}</p>
          <h2>Os oito territórios</h2>
          <ul className="chips">
            {leste.territorios.map((t) => <li key={t}>{t}</li>)}
          </ul>
          {leste.quote && (
            <figure>
              <blockquote>“{leste.quote.text}”</blockquote>
              <figcaption>{leste.quote.author}</figcaption>
            </figure>
          )}
          <h2>Os sete eixos</h2>
          <ol className="toc">
            {leste.eixos.map((e) => (
              <li key={e.id}>
                <span className="num">{e.number}</span>
                <Link href={`/literario/leste/eixo/${e.id}`}>{e.title}</Link>
              </li>
            ))}
          </ol>
          <p className="credito">Baseado no planner literário da TAG.</p>
        </section>
      </div>
      <div className="spread">
        <section className="page glossario">
          <h2>Glossário da capa</h2>
          <p>Os caracteres que aparecem na capa, e o que significam.</p>
          <ul>
            {leste.glossario.map((g) => (
              <li key={g.chars}>
                <span lang={g.lang} className={`glifo glifo-${g.lang}`}>{g.chars}</span>
                <div>
                  <p className="rom">{g.romanization}</p>
                  <p>{g.meaning}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
