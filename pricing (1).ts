import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { useSmart, type SmartProduct, type SmartChannel } from "@/stores/smart";
import { computeSmart } from "@/lib/smart";
import { fmtBRL, fmtPct, fmtNum } from "@/lib/finance";
import { NumberInput } from "@/components/NumberInput";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Copy, Save, FileDown, TrendingUp, TrendingDown, Target, AlertTriangle } from "lucide-react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
  Legend,
} from "recharts";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/meta-smart")({
  head: () => ({ meta: [{ title: "Meta SMART · FIL SYSTEM" }] }),
  component: MetaSmartPage,
});

function MetaSmartPage() {
  const { scenarios, activeId, setActive, update, add, remove } = useSmart();
  const s = scenarios.find((x) => x.id === activeId) ?? scenarios[0];
  const r = useMemo(() => computeSmart(s), [s]);

  const patch = (p: Partial<typeof s>) => update(s.id, p);
  const updateProduct = (id: string, patchP: Partial<SmartProduct>) =>
    patch({ produtos: s.produtos.map((p) => (p.id === id ? { ...p, ...patchP } : p)) });
  const addProduct = () =>
    patch({
      produtos: [
        ...s.produtos,
        { id: crypto.randomUUID(), nome: `Produto ${String.fromCharCode(65 + s.produtos.length)}`, ticket: 200, margemPct: 0.3 },
      ],
    });
  const removeProduct = (id: string) => {
    if (s.produtos.length <= 1) return toast.error("Mantenha ao menos 1 produto.");
    const rest = s.produtos.filter((p) => p.id !== id);
    patch({ produtos: rest, produtoFocoId: s.produtoFocoId === id ? rest[0].id : s.produtoFocoId });
  };

  const updateChannel = (id: string, p: Partial<SmartChannel>) =>
    patch({ canais: s.canais.map((c) => (c.id === id ? { ...c, ...p } : c)) });
  const addChannel = () =>
    patch({ canais: [...s.canais, { id: crypto.randomUUID(), nome: "Novo canal", faturamento: 0, investimento: 0 }] });
  const removeChannel = (id: string) => patch({ canais: s.canais.filter((c) => c.id !== id) });

  const maxMargem = Math.max(...r.produtos.map((p) => p.margemRs), 0);
  const minMargem = Math.min(...r.produtos.map((p) => p.margemRs), Infinity);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 p-6 lg:p-8">
      {/* Header cenários */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Meta SMART</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Projeção de crescimento em {s.duracaoCicloMeses} meses para clientes de tráfego pago.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            className="input h-9 max-w-[220px]"
            value={s.id}
            onChange={(e) => setActive(e.target.value)}
          >
            {scenarios.map((sc) => (
              <option key={sc.id} value={sc.id}>
                {sc.nome}
              </option>
            ))}
          </select>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const nome = prompt("Nome do cenário:", `Cenário ${scenarios.length + 1}`);
              if (nome) add(nome);
            }}
          >
            <Plus className="h-4 w-4" /> Novo
          </Button>
          <Button variant="outline" size="sm" onClick={() => add(`${s.nome} (cópia)`, s)}>
            <Copy className="h-4 w-4" /> Duplicar
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast.success("Cenário salvo localmente.")}>
            <Save className="h-4 w-4" /> Salvar
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <FileDown className="h-4 w-4" /> PDF
          </Button>
          {scenarios.length > 1 && (
            <Button variant="ghost" size="sm" onClick={() => remove(s.id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* 1. Dados do Cliente */}
      <Section title="1. Dados do Cliente" desc="Contexto financeiro e comercial do cliente.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <TextField label="Nome do cenário">
            <input
              className="input"
              value={s.nome}
              onChange={(e) => patch({ nome: e.target.value })}
              maxLength={80}
            />
          </TextField>
          <Field label="Faturamento atual anual">
            <NumberInput value={s.faturamentoAtualAnual} onChange={(v) => patch({ faturamentoAtualAnual: v })} prefix="R$ " />
          </Field>
          <Field label="Meta de faturamento anual">
            <NumberInput value={s.metaFaturamentoAnual} onChange={(v) => patch({ metaFaturamentoAnual: v })} prefix="R$ " />
          </Field>
          <Field label={`Meta de faturamento marketing (${s.duracaoCicloMeses}m)`}>
            <NumberInput value={s.metaFaturamentoMarketing6m} onChange={(v) => patch({ metaFaturamentoMarketing6m: v })} prefix="R$ " />
          </Field>
          <Field label="Taxa comercial (SQL → venda)">
            <NumberInput value={s.taxaComercial * 100} onChange={(v) => patch({ taxaComercial: clampPct(v) })} suffix=" %" />
          </Field>
          <Field label="Taxa de recompra">
            <NumberInput value={s.taxaRecompra * 100} onChange={(v) => patch({ taxaRecompra: clampPct(v) })} suffix=" %" />
          </Field>
          <Field label="Investimento atual mensal">
            <NumberInput value={s.investimentoAtualMensal} onChange={(v) => patch({ investimentoAtualMensal: v })} prefix="R$ " />
          </Field>
          <Field label="Duração do ciclo (meses)">
            <NumberInput
              value={s.duracaoCicloMeses}
              onChange={(v) => patch({ duracaoCicloMeses: Math.max(1, Math.round(v)) })}
              decimals={0}
            />
          </Field>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <ReadCard label="Faturamento atual mensal" value={fmtBRL(r.faturamentoAtualMensal)} />
          <ReadCard label="Meta faturamento mensal (geral)" value={fmtBRL(r.metaFaturamentoMensalGeral)} />
          <ReadCard label="Meta marketing mensal" value={fmtBRL(r.metaMarketingMensal)} highlight />
        </div>
      </Section>

      {/* 2. Diagnóstico de Produtos */}
      <Section
        title="2. Diagnóstico de Produtos"
        desc="Ticket, margem e CPA por produto. Selecione o produto foco."
        action={
          <Button variant="outline" size="sm" onClick={addProduct}>
            <Plus className="h-4 w-4" /> Produto
          </Button>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-background/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr className="border-b">
                <th className="px-3 py-2 text-left">Indicador</th>
                {r.produtos.map((p) => (
                  <th key={p.id} className="px-3 py-2 text-left">
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="foco"
                        checked={s.produtoFocoId === p.id}
                        onChange={() => patch({ produtoFocoId: p.id })}
                        className="accent-primary"
                      />
                      <input
                        className="h-8 w-32 rounded border bg-input/30 px-2 text-sm"
                        value={p.nome}
                        onChange={(e) => updateProduct(p.id, { nome: e.target.value })}
                      />
                      {r.produtos.length > 1 && (
                        <button
                          onClick={() => removeProduct(p.id)}
                          className="text-muted-foreground hover:text-destructive"
                          title="Remover"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    {p.margemRs === maxMargem && r.produtos.length > 1 && (
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] text-success">
                        <TrendingUp className="h-3 w-3" /> Maior Margem
                      </span>
                    )}
                    {p.margemRs === minMargem && r.produtos.length > 1 && minMargem !== maxMargem && (
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] text-destructive">
                        <TrendingDown className="h-3 w-3" /> Menor Margem
                      </span>
                    )}
                  </th>
                ))}
                <th className="bg-primary/5 px-3 py-2 text-left text-primary">MÉDIA GERAL</th>
              </tr>
            </thead>
            <tbody>
              <ProdRow label="Ticket médio">
                {r.produtos.map((p) => (
                  <td key={p.id} className="px-3 py-2">
                    <NumberInput
                      value={s.produtos.find((x) => x.id === p.id)?.ticket ?? 0}
                      onChange={(v) => updateProduct(p.id, { ticket: v })}
                      prefix="R$ "
                    />
                  </td>
                ))}
                <td className="bg-primary/5 px-3 py-2 tabular">{fmtBRL(r.mediaGeral.ticket)}</td>
              </ProdRow>
              <ProdRow label="Margem (%)">
                {r.produtos.map((p) => (
                  <td key={p.id} className="px-3 py-2">
                    <NumberInput
                      value={(s.produtos.find((x) => x.id === p.id)?.margemPct ?? 0) * 100}
                      onChange={(v) => updateProduct(p.id, { margemPct: clampPct(v) })}
                      suffix=" %"
                    />
                  </td>
                ))}
                <td className="bg-primary/5 px-3 py-2 tabular">{fmtPct(r.mediaGeral.margemPct)}</td>
              </ProdRow>
              <CalcRow label="Margem R$" values={r.produtos.map((p) => fmtBRL(p.margemRs))} avg={fmtBRL(r.mediaGeral.margemRs)} />
              <CalcRow
                label="CPA ideal (33% da margem)"
                values={r.produtos.map((p) => fmtBRL(p.cpaIdeal))}
                avg={fmtBRL(r.mediaGeral.cpaIdeal)}
                tone="success"
              />
              <CalcRow
                label="CPA teto (45% da margem)"
                values={r.produtos.map((p) => fmtBRL(p.cpaTeto))}
                avg={fmtBRL(r.mediaGeral.cpaTeto)}
              />
              <CalcRow
                label="Lucro por venda"
                values={r.produtos.map((p) => fmtBRL(p.lucroPorVenda))}
                avg={fmtBRL(r.mediaGeral.lucroPorVenda)}
              />
              <CalcRow
                label="Meta de vendas (mês)"
                values={r.produtos.map((p) => (p.ticket > 0 ? fmtNum(p.metaVendas, 0) : "—"))}
                avg={fmtNum(r.mediaGeral.metaVendas, 0)}
              />
              <CalcRow
                label="Orçamento do produto"
                values={r.produtos.map((p) => fmtBRL(p.orcamentoProduto))}
                avg={fmtBRL(r.mediaGeral.orcamentoProduto)}
                tone="primary"
              />
            </tbody>
          </table>
        </div>
      </Section>

      {/* 3. Cenário Atual de Marketing */}
      <Section title="3. Cenário Atual de Marketing" desc={`Todos os CACs usam o ticket do produto foco (${r.foco.nome}).`}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Faturamento médio no período">
            <NumberInput value={s.faturamentoMedioPeriodo} onChange={(v) => patch({ faturamentoMedioPeriodo: v })} prefix="R$ " />
          </Field>
          <Field label="Meses do período">
            <NumberInput value={s.mesesDoPeriodo} onChange={(v) => patch({ mesesDoPeriodo: Math.max(1, Math.round(v)) })} decimals={0} />
          </Field>
          <ReadCard label="Faturamento mensal (mkt)" value={fmtBRL(r.faturamentoMensalMkt)} />
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Canais</p>
          <Button variant="outline" size="sm" onClick={addChannel}>
            <Plus className="h-4 w-4" /> Canal
          </Button>
        </div>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-background/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr className="border-b">
                <th className="px-3 py-2 text-left">Canal</th>
                <th className="px-3 py-2 text-left">Faturamento</th>
                <th className="px-3 py-2 text-left">Investimento</th>
                <th className="px-3 py-2 text-right">Vendas est.</th>
                <th className="px-3 py-2 text-right">CAC</th>
                <th className="w-10 px-3 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {r.canais.map((c) => {
                const raw = s.canais.find((x) => x.id === c.id)!;
                return (
                  <tr key={c.id} className="border-b last:border-0">
                    <td className="px-3 py-2">
                      <input className="input" value={raw.nome} onChange={(e) => updateChannel(c.id, { nome: e.target.value })} />
                    </td>
                    <td className="px-3 py-2">
                      <NumberInput value={raw.faturamento} onChange={(v) => updateChannel(c.id, { faturamento: v })} prefix="R$ " />
                    </td>
                    <td className="px-3 py-2">
                      <NumberInput value={raw.investimento} onChange={(v) => updateChannel(c.id, { investimento: v })} prefix="R$ " />
                    </td>
                    <td className="px-3 py-2 text-right tabular">{c.vendas > 0 ? fmtNum(c.vendas, 1) : "—"}</td>
                    <td className="px-3 py-2 text-right tabular">{c.vendas > 0 ? fmtBRL(c.cac) : "—"}</td>
                    <td className="px-3 py-2 text-right">
                      <button onClick={() => removeChannel(c.id)} className="text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {r.divergenciaInvestimento > 0.1 && (
          <div className="mt-3 flex items-center gap-2 rounded-md border border-yellow-500/30 bg-yellow-500/5 px-3 py-2 text-xs text-yellow-500">
            <AlertTriangle className="h-4 w-4" />
            Soma dos canais ({fmtBRL(r.investimentoTotal)}) diverge do investimento atual ({fmtBRL(s.investimentoAtualMensal)}) em{" "}
            {fmtPct(r.divergenciaInvestimento)}.
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          <ReadCard label="CAC geral" value={r.cacGeral > 0 ? fmtBRL(r.cacGeral) : "—"} />
          <ReadCard label="LTV" value={fmtBRL(r.ltv)} />
          <ReadCard label="Invest./Faturamento" value={fmtPct(r.prInvFatAtual)} />
          <ReadCard label="Gargalo (margem × %inv)" value={fmtBRL(r.gargalo)} />
          <ReadCard label="Investimento total" value={fmtBRL(r.investimentoTotal)} />
          <ReadCard label="CPA teto foco" value={fmtBRL(r.foco.cpaTeto)} />
        </div>

        <div className="mt-5 rounded-lg border bg-background/40 p-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Diagnóstico automático</p>
          <div className="space-y-2">
            {r.hipoteses.map((h, i) => (
              <div
                key={i}
                className={`flex items-start gap-2 rounded-md border px-3 py-2 text-sm ${
                  h.severity === "red"
                    ? "border-destructive/30 bg-destructive/5 text-destructive"
                    : h.severity === "yellow"
                      ? "border-yellow-500/30 bg-yellow-500/5 text-yellow-500"
                      : "border-success/30 bg-success/5 text-success"
                }`}
              >
                <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-current" />
                {h.texto}
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* 4. Metas de Funil */}
      <Section title="4. Metas de Funil" desc={`Baseado no produto foco: ${r.foco.nome}.`}>
        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={`Taxa Lead → MQL (${fmtPct(s.taxaLeadMql)})`}>
            <input
              type="range"
              min={5}
              max={100}
              value={s.taxaLeadMql * 100}
              onChange={(e) => patch({ taxaLeadMql: Number(e.target.value) / 100 })}
              className="h-2 w-full accent-primary"
            />
          </Field>
          <Field label={`Taxa MQL → SQL (${fmtPct(s.taxaMqlSql)})`}>
            <input
              type="range"
              min={5}
              max={100}
              value={s.taxaMqlSql * 100}
              onChange={(e) => patch({ taxaMqlSql: Number(e.target.value) / 100 })}
              className="h-2 w-full accent-primary"
            />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          <ReadCard label="Custo SQL" value={fmtBRL(r.custoSql)} />
          <ReadCard label="Custo MQL" value={fmtBRL(r.custoMql)} />
          <ReadCard label="CPL (Lead)" value={fmtBRL(r.cpl)} highlight />
          <ReadCard label="Meta SQL / mês" value={fmtNum(r.metaSql, 0)} />
          <ReadCard label="Meta MQL / mês" value={fmtNum(r.metaMql, 0)} />
          <ReadCard label="Meta Leads / mês" value={fmtNum(r.metaLeads, 0)} />
        </div>
      </Section>

      {/* 5. Projeção 6 Meses */}
      <Section title={`5. Projeção Meta SMART ${s.duracaoCicloMeses} Meses`} desc="Coração da aba: crescimento composto do investimento até o alvo.">
        <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          <ReadCard label="CPA ideal foco" value={fmtBRL(r.foco.cpaIdeal)} />
          <ReadCard label="Ticket foco" value={fmtBRL(r.foco.ticket)} />
          <ReadCard label="Investimento alvo" value={fmtBRL(r.investimentoAlvo)} highlight />
          <ReadCard label="Crescimento mensal" value={fmtPct(r.taxaCrescimentoMensal)} tone={r.taxaCrescimentoMensal < 0 ? "warn" : "success"} />
          <ReadCard label="Invest./Fat. alvo" value={fmtPct(r.prInvFatAlvo)} />
        </div>

        {r.taxaCrescimentoMensal < 0 && (
          <div className="mb-3 flex items-center gap-2 rounded-md border border-yellow-500/30 bg-yellow-500/5 px-3 py-2 text-xs text-yellow-500">
            <AlertTriangle className="h-4 w-4" />
            Cliente já investe acima do alvo — cenário de eficiência, não de escala.
          </div>
        )}

        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-background/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr className="border-b">
                <th className="px-3 py-2 text-left">Mês</th>
                <th className="px-3 py-2 text-right">Investimento</th>
                <th className="px-3 py-2 text-right">Vendas</th>
                <th className="px-3 py-2 text-right">Recompras</th>
                <th className="px-3 py-2 text-right">Total vendas</th>
                <th className="px-3 py-2 text-right">Faturamento</th>
              </tr>
            </thead>
            <tbody>
              {r.projecao.map((row) => (
                <tr key={row.mes} className="border-b last:border-0">
                  <td className="px-3 py-2 font-medium">Mês {row.mes}</td>
                  <td className="px-3 py-2 text-right tabular">{fmtBRL(row.investimento)}</td>
                  <td className="px-3 py-2 text-right tabular">{fmtNum(row.vendas, 0)}</td>
                  <td className="px-3 py-2 text-right tabular">{fmtNum(row.recompras, 0)}</td>
                  <td className="px-3 py-2 text-right tabular">{fmtNum(row.vendasTotal, 0)}</td>
                  <td className="px-3 py-2 text-right tabular text-primary">{fmtBRL(row.faturamento)}</td>
                </tr>
              ))}
              <tr className="bg-background/40 font-semibold">
                <td className="px-3 py-2">Total ciclo</td>
                <td className="px-3 py-2 text-right tabular">{fmtBRL(r.totalCiclo.investimento)}</td>
                <td className="px-3 py-2 text-right tabular">{fmtNum(r.totalCiclo.vendas, 0)}</td>
                <td className="px-3 py-2 text-right tabular">{fmtNum(r.totalCiclo.recompras, 0)}</td>
                <td className="px-3 py-2 text-right tabular">{fmtNum(r.totalCiclo.vendas + r.totalCiclo.recompras, 0)}</td>
                <td className="px-3 py-2 text-right tabular text-primary">{fmtBRL(r.totalCiclo.faturamento)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-6 rounded-lg border bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Faturamento vs Investimento</p>
            <AtingimentoBadge pct={r.atingimentoPct} />
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer>
              <ComposedChart data={r.projecao.map((p) => ({ mes: `M${p.mes}`, Faturamento: p.faturamento, Investimento: p.investimento }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="mes" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis yAxisId="left" stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
                <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  formatter={(v: number) => fmtBRL(v)}
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <ReferenceLine yAxisId="left" y={r.metaMarketingMensal} stroke="hsl(var(--primary))" strokeDasharray="4 4" label={{ value: "Meta", fill: "hsl(var(--primary))", fontSize: 11, position: "right" }} />
                <Bar yAxisId="left" dataKey="Faturamento" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="Investimento" stroke="hsl(var(--success))" strokeWidth={2} dot />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Section>
    </div>
  );
}

function clampPct(v: number) {
  return Math.max(0, Math.min(100, v)) / 100;
}

function Section({
  title,
  desc,
  action,
  children,
}: {
  title: string;
  desc?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          {desc && <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
function TextField({ label, children }: { label: string; children: React.ReactNode }) {
  return <Field label={label}>{children}</Field>;
}

function ReadCard({
  label,
  value,
  highlight,
  tone,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  tone?: "success" | "warn";
}) {
  return (
    <div
      className={`rounded-lg border px-3 py-2.5 ${
        highlight ? "border-primary/40 bg-primary/5" : "bg-background/40"
      }`}
    >
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p
        className={`mt-0.5 text-lg font-semibold tabular ${
          highlight ? "text-primary" : tone === "success" ? "text-success" : tone === "warn" ? "text-yellow-500" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function ProdRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <tr className="border-b">
      <td className="px-3 py-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</td>
      {children}
      <td className="bg-primary/5" />
    </tr>
  );
}
function CalcRow({
  label,
  values,
  avg,
  tone,
}: {
  label: string;
  values: string[];
  avg: string;
  tone?: "success" | "primary";
}) {
  const color = tone === "success" ? "text-success" : tone === "primary" ? "text-primary" : "";
  return (
    <tr className="border-b last:border-0">
      <td className="px-3 py-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</td>
      {values.map((v, i) => (
        <td key={i} className={`px-3 py-2 tabular ${color}`}>
          {v}
        </td>
      ))}
      <td className={`bg-primary/5 px-3 py-2 tabular ${color}`}>{avg}</td>
    </tr>
  );
}

function AtingimentoBadge({ pct }: { pct: number }) {
  const color =
    pct >= 1
      ? "bg-success/10 text-success border-success/30"
      : pct >= 0.8
        ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/30"
        : "bg-destructive/10 text-destructive border-destructive/30";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${color}`}>
      <Target className="h-3.5 w-3.5" /> Atingimento: {fmtPct(pct)}
    </span>
  );
}
