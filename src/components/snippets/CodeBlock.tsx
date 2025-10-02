"use client";

import { memo } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import nightOwl from "react-syntax-highlighter/dist/esm/styles/prism/night-owl";

import { cn } from "@/lib/utils";

const codeTheme = {
  ...nightOwl,
  'pre[class*="language-"]': {
    ...nightOwl['pre[class*="language-"]'],
    background: "transparent",
    color: "inherit",
    fontSize: "0.85rem",
    lineHeight: 1.7,
    margin: 0,
  },
  'code[class*="language-"]': {
    ...nightOwl['code[class*="language-"]'],
    background: "transparent",
    color: "inherit",
    textShadow: "none",
  },
};

export type CodeBlockProps = {
  code: string;
  language?: string;
  showLineNumbers?: boolean;
  className?: string;
};

const CodeBlockComponent = ({
  code,
  language = "typescript",
  showLineNumbers = true,
  className,
}: CodeBlockProps) => {
  const languageLabel = language.toUpperCase();

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border/60 bg-[#0d1024] text-slate-100 shadow-lg shadow-black/10",
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-white/5 bg-gradient-to-r from-violet-950/60 via-violet-900/40 to-transparent px-5 py-3">
        <span className="text-xs font-semibold uppercase tracking-[0.35em] text-violet-100">
          {languageLabel}
        </span>
        <span className="text-[11px] text-violet-200/70">Snippet preview</span>
      </div>
      <SyntaxHighlighter
        language={language.toLowerCase()}
        style={codeTheme}
        showLineNumbers={showLineNumbers}
        wrapLines
        customStyle={{
          background: "transparent",
          padding: "1.75rem 2rem",
        }}
        lineNumberStyle={{
          minWidth: "2.25rem",
          paddingRight: "0.75rem",
          color: "rgba(226, 232, 240, 0.4)",
          fontSize: "0.7rem",
        }}
        codeTagProps={{
          style: {
            fontFamily: "var(--font-mono)",
          },
        }}
      >
        {code.trimEnd()}
      </SyntaxHighlighter>
    </div>
  );
};

export const CodeBlock = memo(CodeBlockComponent);
