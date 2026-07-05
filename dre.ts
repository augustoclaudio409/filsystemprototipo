import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useGeo, type UF } from "@/stores/geo";
import { usePricing } from "@/stores/pricing";
import { BrazilMap } from "@/components/BrazilMap";
import { KpiCard } from "@/components/KpiCard";
import { NumberInput } from "@/components/NumberInput";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Eye, ShoppingCart, TrendingUp, Pencil, X } from "lucide-react";
import { fmtBRL } from "@/lib/finance";

export const Route = createFileRoute("/_app/geolocalizacao")({
  head: () => ({ meta: [{ title: "Geolocalização · FIL SYSTEM" }] }),
  component: GeoPage,
});

function GeoPage() {
  const { rows, setMetric } = useGeo();
  const { products } = usePricing();
  const [metric, setMetric2] = useState<"visitas" | "compras">("visitas");
  const [selected, setSelected] = useState<UF | null>(null);

  const values = useMemo(() => {
    const m: Record<string, number> = {};
    rows.forEach((r) => (m[r.uf] = r[metric]));
    return m;
  }, [rows, metric]);

  const extra = useMemo(() => {
    const m: Record<string, { visitas: number; compras: number }> = {};
    rows.forEach((r) => (m[r.uf] = { visitas: r.visitas, compras: r.compras }));
    return m;
  }, [rows]);

  const totVisitas = rows.reduce((a, r) => a + r.visitas, 0);
  const totCompras = rows.reduce((a, r) => a + r.compras, 0);
  const convMedia = totVisitas > 0 ? (totCompras / totVisitas) * 100 : 0;

  const ranking = useMemo(
    () => [...rows].sort((a, b) => b[metric] - a[metric]).slice(0, 10),
    [rows, metric],
  );
  const rankMax = ranking[0]?.[metric] ?? 1;

  const selectedRow = selected ? rows.find((r) => r.uf === selected) : null;

  return (
    <div className="mx-auto w-full max-w-7xl p-6 lg:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Geolocalização</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Ranking por estado — visitas e compras extraídas das integrações de anúncios (pixels, tags e APIs).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex gap-1 rounded-md border bg-card p-1 text-xs">
            <button
              onClick={() => setMetric2("visitas")}
              className={`rounded px-3 py-1.5 ${metric === "visitas" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              Visitas
            </button>
            <button
              onClick={() => setMetric2("compras")}
              className={`rounded px-3 py-1.5 ${metric === "compras" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              Compras
            </button>
          </div>

          <Sheet>
            <SheetTrigger className="inline-flex h-8 items-center gap-1.5 rounded-md border bg-card px-3 text-xs text-muted-foreground hover:text-foreground">
              <Pencil className="h-3.5 w-3.5" />
              Editar dados
            </SheetTrigger>
            <SheetContent side="right" className="w-full max-w-md overflow-y-auto">
              <SheetHeader>
                <SheetTitle>Dados por estado</SheetTitle>
              </SheetHeader>
              <p className="mt-1 text-xs text-muted-foreground">
                Ajuste manualmente enquanto as integrações não estão conectadas.
              </p>
              <div className="mt-4 space-y-2">
                {rows.map((r) => (
                  <div key={r.uf} className="grid grid-cols-[40px_1fr_1fr] items-center gap-2">
                    <span className="text-sm font-semibold">{r.uf}</span>
                    <NumberInput
                      value={r.visitas}
                      onChange={(v) => setMetric(r.uf, "visitas", v)}
                    />
                    <NumberInput
                      value={r.compras}
                      onChange={(v) => setMetric(r.uf, "compras", v)}
                    />
                  </div>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <KpiCard label="Total de visitas" value={totVisitas.toLocaleString("pt-BR")} icon={<Eye className="h-4 w-4" />} />
        <KpiCard label="Total de compras" value={totCompras.toLocaleString("pt-BR")} icon={<ShoppingCart className="h-4 w-4" />} />
        <KpiCard label="Conversão média" value={`${convMedia.toFixed(2)}%`} icon={<TrendingUp className="h-4 w-4" />} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border bg-card p-4 lg:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Mapa do Brasil</h2>
            <span className="text-[11px] text-muted-foreground">Passe o mouse · clique no estado para detalhes</span>
          </div>
          <BrazilMap
            values={values}
            extra={extra}
            metricLabel={metric === "visitas" ? "Visitas" : "Compras"}
            onSelect={(uf) => setSelected(uf as UF)}
          />
        </div>

        <div className="rounded-xl border bg-card p-4">
          <h2 className="mb-3 text-sm font-semibold">Ranking Top 10 · {metric === "visitas" ? "Visitas" : "Compras"}</h2>
          <ol className="space-y-2.5">
            {ranking.map((r, i) => {
              const pct = (r[metric] / rankMax) * 100;
              return (
                <li key={r.uf} className="group">
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2">
                      <span className="w-4 text-muted-foreground tabular">{i + 1}</span>
                      <span className="font-semibold">{r.uf}</span>
                    </span>
                    <span className="tabular font-medium">{r[metric].toLocaleString("pt-BR")}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between gap-3">
              <span>
                {selectedRow?.uf} · Detalhes
              </span>
              <button onClick={() => setSelected(null)} className="text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            </DialogTitle>
          </DialogHeader>

          {selectedRow && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <MiniStat label="Visitas" value={selectedRow.visitas.toLocaleString("pt-BR")} />
                <MiniStat label="Compras" value={selectedRow.compras.toLocaleString("pt-BR")} />
                <MiniStat
                  label="Conversão"
                  value={
                    selectedRow.visitas > 0
                      ? `${((selectedRow.compras / selectedRow.visitas) * 100).toFixed(2)}%`
                      : "—"
                  }
                />
              </div>

              <section>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Compras por produto
                </h3>
                {products.length === 0 ? (
                  <p className="text-xs text-muted-foreground">Cadastre produtos na aba Precificação.</p>
                ) : (
                  <div className="overflow-hidden rounded-lg border">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
                        <tr>
                          <th className="px-3 py-2 text-left">Produto</th>
                          <th className="px-3 py-2 text-right">Vendas</th>
                          <th className="px-3 py-2 text-right">Receita</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.slice(0, 8).map((p, idx) => {
                          const share = pseudoShare(selectedRow.uf, idx, products.length);
                          const vendas = Math.round(selectedRow.compras * share);
                          const receita = vendas * (p.custo * (1 + (p.margemDesejadaPct || 0.4)));
                          return (
                            <tr key={p.id} className="border-t">
                              <td className="px-3 py-2">{p.nome}</td>
                              <td className="px-3 py-2 text-right tabular">{vendas}</td>
                              <td className="px-3 py-2 text-right tabular">{fmtBRL(receita)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <section>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Criativos com melhor desempenho
                </h3>
                <p className="text-xs text-muted-foreground">
                  Disponível assim que conectar Meta Ads, Google Ads, TikTok Ads ou GA4 em Configurações.
                </p>
              </section>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-background/40 p-3">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-lg font-semibold tabular">{value}</p>
    </div>
  );
}

// Distribuição pseudo-determinística por produto/UF enquanto não há dado real.
function pseudoShare(uf: string, i: number, n: number) {
  const h = (uf.charCodeAt(0) + uf.charCodeAt(1) + i * 7) % 100;
  const base = 1 / n;
  return base * (0.6 + (h / 100) * 0.8);
}
