"use client";

import { ReactNode } from "react";

type FormFieldProps = {
  label: string;
  description?: string;
  input: ReactNode;
};

export function FormField({ label, description, input }: FormFieldProps) {
  return (
    <label className="flex flex-col gap-2 rounded-2xl border border-zinc-200 bg-white/70 p-5 shadow-sm transition focus-within:border-zinc-400 focus-within:ring-2 focus-within:ring-zinc-200 dark:border-white/10 dark:bg-black/30 dark:focus-within:border-white/30 dark:focus-within:ring-white/10">
      <span className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        {label}
      </span>
      {description ? (
        <span className="text-sm text-zinc-600 dark:text-zinc-300">
          {description}
        </span>
      ) : null}
      {input}
    </label>
  );
}
