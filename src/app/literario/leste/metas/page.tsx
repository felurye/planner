import { Check, Line } from "@/components/fields";
import { leste, slug } from "@/planners/literario";

export default function Metas() {
  return (
    <main className="leste">
      <div className="spread">
        <section className="page grade">
          <h1>Metas de leitura</h1>
          <div className="numeros">
            <label>Livros no ano <Line k="leste.metas.livros" label="Meta de livros no ano" type="number" /></label>
            <label>Páginas no ano <Line k="leste.metas.paginas" label="Meta de páginas no ano" type="number" /></label>
          </div>
          <h2>Um livro por eixo, até três ✓</h2>
          <ul className="por-eixo">
            {leste.eixos.map((e) => (
              <li key={e.id}>
                <span>{e.title}</span>
                <span className="tres">
                  {[1, 2, 3].map((n) => <Check key={n} k={`leste.metas.eixo.${e.id}.${n}`} label={`${e.title}: livro ${n}`} />)}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section className="page grade">
          <h2>Desafio dos oito territórios</h2>
          <p>Anote um livro de cada território e marque quando terminar.</p>
          <ul className="lines">
            {leste.territorios.map((t) => (
              <li key={t}>
                <span className="rotulo">{t}</span>
                <Line k={`leste.metas.territorio.${slug(t)}`} label={`Livro de ${t}`} />
                <Check k={`leste.metas.territorio.${slug(t)}.feito`} label={`Terminei o livro de ${t}`} />
              </li>
            ))}
          </ul>
          <h2>Outras metas</h2>
          <ul className="lines">
            {[0, 1, 2, 3].map((i) => (
              <li key={i}>
                <Line k={`leste.metas.outra.${i}`} label={`Outra meta ${i + 1}`} />
                <Check k={`leste.metas.outra.${i}.feito`} label={`Meta ${i + 1} cumprida`} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
