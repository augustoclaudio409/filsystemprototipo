import { useMemo, useState } from "react";
import { BR_STATES } from "@/data/brStates";

type Props = {
  values: Record<string, number>;
  extra?: Record<string, { visitas: number; compras: number }>;
  onSelect?: (uf: string) => void;
  metricLabel: string;
};

export function BrazilMap({ values, extra, onSelect, metricLabel }: Props) {
  const [hover, setHover] = useState<{ uf: string; x: number; y: number } | null>(null);

  const max = useMemo(() => Math.max(1, ...Object.values(values)), [values]);

  const fillFor = (uf: string) => {
    const v = values[uf] ?? 0;
    if (v <= 0) return "color-mix(in oklab, var(--muted) 60%, transparent)";
    const t = Math.pow(v / max, 0.6); // ease
    const pct = Math.round(15 + t * 75); // 15..90
    return `color-mix(in oklab, var(--primary) ${pct}%, var(--card))`;
  };

  return (
    <div className="relative w-full">
      <svg
        viewBox="0 0 1000 1000"
        className="h-auto w-full"
        role="img"
        aria-label="Mapa do Brasil"
      >
        <g>
          {BR_STATES.map((s) => {
            const isHover = hover?.uf === s.uf;
            return (
              <path
                key={s.uf}
                d={s.d}
                fill={fillFor(s.uf)}
                stroke={isHover ? "var(--primary)" : "color-mix(in oklab, var(--border) 80%, transparent)"}
                strokeWidth={isHover ? 2 : 0.8}
                className="cursor-pointer transition-[stroke,stroke-width] duration-150"
                onMouseMove={(e) => {
                  const rect = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
                  setHover({ uf: s.uf, x: e.clientX - rect.left, y: e.clientY - rect.top });
                }}
                onMouseLeave={() => setHover(null)}
                onClick={() => onSelect?.(s.uf)}
              />
            );
          })}
        </g>
      </svg>

      {hover && (
        <div
          className="pointer-events-none absolute z-10 min-w-[160px] rounded-lg border bg-popover/95 p-2.5 text-xs shadow-lg backdrop-blur"
          style={{ left: hover.x + 12, top: hover.y + 12 }}
        >
          <div className="mb-1 flex items-center justify-between gap-3">
            <span className="font-semibold">{hover.uf}</span>
            <span className="text-muted-foreground">{metricLabel}</span>
          </div>
          {extra && extra[hover.uf] ? (
            <div className="space-y-0.5 tabular">
              <Line label="Visitas" value={extra[hover.uf].visitas} />
              <Line label="Compras" value={extra[hover.uf].compras} />
              <Line
                label="Conv."
                value={
                  extra[hover.uf].visitas > 0
                    ? `${((extra[hover.uf].compras / extra[hover.uf].visitas) * 100).toFixed(2)}%`
                    : "—"
                }
              />
            </div>
          ) : (
            <div className="tabular">{values[hover.uf] ?? 0}</div>
          )}
          <div className="mt-1.5 text-[10px] text-muted-foreground">Clique para ver detalhes</div>
        </div>
      )}
    </div>
  );
}

function Line({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{typeof value === "number" ? value.toLocaleString("pt-BR") : value}</span>
    </div>
  );
}
