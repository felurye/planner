export const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

/** Semanas (segunda a domingo) do mês; null = dia de outro mês. `mes` vai de 1 a 12. */
export function semanasDoMes(ano: number, mes: number): (number | null)[][] {
  const dias = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  const offset = (new Date(Date.UTC(ano, mes - 1, 1)).getUTCDay() + 6) % 7;
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: dias }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}
