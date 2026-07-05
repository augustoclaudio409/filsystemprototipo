import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { usePricing } from "@/stores/pricing";
import { computePricing } from "@/lib/pricing";
import { fmtBRL, fmtPct, fmtNum } from "@/lib/finance";
import { NumberInput } from "@/components/NumberInput";
import { Tags, Trash2, Plus } from "lucide-react";

export const Route = createFileRoute("/_app/precificacao")({
  head: () => ({ meta: [{ title: "Precificação · FIL SYSTEM" }] }),
  component: PricingPage,
});

function PricingPage() {
  const { products, add, remove } = usePricing();
  const [nome, setNome] = useState("Novo produto");
  const [custo, setCusto] = useState(80);
  const [margem, setMargem] = useState(0.3);
  const [impostos, setImpostos] = useState(0.1);
  const [comissao, setComissao] = useState(0.05);
  const [frete, setFrete] = useState(0.03);
  const [gateway, setGateway] = useState(0.02);

  const result = useMemo(
    () =>
      computePricing({
        custo,
        margemDesejadaPct: margem,
        impostosPct: impostos,
        comissaoPct: comissao,
        fretePct: frete,
        gatewayPct: gateway,
      }),
    [custo, margem, impostos, comissao, frete, gateway],
  );

  const onSave = () => {
    add({ nome, custo, margemDesejadaPct: margem, impostosPct: impostos, comissaoPct: comissao, fretePct: frete, gatewayPct: gateway });
  };

  return (
    <div className="mx-auto w-full max-w-7xl p-6 lg:p-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
          <Tags className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Precificação de Produtos</h1>
          <p className="mt-1 text-sm text-muted-foreground">Calcule o preço ideal considerando custos, impostos e margem.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_380px]">
        <section className="rounded-xl border bg-card p-5">
          <h3 className="mb-4 text-sm font-semibold">Dados do produto</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Nome do produto</span>
              <input
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="h-10 w-full rounded-md border bg-input/30 px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
              />
            </label>
            <Field label="Custo">
              <NumberInput value={custo} onChange={setCusto} prefix="R$ " />
            </Field>
            <SliderField label="Margem desejada" value={margem} onChange={setMargem} max={0.8} />
            <SliderField label="Impostos" value={impostos} onChange={setImpostos} max={0.5} />
            <SliderField label="Comissão" value={comissao} onChange={setComissao} max={0.3} />
            <SliderField label="Frete embutido" value={frete} onChange={setFrete} max={0.3} />
            <SliderField label="Gateway / taxa" value={gateway} onChange={setGateway} max={0.15} />
          </div>

          <button
            onClick={onSave}
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:opacity-90"
          >
            <Plus className="h-4 w-4" /> Salvar produto
          </button>
        </section>

        <aside className="lg:sticky lg:top-20 self-start space-y-3 rounded-xl border bg-card p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Preço sugerido</p>
          <p className="text-4xl font-semibold tabular tracking-tight text-primary">{fmtBRL(result.precoSugerido)}</p>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <Stat label="Markup" value={`${fmtNum(result.markup, 2)}x`} />
            <Stat label="Lucro" value={fmtBRL(result.lucroUnitario)} />
            <Stat label="Margem real" value={fmtPct(result.margemReal)} />
          </div>

          <div className="mt-4 space-y-1.5">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Composição do preço</p>
            {result.composicao.map((c) => (
              <div key={c.label} className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{c.label}</span>
                <span className="tabular">
                  {fmtBRL(c.valor)} <span className="text-muted-foreground">({fmtPct(c.pct, 0)})</span>
                </span>
              </div>
            ))}
          </div>
        </aside>
      </div>

      <section className="mt-6 rounded-xl border bg-card">
        <header className="flex items-center justify-between border-b p-4">
          <h3 className="text-sm font-semibold">Produtos salvos</h3>
          <span className="text-xs text-muted-foreground">{products.length} item(s)</span>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase tracking-wider text-muted-foreground">
              <tr className="border-b">
                <th className="px-4 py-2.5 text-left">Nome</th>
                <th className="px-4 py-2.5 text-right">Custo</th>
                <th className="px-4 py-2.5 text-right">Preço sugerido</th>
                <th className="px-4 py-2.5 text-right">Margem real</th>
                <th className="px-4 py-2.5 text-right">Lucro</th>
                <th className="px-4 py-2.5"></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const r = computePricing({
                  custo: p.custo,
                  margemDesejadaPct: p.margemDesejadaPct,
                  impostosPct: p.impostosPct,
                  comissaoPct: p.comissaoPct,
                  fretePct: p.fretePct,
                  gatewayPct: p.gatewayPct,
                });
                return (
                  <tr key={p.id} className="border-b last:border-0 hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-medium">{p.nome}</td>
                    <td className="px-4 py-3 text-right tabular">{fmtBRL(p.custo)}</td>
                    <td className="px-4 py-3 text-right tabular text-primary">{fmtBRL(r.precoSugerido)}</td>
                    <td className="px-4 py-3 text-right tabular">{fmtPct(r.margemReal)}</td>
                    <td className="px-4 py-3 text-right tabular">{fmtBRL(r.lucroUnitario)}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => remove(p.id)} className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {products.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-muted-foreground">Nenhum produto salvo ainda.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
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

function SliderField({ label, value, onChange, max }: { label: string; value: number; onChange: (n: number) => void; max: number }) {
  return (
    <label className="block">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span className="text-xs tabular text-foreground">{(value * 100).toFixed(1)}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={max * 100}
        step={0.5}
        value={value * 100}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-muted accent-primary"
      />
    </label>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-background/40 p-2.5">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm font-semibold tabular">{value}</p>
    </div>
  );
}
