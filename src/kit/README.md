# Kit

A slice of the Grafana Assistant's design kit: the palette, surfaces, state language, buttons and card art the onboarding is built from, so it looks and behaves like the Assistant it introduces. It's ported from `apps/plugin/src/kit` in the Grafana Assistant repository (commit `db0fd9803f2`), which also holds the design guidance these rules come from.

The Assistant's kit draws only in light mode. This plugin renders inside Grafana's dark and light themes, so `theme.ts` adds the dark-mode values the guidance gives for each part.

## What's here

| Part                           | What it's for                                                                                                                                                          |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `palette.ts`, `foundations.ts` | The palette in oklch, `color()` and `tint()` to name colors, and `edge()`, `divider()` and `raisedOn()` to derive every border and divider from the surface behind it. |
| `theme.ts`                     | `useInk()`: every color a surface draws with, for the current Grafana theme.                                                                                           |
| `typography.ts`                | `textRole()`: the page title, lead, heading, title and supporting text roles. `overArt()` keeps quiet text legible over card art.                                      |
| `Glyph.tsx`                    | An outline icon from `src/vendored/icons` at a fixed rendered stroke.                                                                                                  |
| `button/Button.tsx`            | Standard and primary buttons. A primary button is the inverse of its surface and belongs to the one action the reader is expected to take next.                        |
| `state/`                       | Badges (a tint, a glyph and a label), the working arc and the state glyphs.                                                                                            |
| `Disclosure.tsx`               | A row that opens in place, for detail the reader might want but doesn't need.                                                                                          |
| `texture/`                     | Card art: soft glows under a seeded field of white dots that shimmer near the pointer.                                                                                 |

## Rules

- **Grays come from one palette per mode.** Light mode uses only `neutral`, dark mode only `gray`. A dark card is `gray-800` on Grafana's `gray-900` page, and anything raised inside it one step lighter.
- **Edges and dividers come from the surface.** Use `edge()` and `divider()` rather than picking a border color. A dark edge is one step lighter at 50%, a dark divider one step lighter at 30%.
- **Color carries meaning.** A state is a badge with a glyph and a label, colored by what it means: amber for something waiting on the reader, sky for work in progress, emerald for done, neutral for facts. Everything else stays neutral, and the Assistant's blue mark is the one accent.
- **Setup steps are requests, not runs.** A step that's the reader's turn shows **Your turn**, one only an administrator can take shows **Needs an admin**, a finished one shows **Done**, and a step that waits on an earlier one shows only its position. Its description says what's true in that state.
- **One primary action at a time.** Only the step the reader can take now has a primary button.
- **Card art marks the one thing to act on.** The setup card and the sidebar's status card carry it; nothing else does. The art stays still under reduced motion.
- **Motion is short and purposeful.** Hovers fade in 120 ms and never move or resize anything. Every animation stops under `prefers-reduced-motion`.
- **Spacing sits on a 4px scale**, and a heading sits closer to its content than to the section before it.
- **Copy is sentence case, in US English**, with no em dashes, no buzzwords and `…` for work in progress.
