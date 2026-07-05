import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { usePricing } from "@/stores/pricing";
import { Facebook, Search, BarChart3, Linkedin, Music2, Code2, Plug, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/_app/configuracoes")({
  head: () => ({ meta: [{ title: "Configurações · FIL SYSTEM" }] }),
  component: SettingsPage,
});

type Integration = { id: string; nome: string; descricao: string; icon: React.ReactNode; cor: string };

const INTEGRATIONS: Integration[] = [
  { id: "meta", nome: "Meta Ads", descricao: "Importar gastos de Facebook e Instagram para o dashboard.", icon: <Facebook className="h-5 w-5" />, cor: "text-blue-500" },
  { id: "google", nome: "Google Ads", descricao: "Importar gastos de Search, Display e YouTube.", icon: <Search className="h-5 w-5" />, cor: "text-yellow-500" },
  { id: "ga4", nome: "Google Analytics 4", descricao: "Sessões, conversões e atribuição.", icon: <BarChart3 className="h-5 w-5" />, cor: "text-orange-500" },
  { id: "pinterest", nome: "Pinterest Ads", descricao: "Importar gastos e métricas do Pinterest.", icon: <Plug className="h-5 w-5" />, cor: "text-red-500" },
  { id: "linkedin", nome: "LinkedIn Ads", descricao: "Importar gastos de campanhas B2B.", icon: <Linkedin className="h-5 w-5" />, cor: "text-sky-500" },
  { id: "tiktok", nome: "TikTok Ads", descricao: "Importar gastos e ROAS de campanhas.", icon: <Music2 className="h-5 w-5" />, cor: "text-pink-500" },
  { id: "gtm", nome: "Google Tag Manager", descricao: "Container para tags e eventos.", icon: <Code2 className="h-5 w-5" />, cor: "text-emerald-500" },
];

function SettingsPage() {
  const { condicoesPagamento, setCondicoes } = usePricing();
  const [connected, setConnected] = useState<Record<string, boolean>>({});

  return (
    <div className="mx-auto w-full max-w-5xl p-6 lg:p-8">
      <h1 className="text-3xl font-semibold tracking-tight">Configurações</h1>
      <p className="mt-1 text-sm text-muted-foreground">Preferências do workspace e integrações.</p>

      <div className="mt-6 space-y-4">
        <Section title="Empresa">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Nome da empresa">
              <input defaultValue="Minha Empresa" className="input" />
            </Field>
            <Field label="Moeda">
              <input defaultValue="BRL (R$)" disabled className="input opacity-70" />
            </Field>
          </div>
        </Section>

        <Section title="Condições de pagamento padrão (usadas no orçamento)">
          <textarea
            value={condicoesPagamento}
            onChange={(e) => setCondicoes(e.target.value)}
            rows={3}
            className="input min-h-[80px] resize-y py-2"
          />
        </Section>

        <Section title="Integrações de mídia e analytics">
          <p className="mb-3 text-xs text-muted-foreground">
            Conecte suas contas para importar gastos automaticamente ao dashboard.
          </p>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {INTEGRATIONS.map((i) => {
              const isConnected = connected[i.id];
              return (
                <div key={i.id} className="flex items-start gap-3 rounded-lg border bg-background/40 p-4">
                  <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-card ${i.cor}`}>{i.icon}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold">{i.nome}</p>
                      {isConnected ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-medium text-success">
                          <CheckCircle2 className="h-3 w-3" /> Conectado
                        </span>
                      ) : (
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                          Não conectado
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{i.descricao}</p>
                    <button
                      onClick={() => {
                        setConnected((s) => ({ ...s, [i.id]: !s[i.id] }));
                        if (!isConnected) alert("Integração em breve. Em produção, abriremos o OAuth da plataforma.");
                      }}
                      className={`mt-3 inline-flex h-8 items-center rounded-md px-3 text-xs font-medium transition ${
                        isConnected
                          ? "border bg-card hover:bg-destructive/10 hover:text-destructive"
                          : "bg-primary text-primary-foreground hover:opacity-90"
                      }`}
                    >
                      {isConnected ? "Desconectar" : "Conectar"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </Section>

        <Section title="Aparência">
          <p className="text-xs text-muted-foreground">Dark mode ativado por padrão. Tema claro em breve.</p>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border bg-card p-5">
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>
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
