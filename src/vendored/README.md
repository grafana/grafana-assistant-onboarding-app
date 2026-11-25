# Vendored design primitives

Copies of the design primitives the plugin uses from `@grafana/axp-vendored`, a private package in the Grafana Assistant repository. They are copied unchanged except for import paths and index files:

- `tokens/tokens.css` declares the design tokens the styles read as `var(--…)` strings. It's the stylesheet `@grafana-design/design-tokens@0.3.1` (Grafana Labs) published.
- `tokens/GlobalCSSVariables.tsx` writes a component's own variables, per color mode, into a `<style>` tag. `tokens/types.ts` keeps only the types it uses.
- `icons/Icon` is the `Icon` wrapper, and `icons/Icons` holds the icons the plugin renders, from `@grafana-design/icons@0.7.0` (Grafana Labs). Most of the glyphs derive from Lucide; refer to `NOTICE` at the repository root.

Biome doesn't check this directory, so the copies keep their original formatting.
