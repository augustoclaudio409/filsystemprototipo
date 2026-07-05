import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  value: string;
  hint?: string;
  icon?: React.ReactNode;
  tone?: "default" | "success" | "warning" | "destructive" | "primary";
  className?: string;
};

const toneRing: Record<NonNullable<Props["tone"]>, string> = {
  default: "from-white/5",
  primary: "from-primary/20",
  success: "from-success/20",
  warning: "from-warning/20",
  destructive: "from-destructive/20",
};

export function KpiCard({ label, value, hint, icon, tone = "default", className }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={cn(
        "group relative overflow-hidden rounded-xl border bg-card p-5 transition hover:border-white/20",
        className,
      )}
    >
      <div className={cn("pointer-events-none absolute inset-0 bg-gradient-to-br to-transparent opacity-60", toneRing[tone])} />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="mt-2 truncate text-2xl font-semibold tabular tracking-tight">{value}</p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        {icon && (
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-white/5 text-muted-foreground transition group-hover:text-foreground">
            {icon}
          </div>
        )}
      </div>
    </motion.div>
  );
}
