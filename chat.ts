import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useChat } from "@/stores/chat";
import { Search, Send, Phone, Video, MoreVertical, Smile, Paperclip } from "lucide-react";

export const Route = createFileRoute("/_app/conversas")({
  head: () => ({ meta: [{ title: "Conversas · FIL SYSTEM" }] }),
  component: ConversasPage,
});

function ConversasPage() {
  const { conversations, selectedId, select, send } = useChat();
  const [q, setQ] = useState("");
  const [draft, setDraft] = useState("");

  const filtered = useMemo(
    () => conversations.filter((c) => c.nome.toLowerCase().includes(q.toLowerCase())),
    [conversations, q],
  );
  const current = conversations.find((c) => c.id === selectedId) ?? null;

  const onSend = () => {
    if (!draft.trim() || !current) return;
    send(current.id, draft.trim());
    setDraft("");
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] w-full overflow-hidden bg-background">
      {/* Lista */}
      <aside className="flex w-[320px] shrink-0 flex-col border-r bg-card/40">
        <header className="border-b p-3">
          <h2 className="px-1 pb-2 text-lg font-semibold">Conversas</h2>
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar conversa..."
              className="h-9 w-full rounded-md border bg-input/30 pl-8 pr-3 text-sm outline-none focus:border-primary"
            />
          </div>
        </header>
        <ul className="flex-1 overflow-y-auto">
          {filtered.map((c) => {
            const last = c.messages[c.messages.length - 1];
            return (
              <li key={c.id}>
                <button
                  onClick={() => select(c.id)}
                  className={`flex w-full items-start gap-3 border-b px-3 py-3 text-left transition hover:bg-white/[0.02] ${
                    selectedId === c.id ? "bg-white/[0.04]" : ""
                  }`}
                >
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/15 text-sm font-semibold text-primary">
                    {c.nome
                      .split(" ")
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-sm font-medium">{c.nome}</p>
                      {last && (
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(last.ts).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs text-muted-foreground">
                        {last ? (last.from === "me" ? "Você: " : "") + last.text : ""}
                      </p>
                      {c.naoLidas > 0 && (
                        <span className="grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                          {c.naoLidas}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
          {filtered.length === 0 && (
            <li className="p-6 text-center text-xs text-muted-foreground">Nenhuma conversa.</li>
          )}
        </ul>
      </aside>

      {/* Chat */}
      <section className="flex min-w-0 flex-1 flex-col">
        {current ? (
          <>
            <header className="flex h-14 items-center gap-3 border-b bg-card/40 px-4">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                {current.nome
                  .split(" ")
                  .slice(0, 2)
                  .map((n) => n[0])
                  .join("")}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{current.nome}</p>
                <p className="truncate text-[11px] text-muted-foreground">{current.status ?? current.telefone}</p>
              </div>
              <div className="ml-auto flex items-center gap-1 text-muted-foreground">
                <button className="rounded p-2 hover:bg-white/[0.04]"><Phone className="h-4 w-4" /></button>
                <button className="rounded p-2 hover:bg-white/[0.04]"><Video className="h-4 w-4" /></button>
                <button className="rounded p-2 hover:bg-white/[0.04]"><MoreVertical className="h-4 w-4" /></button>
              </div>
            </header>

            <div className="flex-1 space-y-2 overflow-y-auto bg-[radial-gradient(circle_at_top,_color-mix(in_oklab,var(--primary)_5%,transparent),_transparent_50%)] p-6">
              {current.messages.map((m) => (
                <div key={m.id} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[70%] rounded-2xl px-3.5 py-2 text-sm shadow-sm ${
                      m.from === "me"
                        ? "rounded-br-sm bg-primary text-primary-foreground"
                        : "rounded-bl-sm bg-card border"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{m.text}</p>
                    <p className={`mt-1 text-[10px] ${m.from === "me" ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                      {new Date(m.ts).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <footer className="flex items-center gap-2 border-t bg-card/40 p-3">
              <button className="rounded p-2 text-muted-foreground hover:bg-white/[0.04]"><Smile className="h-5 w-5" /></button>
              <button className="rounded p-2 text-muted-foreground hover:bg-white/[0.04]"><Paperclip className="h-5 w-5" /></button>
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onSend()}
                placeholder="Digite uma mensagem"
                className="h-10 flex-1 rounded-full border bg-input/30 px-4 text-sm outline-none focus:border-primary"
              />
              <button
                onClick={onSend}
                className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground transition hover:opacity-90"
              >
                <Send className="h-4 w-4" />
              </button>
            </footer>
          </>
        ) : (
          <div className="grid flex-1 place-items-center text-sm text-muted-foreground">
            Selecione uma conversa para começar.
          </div>
        )}
      </section>
    </div>
  );
}
