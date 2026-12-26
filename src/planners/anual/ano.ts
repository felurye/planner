import { AREAS, ESTAMPAS } from "./areas";
import { progresso, RITMOS, type Acao, type Ritmo } from "./plano";

/** Anos com algo escrito, mais o atual e o próximo, do mais novo ao mais antigo. */
export function anosDoPlanner(entradas: Record<string, string>) {
  const atual = new Date().getFullYear();
  return [...new Set([...Object.keys(entradas).map((k) => k.slice(0, 4)), String(atual), String(atual + 1)])].sort().reverse();
}

/** Ponto da foto que não pode ficar de fora do corte, em % ("30 70"); sem ajuste, o centro. */
export function lerFoco(valor: string): [number, number] {
  const m = /^(\d{1,3}) (\d{1,3})$/.exec(valor);
  return m ? [Math.min(100, Number(m[1])), Math.min(100, Number(m[2]))] : [50, 50];
}

/** Lê um ano do planner a partir das entradas. Usado nas telas (com o store) e no painel (direto do banco). */
export function lerAno(ano: string, hoje: string, get: (k: string) => string) {
  const ids = (lista: string) => get(`${ano}.${lista}`).split(",").filter(Boolean);

  // Área fora do ano ainda se resolve: metas e quadros antigos continuam com nome e cor.
  const area = (id: string) => {
    const base = Object.hasOwn(AREAS, id) ? AREAS[id] : undefined;
    const campo = (c: string) => get(`${ano}.area.${id}.${c}`);
    const estampa = campo("estampa");
    return {
      id,
      propria: !base,
      nome: campo("nome").trim() || base?.nome || "Área sem nome",
      pergunta: base?.pergunta ?? "Como está esta parte da vida em dezembro?",
      estampa: Object.hasOwn(ESTAMPAS, estampa) ? estampa : base ? id : "sol",
    };
  };
  const idsAtivos = ids("areas").length ? ids("areas") : Object.keys(AREAS);
  const areas = idsAtivos.map(area);
  const todasAreas = [...Object.keys(AREAS), ...ids("areas.minhas")].map(area);

  const visoes = ids("visao.ids").map((id) => {
    const campo = (c: string) => get(`${ano}.visao.${id}.${c}`);
    return { id, frase: campo("frase"), area: area(campo("area")), imagem: campo("imagem"), foco: lerFoco(campo("foco")).map((n) => `${n}%`).join(" ") };
  });
  const metas = ids("meta.ids").map((id) => {
    const campo = (c: string) => get(`${ano}.meta.${id}.${c}`);
    const acoes = ids(`meta.${id}.acoes`).map((a): Acao => {
      const v = (c: string) => get(`${ano}.acao.${a}.${c}`);
      const ritmo = Object.hasOwn(RITMOS, v("ritmo")) ? (v("ritmo") as Ritmo) : "semanal";
      const vezes = ritmo === "diaria" || ritmo === "unica" ? 1 : Math.min(10, Math.max(1, parseInt(v("vezes")) || 1));
      return { id: a, titulo: v("titulo"), ritmo, vezes, inicio: v("inicio"), fim: v("fim") };
    });
    return { id, titulo: campo("titulo"), area: area(campo("area")), feito: campo("feito") === "1", acoes, visao: visoes.find((x) => x.id === campo("visao")) };
  });

  const marcado = (acao: string) => (sufixo: string) => get(`${ano}.acao.${acao}.${sufixo}`) === "1";

  /** Progresso da meta de 0 a 1: média dos passos. */
  const resumo = (m: (typeof metas)[number]) => {
    const ps = m.acoes.map((a) => progresso(a, ano, hoje, marcado(a.id))).filter((p) => p.total);
    const media = (c: "feito" | "esperado") => ps.reduce((t, p) => t + p[c] / p.total, 0) / (ps.length || 1);
    return { feito: m.feito ? 1 : media("feito"), esperado: media("esperado") };
  };

  /** Áreas para um seletor: as do ano e a que já está escolhida, mesmo guardada. */
  const opcoesArea = (atual?: { id: string; nome: string }) =>
    [...areas, ...(atual && !areas.some((a) => a.id === atual.id) ? [atual] : [])].map(({ id, nome }) => ({ id, nome }));

  return { areas, todasAreas, visoes, metas, marcado, resumo, opcoesArea };
}

export type Area = ReturnType<typeof lerAno>["areas"][number];
