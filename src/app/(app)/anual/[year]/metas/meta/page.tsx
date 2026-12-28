"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CircleCheck } from "lucide-react";
import { ProgressBar } from "@/components/yearly";
import { notify } from "@/components/notice";
import { Photo } from "@/components/photo";
import { Area, Check, Select, Line } from "@/components/fields";
import { useSelection } from "@/components/store";
import { Pattern, areaColors } from "@/planners/anual/areas";
import { useYear, useYearData } from "@/planners/anual/use-year";
import { RHYTHMS, progress as stepProgress, type Step, type Rhythm } from "@/planners/anual/plan";

const rhythmOptions = Object.entries(RHYTHMS).map(([id, r]) => <option key={id} value={id}>{r.name}</option>);

export default function GoalPage() {
  const id = useSearchParams().get("id") ?? "";
  const { year, addItem, removeItem, referenceDay } = useYear();
  const data = useYearData((d) => {
    const goal = d.goals.find((m) => m.id === id);
    return goal && { goal, progress: d.summary(goal), areas: d.areaOptions(goal.area), scenes: d.scenes.map((v) => ({ id: v.id, name: v.phrase || `Cena sem frase, em ${v.area.name}` })) };
  });
  const router = useRouter();
  if (!data) return <section className="page grid-paper"><p>Esta meta não existe mais. <Link href={`/anual/${year}/metas`}>Ver todas as metas</Link></p></section>;
  const { goal, progress, areas, scenes } = data;
  const k = `${year}.meta.${id}`;

  const addStep = (form: FormData) => {
    const title = String(form.get("title")).trim();
    if (title) addItem(`meta.${id}.acoes`, "acao", { titulo: title, ritmo: String(form.get("rhythm")), inicio: referenceDay });
  };
  const deleteGoal = () => {
    removeItem("meta.ids", "meta", id, `Meta removida: ${goal.title || "sem título"}.`);
    router.push(`/anual/${year}/metas`);
  };

  return (
    <>
      <div className="spread" style={areaColors(goal.area.pattern)}>
        <section className="page theme-cover goal-cover">
          {goal.scene?.image ? (
            <Photo id={goal.scene.image} className="pattern-fill" style={{ objectPosition: goal.scene.focalPoint }} alt="" />
          ) : (
            <Pattern pattern={goal.area.pattern} />
          )}
          <div className="goal-plate">
            <span className="label">{goal.area.name}</span>
            <h1>{goal.title || "Meta sem título"}</h1>
            <ProgressBar {...progress} label="Progresso da meta" />
            {goal.done && <p className="badge"><CircleCheck size={26} aria-hidden="true" /> Meta cumprida</p>}
          </div>
        </section>
        <section className="page grid-paper">
          <label className="field">Meta <Line k={`${k}.titulo`} label="Título da meta" /></label>
          <div className="pair">
            <label className="field">Área
              <Select k={`${k}.area`} label="Área da meta">
                {areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </Select>
            </label>
            <label className="field">Cena que inspira
              <Select k={`${k}.visao`} label="Cena que inspira a meta">
                <option value="">Nenhuma</option>
                {scenes.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
              </Select>
            </label>
          </div>
          <div className="field">Por que isso importa <Area k={`${k}.porque`} label="Por que isso importa" rows={3} /></div>
          <h2>Plano de ação</h2>
          {goal.steps.length === 0 && <p>Quebre a meta em passos pequenos e diga de quanto em quanto tempo cada um acontece.</p>}
          <ul className="steps">
            {goal.steps.map((a) => <StepItem key={a.id} a={a} onRemove={() => removeItem(`meta.${id}.acoes`, "acao", a.id, `Passo removido: ${a.title || "sem título"}.`)} />)}
          </ul>
          <form className="new-item" action={addStep}>
            <label>Novo passo <input className="line" name="title" required maxLength={160} placeholder="Ex.: ler 20 páginas" /></label>
            <label>Ritmo <select className="select" name="rhythm" defaultValue="semanal">{rhythmOptions}</select></label>
            <button type="submit" className="button solid">Adicionar passo</button>
          </form>
          <div className="goal-footer">
            <Check k={`${k}.feito`} label="Meta cumprida"><span>Meta cumprida</span></Check>
            <button type="button" className="link" onClick={deleteGoal}>Remover meta</button>
          </div>
        </section>
      </div>
      <nav className="pager">
        <Link href={`/anual/${year}/metas`}>← Todas as metas</Link>
        <Link href={`/anual/${year}/semana`}>Marcar a semana →</Link>
      </nav>
    </>
  );
}

function StepItem({ a, onRemove }: { a: Step; onRemove: () => void }) {
  const { year, today, set } = useYear();
  const k = `${year}.acao.${a.id}`;
  const p = useYearData((d) => stepProgress(a, year, today, d.isChecked(a.id)));
  const once = a.rhythm === "unica";
  // Cada ritmo guarda as marcações com a própria inicial: as de outro ritmo, ou acima das vezes de agora, não contam.
  const uncounted = useSelection((v) => Object.keys(v).filter((c) => {
    const m = c.startsWith(`${k}.`) && /^([dsmtu])[^.]*\.(\d+)$/.exec(c.slice(k.length + 1));
    return m && (m[1] !== a.rhythm[0] || Number(m[2]) >= a.times);
  }).length);
  const changeRhythm = (next: Rhythm) => {
    const before = a.rhythm;
    set(`${k}.ritmo`, next, true);
    if (p.done) notify(`O que você marcou em “${RHYTHMS[before].name}” não conta em “${RHYTHMS[next].name}”. Continua guardado.`, { undo: () => set(`${k}.ritmo`, before, true) });
  };
  const reversed = !once && !!a.start && !!a.end && a.end < a.start;
  const [first, last] = [`${year}-01-01`, `${year}-12-31`];

  return (
    <li data-item={a.id}>
      <Line k={`${k}.titulo`} label="Passo" />
      <div className="step-rhythm">
        <select className="select" aria-label={`Ritmo de ${a.title}`} value={a.rhythm} onChange={(e) => changeRhythm(e.target.value as Rhythm)}>{rhythmOptions}</select>
        {a.rhythm !== "diaria" && !once && (
          <Select k={`${k}.vezes`} label={`Vezes por ${RHYTHMS[a.rhythm].per}`}>
            {Array.from({ length: 10 }, (_, i) => <option key={i} value={i ? i + 1 : ""}>{i + 1}× por {RHYTHMS[a.rhythm].per}</option>)}
          </Select>
        )}
        {!once && <label>de <Line k={`${k}.inicio`} label={`Começo de ${a.title}`} type="date" min={first} max={a.end || last} /></label>}
        <label>até <Line k={`${k}.fim`} label={`Prazo de ${a.title}`} type="date" min={(!once && a.start) || first} max={last} /></label>
      </div>
      <div className="step-footer">
        <small className={reversed ? "error" : undefined}>{reversed ? "O fim está antes do começo. Ajuste uma das datas." : p.total === 0 ? `As datas não caem em ${year}.` : once ? (p.done ? "Feito" : "A fazer") : `${p.done} de ${p.total} no ano`}</small>
        <button type="button" className="link" onClick={onRemove}>Remover</button>
      </div>
      {uncounted > 0 && <small>{uncounted === 1 ? "1 marcação de antes não conta" : `${uncounted} marcações de antes não contam`} neste ritmo. {uncounted === 1 ? "Ela volta" : "Elas voltam"} se você desfizer a mudança.</small>}
    </li>
  );
}
