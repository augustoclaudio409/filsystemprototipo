import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useCRM, type Lead, type Stage, labelStage } from "@/stores/crm";
import { usePricing } from "@/stores/pricing";
import { computePricing } from "@/lib/pricing";
import { fmtBRL } from "@/lib/finance";
import { Plus, Trash2, Pencil, FileText, Send, X, Tag, Phone, Building2, Clock } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { NumberInput } from "@/components/NumberInput";

export const Route = createFileRoute("/_app/crm")({
  head: () => ({ meta: [{ title: "CRM · FIL SYSTEM" }] }),
  component: CRMPage,
});

const COLUMNS: { stage: Stage; titulo: string; cor: string }[] = [
  { stage: "novo", titulo: "Lead Novo", cor: "text-muted-foreground" },
  { stage: "mql", titulo: "MQL", cor: "text-blue-400" },
  { stage: "orcamento", titulo: "Orçamento (SQL)", cor: "text-warning" },
  { stage: "venda", titulo: "Venda Feita", cor: "text-success" },
];

function CRMPage() {
  const { leads, moveStage, remove } = useCRM();
  const [newOpen, setNewOpen] = useState(false);
  const [orcLead, setOrcLead] = useState<Lead | null>(null);
  const [detailLead, setDetailLead] = useState<Lead | null>(null);

  const onDrop = (stage: Stage) => (e: React.DragEvent) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    if (id) moveStage(id, stage);
  };

  return (
    <div className="mx-auto w-full max-w-[1600px] p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">CRM</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Pipeline comercial. Arraste o card para mover de coluna.
          </p>
        </div>
        <button
          onClick={() => setNewOpen(true)}
          className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Adicionar lead
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((col) => {
          const items = leads.filter((l) => l.stage === col.stage);
          const total = items.reduce((acc, l) => acc + (l.valor ?? 0), 0);
          return (
            <div
              key={col.stage}
              onDragOver={(e) => e.preventDefault()}
              onDrop={onDrop(col.stage)}
              className="flex flex-col rounded-xl border bg-card/60 p-3"
            >
              <header className="flex items-center justify-between px-1 pb-3">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-semibold uppercase tracking-wider ${col.cor}`}>{col.titulo}</span>
                  <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                    {items.length}
                  </span>
                </div>
                {total > 0 && <span className="text-[11px] tabular text-muted-foreground">{fmtBRL(total)}</span>}
              </header>
              <div className="flex min-h-[200px] flex-1 flex-col gap-2">
                {items.map((l) => (
                  <article
                    key={l.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData("text/plain", l.id)}
                    onClick={() => setDetailLead(l)}
                    className="group cursor-grab rounded-lg border bg-card p-3 transition hover:border-primary/40 active:cursor-grabbing"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{l.nome}</p>
                        {l.empresa && <p className="truncate text-xs text-muted-foreground">{l.empresa}</p>}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm("Excluir lead?")) remove(l.id);
                        }}
                        className="rounded p-1 text-muted-foreground opacity-0 transition group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {l.utm && (
                      <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                        <Tag className="h-2.5 w-2.5" /> {l.utm}
                      </div>
                    )}
                    {l.valor !== undefined && l.valor > 0 && (
                      <p className="mt-2 text-sm font-semibold tabular text-primary">{fmtBRL(l.valor)}</p>
                    )}
                    {col.stage === "orcamento" || l.orcamento ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOrcLead(l);
                        }}
                        className="mt-3 inline-flex h-7 w-full items-center justify-center gap-1.5 rounded-md border border-primary/40 bg-primary/10 text-xs font-medium text-primary transition hover:bg-primary/20"
                      >
                        {l.orcamento ? <Pencil className="h-3 w-3" /> : <FileText className="h-3 w-3" />}
                        {l.orcamento ? "Editar orçamento" : "Orçamento"}
                      </button>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOrcLead(l);
                        }}
                        className="mt-3 inline-flex h-7 w-full items-center justify-center gap-1.5 rounded-md border text-xs text-muted-foreground transition hover:border-primary/40 hover:text-primary"
                      >
                        <FileText className="h-3 w-3" /> Orçamento
                      </button>
                    )}
                  </article>
                ))}
                {items.length === 0 && (
                  <div className="grid flex-1 place-items-center rounded-lg border border-dashed text-xs text-muted-foreground">
                    Sem leads
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {newOpen && <NewLeadDialog onClose={() => setNewOpen(false)} />}
      {orcLead && <OrcamentoDialog lead={orcLead} onClose={() => setOrcLead(null)} />}
      {detailLead && <LeadDetailDialog lead={detailLead} onClose={() => setDetailLead(null)} />}
    </div>
  );
}

function NewLeadDialog({ onClose }: { onClose: () => void }) {
  const add = useCRM((s) => s.add);
  const [nome, setNome] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [telefone, setTelefone] = useState("");
  const [origem, setOrigem] = useState("Site");
  const [utm, setUtm] = useState("");
  const [stage, setStage] = useState<Stage>("novo");

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Novo lead</DialogTitle>
          <DialogDescription>Cadastre um lead manualmente no pipeline.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <Field label="Nome">
            <input value={nome} onChange={(e) => setNome(e.target.value)} className="input" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Empresa">
              <input value={empresa} onChange={(e) => setEmpresa(e.target.value)} className="input" />
            </Field>
            <Field label="WhatsApp">
              <input
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="55119..."
                className="input"
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Origem">
              <input value={origem} onChange={(e) => setOrigem(e.target.value)} className="input" />
            </Field>
            <Field label="UTM / Protocolo">
              <input value={utm} onChange={(e) => setUtm(e.target.value)} className="input" />
            </Field>
          </div>
          <Field label="Estágio inicial">
            <select value={stage} onChange={(e) => setStage(e.target.value as Stage)} className="input">
              <option value="novo">Lead Novo</option>
              <option value="mql">MQL</option>
              <option value="orcamento">Orçamento</option>
              <option value="venda">Venda Feita</option>
            </select>
          </Field>
        </div>
        <DialogFooter>
          <button onClick={onClose} className="btn-ghost">Cancelar</button>
          <button
            onClick={() => {
              if (!nome.trim()) return;
              add({ nome, empresa, telefone, origem, utm, stage });
              onClose();
            }}
            className="btn-primary"
          >
            Adicionar
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function OrcamentoDialog({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  const { products, condicoesPagamento } = usePricing();
  const setOrcamento = useCRM((s) => s.setOrcamento);

  const precos = useMemo(() => {
    const map: Record<string, number> = {};
    products.forEach((p) => {
      map[p.id] = computePricing({
        custo: p.custo,
        margemDesejadaPct: p.margemDesejadaPct,
        impostosPct: p.impostosPct,
        comissaoPct: p.comissaoPct,
        fretePct: p.fretePct,
        gatewayPct: p.gatewayPct,
      }).precoSugerido;
    });
    return map;
  }, [products]);

  const [qtds, setQtds] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    lead.orcamento?.itens.forEach((it) => (init[it.produtoId] = it.qtd));
    return init;
  });
  const [frete, setFrete] = useState(lead.orcamento?.frete ?? 0);

  const itens = products
    .map((p) => ({ produtoId: p.id, nome: p.nome, preco: precos[p.id] || 0, qtd: qtds[p.id] || 0 }))
    .filter((i) => i.qtd > 0);
  const subtotal = itens.reduce((s, i) => s + i.preco * i.qtd, 0);
  const total = subtotal + frete;

  const mensagem = useMemo(() => {
    const linhas = itens.map((i) => `- ${i.qtd}x ${i.nome} — ${fmtBRL(i.preco * i.qtd)}`).join("\n");
    return (
      `${lead.nome}! Segue seu orçamento:\n\n` +
      `${linhas}\n` +
      (frete > 0 ? `Frete: ${fmtBRL(frete)}\n` : "") +
      `\n*Total: ${fmtBRL(total)}*\n\n` +
      `${condicoesPagamento}\n\n` +
      `Podemos reservar a vaga e agendar a produção do seu pedido?`
    );
  }, [itens, frete, total, condicoesPagamento, lead.nome]);

  const enviar = () => {
    if (itens.length === 0) return;
    setOrcamento(lead.id, { itens, frete, total, enviadoEm: new Date().toISOString() });
    if (lead.telefone) {
      const phone = lead.telefone.replace(/\D/g, "");
      window.open(`https://wa.me/${phone}?text=${encodeURIComponent(mensagem)}`, "_blank");
    } else {
      navigator.clipboard?.writeText(mensagem);
      alert("Mensagem copiada para a área de transferência.");
    }
    onClose();
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Orçamento · {lead.nome}</DialogTitle>
          <DialogDescription>
            Selecione produtos e quantidades. O total será salvo automaticamente no card do lead.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_320px]">
          <div className="rounded-lg border">
            <table className="w-full text-sm">
              <thead className="text-xs uppercase tracking-wider text-muted-foreground">
                <tr className="border-b">
                  <th className="px-3 py-2 text-left">Produto</th>
                  <th className="px-3 py-2 text-right">Preço</th>
                  <th className="px-3 py-2 text-center w-24">Qtd</th>
                  <th className="px-3 py-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const q = qtds[p.id] || 0;
                  const sub = (precos[p.id] || 0) * q;
                  return (
                    <tr key={p.id} className="border-b last:border-0">
                      <td className="px-3 py-2">{p.nome}</td>
                      <td className="px-3 py-2 text-right tabular">{fmtBRL(precos[p.id] || 0)}</td>
                      <td className="px-3 py-2 text-center">
                        <input
                          type="number"
                          min={0}
                          value={q}
                          onChange={(e) => setQtds({ ...qtds, [p.id]: Math.max(0, Number(e.target.value)) })}
                          className="h-8 w-16 rounded-md border bg-input/30 px-2 text-center text-sm"
                        />
                      </td>
                      <td className="px-3 py-2 text-right tabular">{fmtBRL(sub)}</td>
                    </tr>
                  );
                })}
                {products.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-3 py-6 text-center text-xs text-muted-foreground">
                      Cadastre produtos na aba Precificação primeiro.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 rounded-lg border bg-card/50 p-4">
            <Field label="Frete (R$)">
              <NumberInput value={frete} onChange={setFrete} prefix="R$ " />
            </Field>
            <div className="space-y-1 border-t pt-3 text-sm">
              <Row label="Subtotal" value={fmtBRL(subtotal)} />
              <Row label="Frete" value={fmtBRL(frete)} />
              <div className="mt-2 flex items-baseline justify-between border-t pt-2">
                <span className="text-xs uppercase tracking-wider text-muted-foreground">Total</span>
                <span className="text-2xl font-semibold tabular text-primary">{fmtBRL(total)}</span>
              </div>
            </div>
            <div className="rounded-md border bg-background/40 p-2 text-[10px] text-muted-foreground">
              Condições: {condicoesPagamento.split("\n")[0]}
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-background/40 p-3 text-xs">
          <p className="mb-1 text-[10px] uppercase tracking-wider text-muted-foreground">Prévia da mensagem</p>
          <pre className="whitespace-pre-wrap font-sans">{mensagem}</pre>
        </div>

        <DialogFooter>
          <button onClick={onClose} className="btn-ghost">Cancelar</button>
          <button onClick={enviar} disabled={itens.length === 0} className="btn-primary disabled:opacity-50">
            <Send className="mr-1.5 h-3.5 w-3.5" /> Enviar orçamento
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function LeadDetailDialog({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{lead.nome}</DialogTitle>
          <DialogDescription>{labelStage(lead.stage)}</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          {lead.empresa && (
            <p className="flex items-center gap-2 text-muted-foreground">
              <Building2 className="h-3.5 w-3.5" /> {lead.empresa}
            </p>
          )}
          {lead.telefone && (
            <p className="flex items-center gap-2 text-muted-foreground">
              <Phone className="h-3.5 w-3.5" /> {lead.telefone}
            </p>
          )}
          {lead.utm && (
            <p className="flex items-center gap-2 text-muted-foreground">
              <Tag className="h-3.5 w-3.5" /> {lead.utm}
            </p>
          )}
          {lead.valor !== undefined && lead.valor > 0 && (
            <p className="text-lg font-semibold text-primary">{fmtBRL(lead.valor)}</p>
          )}
          <div>
            <p className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">Histórico</p>
            <ul className="space-y-2 border-l pl-4">
              {lead.historico.map((h, i) => (
                <li key={i} className="text-xs">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {new Date(h.ts).toLocaleString("pt-BR")}
                  </div>
                  <p className="mt-0.5">{h.texto}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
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
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="tabular">{value}</span>
    </div>
  );
}
