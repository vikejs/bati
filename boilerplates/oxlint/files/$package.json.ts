import { loadPackageJson, type TransformerProps } from "@batijs/core";

export default async function getPackageJson(props: TransformerProps): Promise<unknown> {
  const packageJson = await loadPackageJson(props, await import("../package.json").then((x) => x.default));

  const gitIgnore = props.meta.BATI_IS_CI || props.meta.BATI_SKIP_GIT ? "--ignore-path .gitignore " : "";
  const CWD = ".";
  return packageJson
    .setScript("lint", {
      value: `oxlint --type-aware ${gitIgnore}${CWD}`,
      precedence: 0,
    })
    .addDevDependencies(["oxlint", "oxlint-tsgolint"])
    // Loaded as a JS plugin by .oxlintrc.json (solid), never imported by the app.
    .addDevDependencies(["eslint-plugin-solid"], props.meta.BATI.has("solid"));
}
