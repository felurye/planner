"use client";

import { useState } from "react";
import { Area, Check } from "@/components/fields";

const DIAS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const segunda = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
const soma = (d: Date, dias: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + dias);
const br = (d: Date) => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });

export default function Semana() {
  const [inicio, setInicio] = useState(() => segunda(new Date()));
  const k = `leste.semana.${iso(inicio)}`;

  return (
    <main className="leste">
      <section className="page grade semana">
        <header className="semana-header">
          <h1>Semana</h1>
          <span>de {br(inicio)} a {br(soma(inicio, 6))}</span>
          <div className="semana-nav">
            <button type="button" onClick={() => setInicio(soma(inicio, -7))}>← Anterior</button>
            <label>
              Ir para
              <input type="date" value={iso(inicio)} onChange={(e) => e.target.value && setInicio(segunda(new Date(`${e.target.value}T12:00`)))} />
            </label>
            <button type="button" onClick={() => setInicio(soma(inicio, 7))}>Próxima →</button>
          </div>
        </header>
        <div className="dias">
          {DIAS.map((d, i) => (
            <div key={d} className="dia-bloco">
              <span className="rotulo">{d} <small>{br(soma(inicio, i))}</small></span>
              <Area k={`${k}.${i}`} label={`Anotações de ${d}`} rows={4} />
            </div>
          ))}
          <div className="dia-bloco">
            <span className="rotulo">Li hoje?</span>
            <div className="li-hoje">
              {DIAS.map((d, i) => (
                <Check key={d} k={`${k}.li.${i}`} label={`Li na ${d}`}>
                  <span>{d[0]}</span>
                </Check>
              ))}
            </div>
            <span className="rotulo">Lendo agora</span>
            <Area k={`${k}.lendo`} label="Lendo agora" rows={3} />
          </div>
        </div>
      </section>
    </main>
  );
}
