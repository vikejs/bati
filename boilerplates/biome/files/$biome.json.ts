import type { TransformerProps } from "@batijs/core";
import type { Configuration, LinterConfiguration } from "@biomejs/wasm-nodejs";

export default async function getBiomeJson(props: TransformerProps): Promise<unknown> {
  const additionalLinter: Omit<LinterConfiguration, "enabled"> = {};
  const additionalConfig: Omit<Configuration, "vcs" | "assist" | "linter" | "formatter"> = {};

  if (props.meta.BATI.has("vue")) {
    additionalLinter.domains = {
      vue: "recommended",
    };
    // See https://biomejs.dev/internals/language-support/#html-super-languages-support
    additionalLinter.rules = {
      style: {
        useConst: "off",
        useImportType: "off",
      },
      correctness: {
        noUnusedVariables: "off",
        noUnusedImports: "off",
      },
    };
  }

  if (props.meta.BATI.has("react")) {
    additionalLinter.domains = {
      react: "recommended",
    };
    additionalConfig.overrides ??= [];
    additionalConfig.overrides.push({
      includes: ["**/+data.ts", "**/+data.js"],
      linter: {
        rules: {
          correctness: {
            useHookAtTopLevel: "off",
          },
        },
      },
    });
  }

  if (props.meta.BATI.has("solid")) {
    additionalLinter.domains = {
      solid: "recommended",
    };
  }

  if (props.meta.BATI.has("tailwindcss")) {
    additionalConfig.css ??= {};
    additionalConfig.css.parser ??= {};
    additionalConfig.css.parser.tailwindDirectives = true;
  }

  if (props.meta.BATI.has("tailwindcss") || props.meta.BATI.has("shadcn-ui")) {
    additionalConfig.overrides ??= [];
    additionalConfig.overrides.push({
      includes: ["**/*.css"],
      linter: {
        rules: {
          suspicious: {
            noUnknownAtRules: "off",
          },
        },
      },
    });
  }

  additionalConfig.files ??= {};
  additionalConfig.files.includes ??= [];

  if (props.meta.BATI.has("cloudflare")) {
    additionalConfig.files.includes.push("!worker-configuration.d.ts");
  }

  if (props.meta.BATI.has("vercel")) {
    additionalConfig.files.includes.push("!.vercel/*");
  }

  if (props.meta.BATI.has("edgeone")) {
    additionalConfig.files.includes.push("!.edgeone/*");
  }

  if (props.meta.BATI.has("netlify")) {
    additionalConfig.files.includes.push("!.netlify/*");
  }

  return {
    ...additionalConfig,
    $schema: "./node_modules/@biomejs/biome/configuration_schema.json",
    formatter: {
      indentStyle: "space",
    },
    linter: {
      enabled: true,
      ...additionalLinter,
      rules: {
        preset: "recommended",
        ...additionalLinter.rules,
      },
    },
    files: {
      ...additionalConfig.files,
      includes: [
        "**",
        "!*.cjs",
        "!*.js",
        "!*.mjs",
        "!*.spec.ts",
        "!**/*.ts.build-*.mjs",
        "!dist/*",
        "!node_modules/*",
        "!**/.DS_Store",
        // Static assets: biome only flags their missing a11y titles.
        "!**/*.svg",
        // Storybook's stock example components (same exclusion as the old eslint config).
        "!stories",
        ...additionalConfig.files.includes,
      ],
    },
    vcs: {
      enabled: true,
      clientKind: "git",
      useIgnoreFile: true,
    },
  };
}
