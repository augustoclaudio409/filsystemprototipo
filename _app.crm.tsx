// Motor de cálculos Meta SMART. Todo derivado, nada persistido.
import type { SmartScenario, SmartProduct } from "@/stores/smart";

export type ProductCalc = {
  id: string;
  nome: string;
  ticket: number;
  margemPct: number;
  margemRs: number;
  cpaIdeal: number;
  cpaTeto: number;
  lucroPorVenda: number;
  metaVendasFrac: number;
  metaVendas: number;
  orcamentoProduto: number;
};

export function calcProduct(p: SmartProduct, metaMarketingMensal: number): ProductCalc {
  const margemRs = p.ticket * p.margemPct;
  const cpaIdeal = margemRs * 0.33;
  const cpaTeto = margemRs * 0.45;
  const lucroPorVenda = margemRs - cpaIdeal;
  const metaVendasFrac = p.ticket > 0 ? metaMarketingMensal / p.ticket : 0;
  return {
    id: p.id,
    nome: p.nome,
    ticket: p.ticket,
    margemPct: p.margemPct,
    margemRs,
    cpaIdeal,
    cpaTeto,
    lucroPorVenda,
    metaVendasFrac,
    metaVendas: Math.round(metaVendasFrac),
    orcamentoProduto: metaVendasFrac * cpaIdeal,
  };
}

export type Hypothesis = { severity: "red" | "yellow" | "green"; texto: string };

export type SmartResult = {
  faturamentoAtualMensal: number;
  metaFaturamentoMensalGeral: number;
  metaMarketingMensal: number;
  produtos: ProductCalc[];
  mediaGeral: ProductCalc;
  foco: ProductCalc;
  // marketing atual
  faturamentoMensalMkt: number;
  investimentoTotal: number;
  divergenciaInvestimento: number; // 0..1
  canais: { id: string; nome: string; faturamento: number; investimento: number; vendas: number; cac: number }[];
  cacGeral: number;
  ltv: number;
  prInvFatAtual: number; // 0..1
  gargalo: number;
  hipoteses: Hypothesis[];
  // funil
  custoSql: number;
  custoMql: number;
  cpl: number;
  metaSql: number;
  metaMql: number;
  metaLeads: number;
  // projeção
  investimentoAlvo: number;
  taxaCrescimentoMensal: number;
  prInvFatAlvo: number;
  cacSaudavel: number;
  projecao: {
    mes: number;
    investimento: number;
    vendasFrac: number;
    vendas: number;
    recompras: number;
    recomprasFrac: number;
    vendasTotal: number;
    vendasTotalFrac: number;
    faturamento: number;
  }[];
  totalCiclo: { investimento: number; vendas: number; recompras: number; faturamento: number };
  atingimentoPct: number;
};

