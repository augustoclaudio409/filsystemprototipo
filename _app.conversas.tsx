export type PricingInput = {
  custo: number;
  margemDesejadaPct: number; // 0..1
  impostosPct: number;
  comissaoPct: number;
  fretePct: number;
  gatewayPct: number;
};

export type PricingResult = {
  precoSugerido: number;
  markup: number;
  lucroUnitario: number;
  margemReal: number;
  composicao: { label: string; valor: number; pct: number }[];
};

export function computePricing(i: PricingInput): PricingResult {
  const totalPct = i.margemDesejadaPct + i.impostosPct + i.comissaoPct + i.fretePct + i.gatewayPct;
  const denom = 1 - totalPct;
  const precoSugerido = denom > 0 && i.custo > 0 ? i.custo / denom : 0;

  const impostos = precoSugerido * i.impostosPct;
  const comissao = precoSugerido * i.comissaoPct;
  const frete = precoSugerido * i.fretePct;
  const gateway = precoSugerido * i.gatewayPct;
  const lucroUnitario = precoSugerido - i.custo - impostos - comissao - frete - gateway;
  const markup = i.custo > 0 ? precoSugerido / i.custo : 0;
  const margemReal = precoSugerido > 0 ? lucroUnitario / precoSugerido : 0;

  const composicao = [
    { label: "Custo", valor: i.custo, pct: precoSugerido > 0 ? i.custo / precoSugerido : 0 },
    { label: "Impostos", valor: impostos, pct: i.impostosPct },
    { label: "Comissão", valor: comissao, pct: i.comissaoPct },
    { label: "Frete", valor: frete, pct: i.fretePct },
    { label: "Gateway", valor: gateway, pct: i.gatewayPct },
    { label: "Lucro", valor: lucroUnitario, pct: margemReal },
  ];

  return { precoSugerido, markup, lucroUnitario, margemReal, composicao };
}
