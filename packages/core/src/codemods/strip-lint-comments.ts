import { defineCodemod } from "@codegraft/codemod";
import type { GrammarId } from "@codegraft/core";
import type { BatiContext } from "./context.js";

/** Linter directive comments, and the feature that owns them. */
const DIRECTIVES = [
  { pattern: /eslint-(?:disable|enable)/, flag: "eslint" },
  { pattern: /biome-ignore/, flag: "biome" },
  { pattern: /oxlint-(?:disable|enable)/, flag: "oxlint" },
] as const;

const ANY_DIRECTIVE = new RegExp(DIRECTIVES.map(({ pattern }) => pattern.source).join("|"));

/**
 * Remove the directive comments of every linter the user didn't pick — the AST-aware replacement for
 * Bati's regex sweep (only real comments, never a string that happens to contain the text).
 */
export const stripLintComments = defineCodemod<BatiContext>((root, ctx) => {
  root.findComments(ANY_DIRECTIVE).forEach((comment) => {
    const directive = DIRECTIVES.find(({ pattern }) => pattern.test(comment.text));
    if (directive && !ctx.BATI.has(directive.flag)) comment.remove();
  });
});

export const targets: GrammarId[] = ["javascript", "typescript", "tsx", "css", "html"];
