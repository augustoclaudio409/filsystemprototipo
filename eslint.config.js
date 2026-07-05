import { create } from "zustand";
import { persist } from "zustand/middleware";

export type UF =
  | "AC" | "AL" | "AP" | "AM" | "BA" | "CE" | "DF" | "ES" | "GO"
  | "MA" | "MT" | "MS" | "MG" | "PA" | "PB" | "PR" | "PE" | "PI"
  | "RJ" | "RN" | "RS" | "RO" | "RR" | "SC" | "SP" | "SE" | "TO";

export type GeoRow = { uf: UF; visitas: number; compras: number };

const SEED: GeoRow[] = [
  { uf: "SP", visitas: 12840, compras: 512 },
  { uf: "RJ", visitas: 7320, compras: 268 },
  { uf: "MG", visitas: 5980, compras: 214 },
  { uf: "RS", visitas: 4210, compras: 152 },
  { uf: "PR", visitas: 3860, compras: 141 },
  { uf: "SC", visitas: 3120, compras: 128 },
  { uf: "BA", visitas: 2980, compras: 88 },
  { uf: "DF", visitas: 2210, compras: 79 },
  { uf: "GO", visitas: 1980, compras: 61 },
  { uf: "PE", visitas: 1840, compras: 52 },
  { uf: "CE", visitas: 1720, compras: 48 },
  { uf: "ES", visitas: 1410, compras: 44 },
  { uf: "PA", visitas: 1180, compras: 32 },
  { uf: "MT", visitas: 980, compras: 28 },
  { uf: "MS", visitas: 870, compras: 24 },
  { uf: "MA", visitas: 720, compras: 18 },
  { uf: "PB", visitas: 640, compras: 16 },
  { uf: "RN", visitas: 610, compras: 15 },
  { uf: "AL", visitas: 520, compras: 12 },
  { uf: "PI", visitas: 480, compras: 10 },
  { uf: "SE", visitas: 410, compras: 9 },
  { uf: "AM", visitas: 390, compras: 8 },
  { uf: "TO", visitas: 320, compras: 6 },
  { uf: "RO", visitas: 240, compras: 5 },
  { uf: "AC", visitas: 140, compras: 3 },
  { uf: "AP", visitas: 120, compras: 2 },
  { uf: "RR", visitas: 90, compras: 1 },
];

type State = {
  rows: GeoRow[];
  setMetric: (uf: UF, campo: "visitas" | "compras", valor: number) => void;
  reset: () => void;
};

export const useGeo = create<State>()(
  persist(
    (set) => ({
      rows: SEED,
      setMetric: (uf, campo, valor) =>
        set((s) => ({
          rows: s.rows.map((r) => (r.uf === uf ? { ...r, [campo]: valor } : r)),
        })),
      reset: () => set({ rows: SEED }),
    }),
    { name: "fs-geo-v1" },
  ),
);
