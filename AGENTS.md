# Portfolio rules for coding assistants

Apply these rules when adding or changing a section in this repository.
Read [the styling guidelines](docs/STYLING_GUIDELINES.md), [the color tokens](css/colors.css), and [the shared controls](css/controls.css) before styling.

## Avoid decorative numbering

- Do not add decorative or ordinal numbering anywhere in the portfolio unless Haseeb explicitly requests it for that change. Keep headings, eyebrows, navigation, category labels, cards, links, and notes unnumbered. This does not apply to numbers that convey real information, such as counts, dates, times, measurements, or version numbers.

## Keep the portfolio content-first

- Do not add games, fictional tools, or interactive demos to Home or Skills unless Haseeb explicitly asks for one. Make the layout and real content carry the design.

## Avoid redundant interface copy

- Do not add visible instructions that explain an obvious interaction, labels that merely restate the controls beneath them, or decorative text above a heading. Use a real descriptive label where needed and retain accessible names for controls and groups without adding visible filler. Keep real help, error, and status text when people need it.

## Choose colors by purpose

The theme uses only **Void Black `#000000`**, **Ivory `#FDFFFC`**, and **Teal `#2EC4B6`**. Opacity and mixes of these colors are part of the system, not extra base colors.

| Need | Use |
| --- | --- |
| Page, card, panel, or menu surface | `--page-bg`, `--card-bg`, `--panel-bg`, or `--menu-bg`. Keep surfaces Void Black by default and separate them with spacing or a hairline. |
| Headings, body copy, or supporting labels | `--text-primary`, `--text-secondary`, or `--text-muted`. Reserve lighter text for the things the reader should notice first. |
| Lines and boundaries | `--divider` for decorative hairlines, `--card-border` for card edges, and `--control-border` when a control needs a visible boundary. |
| Main and secondary actions | Reuse `.ui-button` with `.ui-button--primary` for the main action and `.ui-button--ghost` for secondary actions. Use `.ui-button--compact` or `.ui-button--small` where space calls for it. Prefer one prominent primary action per group. |
| Active tab or a quiet accent | Use `.ui-button--tab` with the appropriate ARIA state for selectable controls, `.ui-badge` for topic labels, and `--link` for legible small accent text. Use exact Teal for active indicators, `--selected-bg` and `--selected-text` for selected tabs, and `--teal-15` for a subtle wash. |
| Forms and feedback | Reuse `.ui-field` and `.ui-notice`. Use matching `--input-*`, `--disabled-*`, `--info-*`, `--success-*`, `--warning-*`, or `--error-*` roles when the component needs them. State the outcome in text; do not rely on color alone. |
| Tables, charts, or loading states | Use `--table-row-*`, `--data-1` through `--data-5`, `--data-grid`, `--data-label`, or `--skeleton-*` as appropriate. Label series and distinguish them with line styles, shapes, or patterns. |

- Reference semantic tokens with `var(...)` instead of hardcoding hex/RGB values, adding off-palette framework utilities, or inventing a local palette. Reuse existing roles first, including currently unused roles when their purpose fits. Do not force all tokens into a section.
- If no role fits a recurring need, define one named shared token in `css/colors.css` using the existing base colors, then document its purpose. Do not change base colors or retune existing shared tokens for a single section without the owner's approval.
- Keep official GitHub language colors for language badges, charts, and language-linked repo accents. This does not make those colors available for unrelated sections.

## Hover changes foreground only

- For links, buttons, and taskbar items, animate only the text and icon color on pointer hover. Never add a hover fill, colored border, outline, or glow. Use the shared hover rule; keep keyboard focus, pressed and selected states distinct. Respect reduced motion. Taskbar items stay transparent, including when hovered or selected.

## Integrate and check

- Keep section HTML, CSS, and any JavaScript modular. Reuse the shared section wrapper and responsive gutters; scope new selectors to the section. Preserve the fixed header and taskbar, and avoid changing other pages to accommodate the new one.
- Use native controls, visible keyboard focus, and enough contrast on the actual surface. Use an Ivory outer focus ring on solid Teal controls. Keep hover and selection distinct and respect reduced motion. Do not reintroduce removed background effects or section-break lines unless requested.
- Before finishing, preview the actual section locally at desktop and phone widths. Check alignment, overflow, readable contrast, and relevant default, hover, focus, selected, disabled, and error states. Confirm the section pulls its colors from the shared tokens.