export function computeSmart(s: SmartScenario): SmartResult {
  const faturamentoAtualMensal = s.faturamentoAtualAnual / 12;
  const metaFaturamentoMensalGeral = s.metaFaturamentoAnual / 12;
  const metaMarketingMensal =
    s.duracaoCicloMeses > 0 ? s.metaFaturamentoMarketing6m / s.duracaoCicloMeses : 0;

  const produtos = s.produtos.map((p) => calcProduct(p, metaMarketingMensal));
  const n = produtos.length || 1;
  const avg = (fn: (p: ProductCalc) => number) => produtos.reduce((a, p) => a + fn(p), 0) / n;
  const mediaGeral: ProductCalc = {
    id: "avg",
    nome: "MÉDIA GERAL",
    ticket: avg((p) => p.ticket),
    margemPct: avg((p) => p.margemPct),
    margemRs: avg((p) => p.margemRs),
    cpaIdeal: avg((p) => p.cpaIdeal),
    cpaTeto: avg((p) => p.cpaTeto),
    lucroPorVenda: avg((p) => p.lucroPorVenda),
    metaVendasFrac: avg((p) => p.metaVendasFrac),
    metaVendas: Math.round(avg((p) => p.metaVendas)),
    orcamentoProduto: avg((p) => p.orcamentoProduto),
  };

  const foco = produtos.find((p) => p.id === s.produtoFocoId) ?? produtos[0] ?? mediaGeral;
  const ticketFoco = foco.ticket;

  // Marketing atual
  const faturamentoMensalMkt =
    s.mesesDoPeriodo > 0 ? s.faturamentoMedioPeriodo / s.mesesDoPeriodo : 0;
  const investimentoTotal = s.canais.reduce((a, c) => a + c.investimento, 0);
  const divergenciaInvestimento =
    s.investimentoAtualMensal > 0
      ? Math.abs(investimentoTotal - s.investimentoAtualMensal) / s.investimentoAtualMensal
      : 0;

  const canais = s.canais.map((c) => {
    const vendas = ticketFoco > 0 ? c.faturamento / ticketFoco : 0;
    const cac = vendas > 0 ? c.investimento / vendas : 0;
    return { id: c.id, nome: c.nome, faturamento: c.faturamento, investimento: c.investimento, vendas, cac };
  });

  const vendasEstimadasMkt = ticketFoco > 0 ? faturamentoMensalMkt / ticketFoco : 0;
  const cacGeral = vendasEstimadasMkt > 0 ? investimentoTotal / vendasEstimadasMkt : 0;
  // critério de LTV configurável
  const ltv = s.taxaRecompra < 1 ? ticketFoco / (1 - s.taxaRecompra) : 0;
  const prInvFatAtual = faturamentoMensalMkt > 0 ? investimentoTotal / faturamentoMensalMkt : 0;
  const gargalo = foco.margemRs * prInvFatAtual;

  const hipoteses: Hypothesis[] = [];
  if (s.taxaComercial < 0.1)
    hipoteses.push({ severity: "red", texto: "Comercial crítico: conversão de SQL em venda abaixo de 10%." });
  else if (s.taxaComercial < 0.15)
    hipoteses.push({ severity: "yellow", texto: "Comercial: conversão de SQL em venda abaixo do saudável (15%)." });
  if (foco.margemPct < 0.25)
    hipoteses.push({ severity: "red", texto: "Produto: margem de lucro apertada (<25%)." });
  if (cacGeral > foco.cpaTeto && cacGeral > 0)
    hipoteses.push({ severity: "red", texto: "Tráfego: CAC acima do CPA teto — lead caro ou desqualificado." });
  else if (cacGeral > foco.cpaIdeal && cacGeral > 0)
    hipoteses.push({ severity: "yellow", texto: "Tráfego: CAC entre ideal e teto — margem de otimização." });
  if (prInvFatAtual > 0.15)
    hipoteses.push({ severity: "red", texto: "Eficiência: investimento consome mais de 15% do faturamento." });
  if (!hipoteses.some((h) => h.severity === "red"))
    hipoteses.push({ severity: "green", texto: "Operação saudável: foco em escala." });

  // Funil (produto foco)
  const custoSql = foco.cpaIdeal * s.taxaComercial;
  const custoMql = custoSql * s.taxaMqlSql;
  const cpl = custoMql * s.taxaLeadMql;
  const metaSql = s.taxaComercial > 0 ? foco.metaVendasFrac / s.taxaComercial : 0;
  const metaMql = s.taxaMqlSql > 0 ? metaSql / s.taxaMqlSql : 0;
  const metaLeads = s.taxaLeadMql > 0 ? metaMql / s.taxaLeadMql : 0;

  // Projeção
  const investimentoAlvo = ticketFoco > 0 ? (metaMarketingMensal / ticketFoco) * foco.cpaIdeal : 0;
  const denom = Math.max(1, s.duracaoCicloMeses - 1);
  const taxaCrescimentoMensal =
    s.investimentoAtualMensal > 0 && investimentoAlvo > 0
      ? Math.pow(investimentoAlvo / s.investimentoAtualMensal, 1 / denom) - 1
      : 0;
  const prInvFatAlvo = metaMarketingMensal > 0 ? investimentoAlvo / metaMarketingMensal : 0;
  const cacSaudavel = foco.cpaIdeal;

  const projecao: SmartResult["projecao"] = [];
  for (let m = 1; m <= s.duracaoCicloMeses; m++) {
    const investimento = s.investimentoAtualMensal * Math.pow(1 + taxaCrescimentoMensal, m - 1);
    const vendasFrac = foco.cpaIdeal > 0 ? investimento / foco.cpaIdeal : 0;
    const recomprasFrac = m === 1 ? 0 : projecao[m - 2].vendasFrac * s.taxaRecompra;
    const vendasTotalFrac = vendasFrac + recomprasFrac;
    projecao.push({
      mes: m,
      investimento,
      vendasFrac,
      vendas: Math.round(vendasFrac),
      recomprasFrac,
      recompras: Math.round(recomprasFrac),
      vendasTotal: Math.round(vendasTotalFrac),
      vendasTotalFrac,
      faturamento: vendasTotalFrac * ticketFoco,
    });
  }

  const totalCiclo = projecao.reduce(
    (a, r) => ({
      investimento: a.investimento + r.investimento,
      vendas: a.vendas + r.vendasFrac,
      recompras: a.recompras + r.recomprasFrac,
      faturamento: a.faturamento + r.faturamento,
    }),
    { investimento: 0, vendas: 0, recompras: 0, faturamento: 0 },
  );

  const ultimo = projecao[projecao.length - 1];
  const atingimentoPct = metaMarketingMensal > 0 && ultimo ? ultimo.faturamento / metaMarketingMensal : 0;

  return {
    faturamentoAtualMensal,
    metaFaturamentoMensalGeral,
    metaMarketingMensal,
    produtos,
    mediaGeral,
    foco,
    faturamentoMensalMkt,
    investimentoTotal,
    divergenciaInvestimento,
    canais,
    cacGeral,
    ltv,
    prInvFatAtual,
    gargalo,
    hipoteses,
    custoSql,
    custoMql,
    cpl,
    metaSql,
    metaMql,
    metaLeads,
    investimentoAlvo,
    taxaCrescimentoMensal,
    prInvFatAlvo,
    cacSaudavel,
    projecao,
    totalCiclo,
    atingimentoPct,
  };
}
