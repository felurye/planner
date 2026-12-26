// Datas são sempre "AAAA-MM-DD": comparam como texto e não sofrem com fuso.
export const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

export const RITMOS = {
  diaria: { nome: "Todo dia", por: "dia" },
  semanal: { nome: "Toda semana", por: "semana" },
  mensal: { nome: "Todo mês", por: "mês" },
  trimestral: { nome: "Todo trimestre", por: "trimestre" },
  unica: { nome: "Uma vez", por: "ano" },
};
export type Ritmo = keyof typeof RITMOS;
export type Acao = { id: string; titulo: string; ritmo: Ritmo; vezes: number; inicio: string; fim: string };
export type Periodo = { chave: string; inicio: string; fim: string };
type Marcado = (sufixo: string) => boolean;

export const isoLocal = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
const deUtc = (d: Date) => d.toISOString().slice(0, 10);
export const soma = (iso: string, dias: number) => deUtc(new Date(utc(iso).getTime() + dias * 86_400_000));
export const segunda = (iso: string) => soma(iso, -((utc(iso).getUTCDay() + 6) % 7));
export const br = (iso: string) => `${iso.slice(8)}/${iso.slice(5, 7)}`;
const maior = (a: string, b: string) => (a > b ? a : b);
const menor = (a: string, b: string) => (a < b ? a : b);
export const noAno = (iso: string, ano: string) => menor(maior(iso, `${ano}-01-01`), `${ano}-12-31`);

/** Período (dia, semana, mês...) do ritmo que contém a data. */
export function periodoDe(ritmo: Ritmo, iso: string): Periodo {
  const ano = Number(iso.slice(0, 4));
  const mes = Number(iso.slice(5, 7));
  const ultimoDia = (m: number) => deUtc(new Date(Date.UTC(ano, m, 0)));
  switch (ritmo) {
    case "diaria":
      return { chave: `d${iso}`, inicio: iso, fim: iso };
    case "semanal": {
      const s = segunda(iso);
      return { chave: `s${s}`, inicio: s, fim: soma(s, 6) };
    }
    case "mensal":
      return { chave: `m${iso.slice(0, 7)}`, inicio: `${iso.slice(0, 7)}-01`, fim: ultimoDia(mes) };
    case "trimestral": {
      const t = Math.ceil(mes / 3);
      return { chave: `t${ano}-${t}`, inicio: `${ano}-${String(t * 3 - 2).padStart(2, "0")}-01`, fim: ultimoDia(t * 3) };
    }
    case "unica":
      return { chave: "u", inicio: `${ano}-01-01`, fim: `${ano}-12-31` };
  }
}

/** Todos os períodos da ação dentro do ano, cortados em "a partir de" e "até". */
export function periodos(a: Acao, ano: string): Periodo[] {
  if (a.ritmo === "unica") return [{ chave: "u", inicio: `${ano}-01-01`, fim: noAno(a.fim || `${ano}-12-31`, ano) }];
  const fim = menor(a.fim || `${ano}-12-31`, `${ano}-12-31`);
  const lista: Periodo[] = [];
  for (let dia = maior(a.inicio, `${ano}-01-01`); dia <= fim; ) {
    const p = periodoDe(a.ritmo, dia);
    lista.push({ chave: p.chave, inicio: dia, fim: menor(p.fim, fim) });
    dia = soma(p.fim, 1);
  }
  return lista;
}

const feitas = (a: Acao, p: Periodo, marcado: Marcado) =>
  Array.from({ length: a.vezes }, (_, n) => marcado(`${p.chave}.${n}`)).filter(Boolean).length;

/** `esperado` conta só períodos já encerrados: a semana em curso não é atraso. */
export function progresso(a: Acao, ano: string, hoje: string, marcado: Marcado) {
  const ps = periodos(a, ano);
  return {
    feito: ps.reduce((t, p) => t + feitas(a, p, marcado), 0),
    total: ps.length * a.vezes,
    esperado: ps.filter((p) => p.fim < hoje).length * a.vezes,
  };
}

/** Cada período entra no mês em que termina. */
export function porMes(a: Acao, ano: string, marcado: Marcado) {
  const meses = Array.from({ length: 12 }, () => ({ feito: 0, total: 0 }));
  for (const p of periodos(a, ano)) {
    const m = meses[Number(p.fim.slice(5, 7)) - 1];
    m.feito += feitas(a, p, marcado);
    m.total += a.vezes;
  }
  return meses;
}
