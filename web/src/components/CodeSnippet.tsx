"use client";

import { useState } from "react";

type CodeSnippetProps = {
  title: string;
  description?: string;
  filename?: string;
  language?: string;
  value: string;
};

export function CodeSnippet({
  title,
  description,
  filename,
  language = "text",
  value,
}: CodeSnippetProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (error) {
      console.error("Failed to copy snippet", error);
    }
  };

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white/80 shadow-sm backdrop-blur dark:border-white/10 dark:bg-black/40">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-6 py-4 dark:border-white/10">
        <div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
            {title}
          </h3>
          {description ? (
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {description}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium text-zinc-700 transition hover:border-zinc-500 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-zinc-500 dark:hover:text-white"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </header>
      <div className="relative">
        {filename ? (
          <div className="absolute right-4 top-4 rounded bg-zinc-900/80 px-2 py-1 text-xs font-medium text-zinc-100 shadow-inner dark:bg-zinc-100/20 dark:text-zinc-100">
            {filename}
          </div>
        ) : null}
        <pre className="overflow-x-auto bg-zinc-900/90 px-6 py-5 text-sm leading-relaxed text-white dark:bg-zinc-950/90">
          <code className={`language-${language}`}>{value}</code>
        </pre>
      </div>
    </section>
  );
}
