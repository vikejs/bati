import type { TransformerProps } from "@batijs/core";

export default async function getPackageJson(props: TransformerProps): Promise<unknown> {
  const split = props.target.split(/[\\/]/);
  split.pop();
  // Single source of truth for the versions this boilerplate shares with the others.
  const { devDependencies } = (await import("../package.json")).default;

  return {
    name: split.pop(),
    scripts: {
      dev: "vike dev",
      build: "vike build",
      preview: "vike build && vike preview",
    },
    dependencies: {
      vike: devDependencies.vike,
    },
    devDependencies: {
      // Netlify's bundler (`zip-it-and-ship-it` → precinct → detective-typescript) imports the
      // TypeScript compiler API, which TS 7 does not ship, so Netlify apps stay on TS 6.
      typescript: props.meta.BATI.has("netlify") ? "^6.0.3" : "^7.1.2",
      vite: devDependencies.vite,
    },
    type: "module",
  };
}
