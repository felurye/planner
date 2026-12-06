"use client";

import { useState } from "react";
import { Area, Check, Line, Stars } from "@/components/fields";
import { useStore } from "@/components/store";
import { leste } from "@/planners/literario";

export default function Fichas() {
  const { get, set } = useStore();
  const total = Math.max(1, Number(get("leste.fichas.total") || 1));
  const [n, setN] = useState(total);
  const k = `leste.ficha.${n}`;

  const nova = () => {
    set("leste.fichas.total", String(total + 1), true);
    setN(total + 1);
  };

  return (
    <main className="leste">
      <nav className="pager">
        <button type="button" disabled={n <= 1} onClick={() => setN(n - 1)}>← Anterior</button>
        <span>Ficha {n} de {total}</span>
        <button type="button" disabled={n >= total} onClick={() => setN(n + 1)}>Próxima →</button>
        <button type="button" onClick={nova}>Nova ficha</button>
      </nav>
      <div className="spread">
        <section className="page grade ficha">
          <h1>Ficha de leitura</h1>
          <label>Título <Line k={`${k}.titulo`} label="Título" /></label>
          <label>Autor(a) <Line k={`${k}.autor`} label="Autor(a)" /></label>
          <div className="pares">
            <label>País / território <Line k={`${k}.pais`} label="País ou território" /></label>
            <label>Tradução <Line k={`${k}.traducao`} label="Tradução" /></label>
          </div>
          <div className="pares">
            <label>Comecei em <Line k={`${k}.inicio`} label="Comecei em" type="date" /></label>
            <label>Terminei em <Line k={`${k}.fim`} label="Terminei em" type="date" /></label>
          </div>
          <span className="rotulo">Eixo</span>
          <ul className="eixos-check">
            {leste.eixos.map((e) => (
              <li key={e.id}>
                <Check k={`${k}.eixo.${e.id}`} label={e.title}><span>{e.title}</span></Check>
              </li>
            ))}
          </ul>
          <span className="rotulo">Avaliação</span>
          <Stars k={`${k}.nota`} label="Avaliação" />
        </section>
        <section className="page grade ficha">
          <h2>Trechos favoritos</h2>
          <Area k={`${k}.trechos`} label="Trechos favoritos" rows={8} />
          <h2>Impressões</h2>
          <Area k={`${k}.impressoes`} label="Impressões" rows={10} />
        </section>
      </div>
    </main>
  );
}
