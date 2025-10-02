import { ComplexityEstimate } from "@/data/types";

const loopRegex = /(for|while|do)\s*\(/gi;
const higherOrderRegex = /\.(forEach|map|reduce|filter|every|some)\s*\(/gi;
const sortRegex = /\b(sort|sorted|orderBy)\s*\(/i;
const divideAndConquerRegex = /(n\s*[\/:]*=\s*2)|(Math\.(log|floor)\s*\()/i;
const recursionRegex = /function\s+([a-zA-Z0-9_]+)[\s\S]*?\1\s*\(|(?:const|let|var)\s+([a-zA-Z0-9_]+)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>[\s\S]*?\2\s*\(/i;

function stripComments(code: string) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/([^:])\/\/.*$/gm, "$1")
    .trim();
}

function detectNestedLoops(cleanCode: string) {
  const lines = cleanCode.split(/\n|;/);
  let currentDepth = 0;
  let maxDepth = 0;

  for (const line of lines) {
    const openBraces = (line.match(/[\[{(]/g) || []).length;
    const closeBraces = (line.match(/[\]})]/g) || []).length;

    if (loopRegex.test(line) || higherOrderRegex.test(line)) {
      currentDepth += 1;
      maxDepth = Math.max(maxDepth, currentDepth);
    }

    currentDepth += openBraces - closeBraces;
    if (currentDepth < 0) currentDepth = 0;

    loopRegex.lastIndex = 0;
    higherOrderRegex.lastIndex = 0;
  }

  return maxDepth;
}

export function estimateComplexity(code: string): ComplexityEstimate {
  if (!code.trim()) {
    return {
      notation: "O(1)",
      confidence: "low",
      explanation: "No executable code detected.",
      signals: ["Empty snippet"],
    };
  }

  const cleanCode = stripComments(code);
  const normalized = cleanCode.toLowerCase();
  const signals: string[] = [];

  const loopMatches = [...cleanCode.matchAll(loopRegex)];
  const higherOrderMatches = [...cleanCode.matchAll(higherOrderRegex)];
  const totalLoops = loopMatches.length + higherOrderMatches.length;

  const nestedDepth = detectNestedLoops(cleanCode);
  const hasSort = sortRegex.test(normalized);
  const hasDivide = divideAndConquerRegex.test(cleanCode);
  const hasRecursion = recursionRegex.test(cleanCode);

  let notation = "O(1)";
  let confidence: ComplexityEstimate["confidence"] = "medium";
  let explanation = "Constant time detected because no clear iteration or recursion was found.";

  if (totalLoops === 0 && !hasRecursion) {
    confidence = "low";
    signals.push("No loops", "No recursion");
  } else {
    if (hasSort) {
      notation = "O(n log n)";
      confidence = "high";
      explanation = "Sorting operation detected, typically O(n log n).";
      signals.push("Built-in sort usage");
    }

    if (nestedDepth >= 2) {
      notation = nestedDepth >= 3 ? "O(n^3)" : "O(n^2)";
      confidence = "high";
      explanation = `Detected nested loops up to depth ${nestedDepth}.`;
      signals.push(`Nested loops depth ${nestedDepth}`);
    } else if (totalLoops > 0) {
      notation = "O(n)";
      confidence = "medium";
      explanation = "Detected a single layer of iteration over input size.";
      signals.push(`${totalLoops} loop(s)`);
    }

    if (hasDivide) {
      if (hasRecursion || notation === "O(n log n)") {
        notation = "O(n log n)";
        confidence = "medium";
        explanation = "Divide-and-conquer pattern combined with iteration/recursion.";
      } else {
        notation = "O(log n)";
        confidence = "medium";
        explanation = "Loop or recursion dividing work roughly in half each step.";
      }
      signals.push("Divide-and-conquer pattern");
    }

    if (hasRecursion && notation === "O(1)") {
      notation = "O(n)";
      confidence = "low";
      explanation = "Recursion detected without additional structural info.";
      signals.push("Recursive call");
    } else if (hasRecursion) {
      signals.push("Recursive call");
    }
  }

  if (totalLoops === 0 && hasRecursion) {
    notation = hasDivide ? "O(log n)" : "O(n)";
    explanation = hasDivide
      ? "Recursive approach reducing problem size geometrically."
      : "Recursive calls likely traverse input linearly.";
    confidence = "medium";
  }

  if (notation === "O(1)" && totalLoops === 0 && !hasRecursion) {
    explanation = "No loops, recursion, or data-dependent operations detected.";
  }

  if (signals.length === 0) {
    signals.push("Heuristic fallback");
  }

  return {
    notation,
    confidence,
    explanation,
    signals,
  };
}
