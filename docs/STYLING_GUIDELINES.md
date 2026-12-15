# Portfolio styling guidelines

Use this guide when adding a section or changing the layout. The reference is the Signal on Black portfolio: keep its visual identity, keep desktop alignment, and let the layout reflow on smaller screens.

## Color, type, and components

- The shared Signal on Black roles live in [css/colors.css](../css/colors.css). New modules should use roles like `--card-bg`, `--text-secondary`, and `--action-outline` instead of introducing new hex colors. Legacy RGB companions in global.css are for existing effects.
- Void Black is the canvas; Carbon and Graphite build depth; Porcelain is primary text; Signal Green is for links and main actions. Reuse the info, success, warning, and error foreground/background/border roles with text or icons. The yellow brush treatment is not enabled.
- Use Inter for reading, Space Grotesk for headings and JetBrains Mono for compact labels. Both hero buttons keep their transparent outlined shape: green for Explore My World and neutral for View Projects.
- Text colors stay fixed. Decorative particles can vary within the palette. Keep the GitHub language legend, breakdown, and repo card colors and styles independent and unchanged.
- Use a visible focus ring and use `--control-border` for necessary boundaries. Use `--divider` only for decoration. Pair graph colors with readable labels, shapes or patterns.

## Section layout

- Use whitespace to separate sections. Keep stardust continuous across sections. The soft, circular mouse glow reveals a 32 px grid without pulses or markers. Keep the grid hidden until the mouse moves, and on touch-only screens and in reduced-motion mode. The two orbital tracks sit around the shoulders in the portrait. The portrait starts monochrome; click or tap toggles its resting color, and the next mouse hover previews a half-color blend. The orbit pauses offscreen and stays still in reduced-motion mode; touch uses only the gentle idle motion. Layer content above these effects and keep decorative canvases from intercepting input.
- Use the shared `--max-width` (`1200px`) for centered desktop content. Keep the navbar, hero, and section headings on the same horizontal rails.
- Below `1280px`, use a fluid inner wrapper and `--viewport-gutter` (`clamp(1rem, 4vw, 2rem)`). Apply the side gutter once; don't stack padding on both a full-width section and its inner wrapper. Avoid fixed minimum widths in narrow layouts and fix overflow at its source.
- Use `--section-padding` (`3.5rem 2rem`) as the baseline for regular sections. Vault and Skills use `3.5rem` above and below their content. The hero has its own vertical composition; don't force it to use the same padding or give every section a fixed viewport height.
- Keep scrollbar chrome hidden as it is today, but keep scrolling available by touch, wheel, and keyboard. Don't use `overflow: hidden` on the page to hide layout problems.

### Current layout breakpoints

| Below | Layout change |
| --- | --- |
| `1280px` | Shared fluid gutters; preserve the existing layout at and above this width. |
| `1050px` | Vault project cards go from three columns to two. |
| `850px` | Hero stacks text above the portrait, with the two cards below the portrait. |
| `650px` | Vault projects use one column; Vault stats use two. Vault and Skills titles scale down. |
| `560px` | Navbar uses two rows. |
| `420px` | Hero heading and buttons use tighter sizing. |

## Add a section and wire navigation

1. Add a stable, unique `id` on the section's mount point in [`index.html`](../index.html). Point navbar links at that outer ID, such as `#section-github`, not at the heading.
2. Keep the HTML fragment at the repository root and its styles in `css/`. Register both in [`scripts/main.js`](../scripts/main.js) and add a section script only when needed. Scope module styles to that section so they don't change other modules.
3. Use `.section-container` for a standard content wrapper, or match its alignment if the module needs a custom wrapper. Put special layout rules in the module stylesheet and shared tokens in `global.css`.
4. Reuse the global `scroll-padding-top: var(--nav-height)` (`68px` today). A jump aligns the outer section with the bottom of the fixed navbar and preserves the section's normal padding. Don't add a second offset on individual headings or use extra section padding to correct a jump.

## Preview before publishing

- Open the local VS Code Live Server preview instead of opening `index.html` directly as a file. The page fetches its section fragments.
- Check `1440px` and `1280px` for unchanged desktop rails, `1100px` for hero card fit, `768px` for the stacked hero, and `390px` and `320px` for horizontal overflow. Check the full page, not just the first screen.
- Click **Projects** and **Competencies**. Then open their `#section-github` and `#section-skills` URLs directly. At both desktop and phone widths, the section should start at the navbar's bottom, with its original padding inside it.
- Tap skills on the graph and check the details stay inside the panel. Check buttons and links with both touch and keyboard, and check normal, hover, and focus colors against their surfaces.
- Check reduced-motion mode. The hero entrance, grid reveal, and global particles already account for this preference. Keep new effects optional and don't make motion necessary to read or use the page.

### Style source map

| Area | Source |
| --- | --- |
| Shared tokens, gutters, and jump offset | [`css/global.css`](../css/global.css) |
| Navigation and clock layout | [`css/navbar.css`](../css/navbar.css) |
| Hero layout and orbit | [`css/hero.css`](../css/hero.css), [`scripts/hero.js`](../scripts/hero.js) |
| Vault cards and dashboard | [`css/github.css`](../css/github.css) |
| Profile links: fixed left rail at desktop, inline below the hero on narrower screens | [Social link setup](SOCIAL_LINKS.md), [`css/social-rail.css`](../css/social-rail.css) |
| Skills graph and details panel | [`css/skills.css`](../css/skills.css), [`scripts/skills.js`](../scripts/skills.js) |
| Cursor-revealed grid | [`scripts/grid-reveal.js`](../scripts/grid-reveal.js), [`css/global.css`](../css/global.css) |
| Decorative particle colors | [`scripts/palette.js`](../scripts/palette.js), [`scripts/stardust.js`](../scripts/stardust.js) |
