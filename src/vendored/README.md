# Vendored design primitives

Copies of the design primitives the plugin uses from `@grafana/axp-vendored`, a private package in the Grafana Assistant repository. They are copied unchanged except for import paths and index files:

- `icons/Icon/types.ts` keeps the `SVGComponent` type the icons share.
- `icons/Icons` holds the icons the plugin renders, from `@grafana-design/icons@0.7.0` (Grafana Labs). Most of the glyphs derive from Lucide; refer to `NOTICE` at the repository root.

The plugin draws the icons with the kit's `Glyph` in `src/kit`, which sets their size and stroke. To add an icon, copy its component from `@grafana-design/icons@0.7.0` in the same form and export it from `icons/Icons/index.ts`.

Biome doesn't check this directory, so the copies keep their original formatting.
