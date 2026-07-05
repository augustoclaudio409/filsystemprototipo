// Pure finance helpers — mirrors the spreadsheet logic.

export type VariableCosts = {
  frete: number;
  imposto: number;
  cmv: number;
  comissao: number;
  outros: number;
  gatewayPct: number; // 0..1
};

export type FixedCosts = {
  equipe: number;
  ferramentas: number;
  aluguel: number;
  condominio: number;
  luz: number;
  telefone: number;
  internet: number;
  outros: number;
};

export type DREInput = {
  ticket: number;
  cv: VariableCosts;
  cf: FixedCosts;
  cac: number;
  vendasMes?: number;
};

export const sumFixed = (cf: FixedCosts) =>
  cf.equipe + cf.ferramentas + cf.aluguel + cf.condominio + cf.luz + cf.telefone + cf.internet + cf.outros;

export const variableCostValue = (ticket: number, cv: VariableCosts) =>
  cv.frete + cv.imposto + cv.cmv + cv.comissao + cv.outros + ticket * (cv.gatewayPct || 0);

export type DREResult = {
  ticket: number;
  cvTotal: number;
  cfTotal: number;
  mc: number;
  mcPct: number;
  breakevenVendas: number;
  midiaNecessaria: number;
  receita: number;
  ebitda: number;
  ebitdaPct: number;
  roas: number;
  roi: number;
  cacMax: number;
  cacIdeal: number;
  cacStopLoss: number;
};

export function computeDRE(i: DREInput): DREResult {
  const cvTotal = variableCostValue(i.ticket, i.cv);
  const cfTotal = sumFixed(i.cf);
  const mc = i.ticket - cvTotal;
  const mcPct = i.ticket > 0 ? mc / i.ticket : 0;
  const breakevenVendas = mc > 0 ? cfTotal / mc : 0;
  const midiaNecessaria = breakevenVendas * (i.cac || 0);

  const vendas = i.vendasMes && i.vendasMes > 0 ? i.vendasMes : breakevenVendas;
  const receita = vendas * i.ticket;
  const midiaTotal = vendas * (i.cac || 0);
  const ebitda = vendas * mc - cfTotal - midiaTotal;
  const ebitdaPct = receita > 0 ? ebitda / receita : 0;
  const roas = midiaTotal > 0 ? receita / midiaTotal : 0;
  const investTotal = midiaTotal + cfTotal;
  const roi = investTotal > 0 ? (vendas * mc - investTotal) / investTotal : 0;

  // CAC tiers — derived from spreadsheet pattern.
  const cacStopLoss = mc; // acima da MC vira prejuízo
  const cacMax = mc * 0.55; // CAC aceitável (mantém margem operacional)
  const cacIdeal = cacMax * 0.6;

  return {
    ticket: i.ticket,
    cvTotal,
    cfTotal,
    mc,
    mcPct,
    breakevenVendas,
    midiaNecessaria,
    receita,
    ebitda,
    ebitdaPct,
    roas,
    roi,
    cacMax,
    cacIdeal,
    cacStopLoss,
  };
}

export const fmtBRL = (n: number) =>
  isFinite(n)
    ? n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 2 })
    : "—";

export const fmtPct = (n: number, digits = 1) =>
  isFinite(n) ? `${(n * 100).toFixed(digits)}%` : "—";

export const fmtNum = (n: number, digits = 1) =>
  isFinite(n) ? n.toLocaleString("pt-BR", { maximumFractionDigits: digits }) : "—";
