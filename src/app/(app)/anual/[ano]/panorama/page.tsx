"use client";

import Link from "next/link";
import { Barra } from "@/components/anual";
import { cores } from "@/planners/anual/areas";
import { useAno, useDados } from "@/planners/anual/dados";
import { MESES, porMes, progresso } from "@/planners/anual/plano";

export default function Panorama() {
  const { ano, hoje } = useAno();
  const metas = useDados((d) => d.metas.map((m) => ({
    ...m,
    progresso: d.resumo(m),
    passos: m.acoes.map((a) => ({ a, p: progresso(a, ano, hoje, d.marcado(a.id)), meses: porMes(a, ano, d.marcado(a.id)) })),
  })));
  if (metas.length === 0) {
    return (
      <section className="page grade">
        <h1>{ano} em panorama</h1>
        <p>O panorama aparece quando houver metas. <Link href={`/anual/${ano}/metas`}>Criar a primeira</Link></p>
      </section>
    );
  }

  return (
    <section className="page grade panorama">
      <header>
        <h1>{ano} em panorama</h1>
        <p>Cada azulejo é um mês e se preenche com o que você marcou. Na barra, o traço mostra o ritmo esperado até hoje.</p>
      </header>
      {metas.map((m) => (
        <article key={m.id} style={cores(m.area.estampa)}>
          <header>
            <h2><Link href={`/anual/${ano}/metas/${m.id}`}>{m.titulo || "Meta sem título"}</Link></h2>
            <Barra {...m.progresso} label={`Progresso: ${m.titulo}`} />
          </header>
          {m.acoes.length === 0 ? (
            <p>{m.feito ? "Meta cumprida." : "Sem plano de ação ainda."}</p>
          ) : (
            <div className="tabela">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Passo</th>
                    {MESES.map((mes, i) => (
                      <th key={mes} scope="col" className={hoje.startsWith(`${ano}-${String(i + 1).padStart(2, "0")}`) ? "hoje" : undefined}>
                        <abbr title={mes}>{mes.slice(0, 3)}</abbr>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {m.passos.map(({ a, p, meses }) => {
                    const falta = p.esperado - p.feito;
                    return (
                      <tr key={a.id}>
                        <th scope="row">
                          {a.titulo}
                          <small>{p.feito} de {p.total}{!m.feito && p.esperado > 0 && (falta <= 0 ? " · no ritmo" : a.ritmo === "unica" ? " · prazo vencido" : ` · ${falta} abaixo do ritmo`)}</small>
                        </th>
                        {meses.map((x, i) => {
                          const texto = x.total ? `${MESES[i]}: ${x.feito} de ${x.total}` : `${MESES[i]}: nada previsto`;
                          return (
                            <td key={i}>
                              <span role="img" aria-label={texto} title={texto} className={x.total ? "mes" : "mes vazio"}>
                                {x.feito > 0 && <span style={{ height: `${(x.feito / x.total) * 100}%` }} />}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </article>
      ))}
    </section>
  );
}
