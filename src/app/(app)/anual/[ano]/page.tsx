"use client";

import Link from "next/link";
import { Area, Line } from "@/components/fields";
import { CapaAnual } from "@/planners/anual/areas";
import { useAno, useDados } from "@/planners/anual/dados";

export default function Abertura() {
  const { ano } = useAno();
  const { cenas, metas } = useDados((d) => ({ cenas: d.visoes.length, metas: d.metas.length }));
  const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

  return (
    <div className="spread">
      <section className="page page-center">
        <CapaAnual ano={ano} />
      </section>
      <section className="page grade abertura">
        <h1>Abertura do ano</h1>
        <label className="palavra">
          <span className="rotulo">Minha palavra de {ano}</span>
          <Line k={`${ano}.palavra`} label={`Minha palavra de ${ano}`} />
        </label>
        <div>
          <span className="rotulo">Em dezembro, quero me sentir</span>
          <Area k={`${ano}.intencao`} label="Em dezembro, quero me sentir" rows={3} />
        </div>
        <div>
          <span className="rotulo">O que deixo para trás</span>
          <Area k={`${ano}.deixar`} label="O que deixo para trás" rows={3} />
        </div>
        <ol className="toc">
          <li><span className="num">1</span><Link href={`/anual/${ano}/visao`}>Imagine no vision board</Link><span>{plural(cenas, "cena", "cenas")}</span></li>
          <li><span className="num">2</span><Link href={`/anual/${ano}/metas`}>Transforme em metas e passos</Link><span>{plural(metas, "meta", "metas")}</span></li>
          <li><span className="num">3</span><Link href={`/anual/${ano}/semana`}>Marque a semana</Link></li>
          <li><span className="num">4</span><Link href={`/anual/${ano}/panorama`}>Veja o ano em panorama</Link></li>
        </ol>
      </section>
    </div>
  );
}
