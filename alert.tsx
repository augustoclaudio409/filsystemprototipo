import * as React from "react";
import { NumericFormat } from "react-number-format";
import { cn } from "@/lib/utils";

type Props = {
  value: number;
  onChange: (v: number) => void;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
  placeholder?: string;
};

export function NumberInput({ value, onChange, prefix, suffix, decimals = 2, className, placeholder }: Props) {
  return (
    <NumericFormat
      value={isFinite(value) ? value : 0}
      onValueChange={(v) => onChange(v.floatValue ?? 0)}
      thousandSeparator="."
      decimalSeparator=","
      decimalScale={decimals}
      fixedDecimalScale={false}
      allowNegative={false}
      prefix={prefix}
      suffix={suffix}
      placeholder={placeholder}
      className={cn(
        "h-10 w-full rounded-md border bg-input/30 px-3 text-sm tabular outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30",
        className,
      )}
    />
  );
}
