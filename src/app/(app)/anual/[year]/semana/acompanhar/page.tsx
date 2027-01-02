"use client";

import Link from "next/link";
import { Line } from "@/components/fields";
import { PatternPicker } from "@/components/pattern-picker";
import { rhythmOptions, StepItem } from "@/components/step-item";
import { useSelection, useStore } from "@/components/store";
import { areaColors } from "@/planners/anual/areas";
import { useYear, useYearData } from "@/planners/anual/use-year";
import { readRecords } from "@/planners/anual/year-turn";

/** Criar e ajustar o que se acompanha fora das metas. */
export default function Track() {
  const { year, addItem, removeItem, referenceDay } = useYear();
  const { vault } = useStore();
  const habits = useYearData((d) => d.habits);
  const records = useSelection((v) => readRecords(v, year).map(({ id, title, pattern, entries }) => ({ id, title, pattern, count: entries.length })));

  const create = (form: FormData) => {
    const titulo = String(form.get("title")).trim();
    const rhythm = String(form.get("rhythm"));
    if (!titulo) return;
    if (rhythm === "registro") addItem("registro.ids", "registro", { titulo, estampa: "interior" });
    else addItem("rotina.ids", "acao", { titulo, estampa: "onda", ritmo: rhythm, inicio: referenceDay });
  };

  return (
    <section className="page grid-paper">
      <h1>Hábitos e registros</h1>
      <p>Para acompanhar o que não é meta. Um <strong>hábito</strong> tem ritmo, como ler todo dia. Um <strong>registro</strong> só conta quantas vezes aconteceu e quando, como um remédio ou uma dor de cabeça.</p>
      <form className="new-item" action={create}>
        <label>Acompanhar <input className="line" name="title" required maxLength={160} placeholder="Ex.: remédio para dormir" /></label>
        <label>Ritmo <select className="select" name="rhythm" defaultValue="diaria">{rhythmOptions}<option value="registro">Sem ritmo, só registrar</option></select></label>
        <button type="submit" className="button solid">Adicionar</button>
      </form>
      {!vault.hasPassword() && <p>Vai anotar algo pessoal? Em <Link href="/dados">Meus dados</Link> você pode pôr uma senha no planner.</p>}
      {habits.length > 0 && (
        <section>
          <h2>Hábitos</h2>
          <ul className="steps">
            {habits.map((h) => <StepItem key={h.id} a={h} pattern={h.pattern} onRemove={() => removeItem("rotina.ids", "acao", h.id, `Hábito removido: ${h.title || "sem título"}.`)} />)}
          </ul>
        </section>
      )}
      {records.length > 0 && (
        <section>
          <h2>Registros</h2>
          <ul className="steps">
            {records.map((r) => (
              <li key={r.id} data-item={r.id} style={areaColors(r.pattern)}>
                <Line k={`${year}.registro.${r.id}.titulo`} label="Registro" />
                <PatternPicker k={`${year}.registro.${r.id}.estampa`} pattern={r.pattern} name={r.title} />
                <div className="step-footer">
                  <small>{r.count} {r.count === 1 ? "vez" : "vezes"} no ano</small>
                  <button type="button" className="link" onClick={() => removeItem("registro.ids", "registro", r.id, `Registro removido: ${r.title || "sem título"}.`)}>Remover</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <nav className="pager"><Link href={`/anual/${year}/semana`}>← Marcar na Rotina</Link></nav>
    </section>
  );
}
