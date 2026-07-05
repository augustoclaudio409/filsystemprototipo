import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { useDRE } from "@/stores/dre";
import { computeDRE, fmtBRL, fmtPct, fmtNum } from "@/lib/finance";
import { KpiCard } from "@/components/KpiCard";
import {
  DollarSign,
  Percent,
  TrendingUp,
  Activity,
  Target,
  Gauge,
  Crosshair,
  Scale,
  ArrowUpRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export const Route = createFileRoute("/_app/")({
  head: () => ({ meta: [{ title: "Dashboard · FIL SYSTEM" }] }),
  component: Dashboard,
});

function Dashboard() {
  const input = useDRE((s) => s.input);
  const r = useMemo(() => computeDRE(input), [input]);

  const series = useMemo(() => {
    const arr: { mes: string; receita: number; ebitda: number }[] = [];
    let receita = r.receita * 0.7;
    for (let i = 0; i < 12; i++) {
      const ebitda = receita * (r.ebitdaPct || 0.15);
      arr.push({ mes: `M${i + 1}`, receita, ebitda });
      receita *= 1 + 0.04;
    }
    return arr;
  }, [r]);

  const composicao = [
    { name: "Custos Variáveis", value: r.cvTotal * Math.max(r.breakevenVendas, 1), color: "var(--chart-1)" },
    { name: "Custos Fixos", value: r.cfTotal, color: "var(--chart-3)" },
    { name: "Mídia", value: r.midiaNecessaria, color: "var(--chart-4)" },
    { name: "EBITDA", value: Math.max(r.ebitda, 0), color: "var(--chart-2)" },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl p-6 lg:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">Visão geral dos seus indicadores financeiros.</p>
        </div>
        <Link
          to="/planejamento"
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          Planejar metas <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Receita projetada" value={fmtBRL(r.receita)} tone="primary" icon={<DollarSign className="h-4 w-4" />} hint={`${fmtNum(input.vendasMes ?? r.breakevenVendas)} vendas/mês`} />
        <KpiCard label="EBITDA" value={fmtBRL(r.ebitda)} tone={r.ebitda >= 0 ? "success" : "destructive"} icon={<Activity className="h-4 w-4" />} hint={`Margem ${fmtPct(r.ebitdaPct)}`} />
        <KpiCard label="EBITDA %" value={fmtPct(r.ebitdaPct)} icon={<Percent className="h-4 w-4" />} hint="Rentabilidade operacional" />
        <KpiCard label="ROAS" value={`${fmtNum(r.roas, 2)}x`} tone="primary" icon={<TrendingUp className="h-4 w-4" />} hint="Receita / Mídia" />
        <KpiCard label="ROI" value={`${fmtNum(r.roi * 100, 0)}%`} icon={<Gauge className="h-4 w-4" />} hint="Sobre investimento total" />
        <KpiCard label="CAC Atual" value={fmtBRL(input.cac)} icon={<Crosshair className="h-4 w-4" />} hint={`Stop loss ${fmtBRL(r.cacStopLoss)}`} />
        <KpiCard label="CAC Máximo" value={fmtBRL(r.cacMax)} tone="warning" icon={<Target className="h-4 w-4" />} hint={`Ideal ${fmtBRL(r.cacIdeal)}`} />
        <KpiCard label="Break-even" value={`${fmtNum(r.breakevenVendas)} vendas`} icon={<Scale className="h-4 w-4" />} hint={`Mídia ${fmtBRL(r.midiaNecessaria)}`} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3 rounded-xl border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold">Receita vs EBITDA</h3>
              <p className="text-xs text-muted-foreground">Projeção 12 meses</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={series}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="oklch(1 0 0 / 6%)" vertical={false} />
              <XAxis dataKey="mes" stroke="oklch(0.7 0 0)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="oklch(0.7 0 0)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
                formatter={(v: number) => fmtBRL(v)}
              />
              <Area type="monotone" dataKey="receita" stroke="var(--chart-1)" fill="url(#g1)" strokeWidth={2} />
              <Area type="monotone" dataKey="ebitda" stroke="var(--chart-2)" fill="url(#g2)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="lg:col-span-2 rounded-xl border bg-card p-5">
          <h3 className="text-sm font-semibold">Composição financeira</h3>
          <p className="text-xs text-muted-foreground">Distribuição mensal</p>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={composicao} dataKey="value" innerRadius={50} outerRadius={85} paddingAngle={3} stroke="none">
                {composicao.map((c, i) => (
                  <Cell key={i} fill={c.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
                formatter={(v: number) => fmtBRL(v)}
              />
            </PieChart>
          </ResponsiveContainer>
          <ul className="mt-2 space-y-1.5 text-xs">
            {composicao.map((c) => (
              <li key={c.name} className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
                <span className="text-muted-foreground">{c.name}</span>
                <span className="ml-auto tabular">{fmtBRL(c.value)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
