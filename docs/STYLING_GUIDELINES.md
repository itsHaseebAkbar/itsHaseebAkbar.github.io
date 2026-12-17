# Portfolio styling guidelines

Use this guide when adding a section or changing the layout. The reference is the Cobalt & Obsidian portfolio: keep its visual identity, keep desktop alignment, and let the layout reflow on smaller screens.

## Cobalt & Obsidian design system

The source is *Cobalt & Obsidian - One-Page Website.html*. Use its design grammar, not its demo content or Tailwind runtime. Shared tokens live in [colors.css](../css/colors.css); reusable control variants live in [controls.css](../css/controls.css).

| Foundation | Value | Placement and purpose |
| --- | --- | --- |
| Obsidian | `#000000` | Canvas, sections, cards, inputs, menus, dialogs, and footer. Let negative space and borders separate surfaces instead of gray or navy panels. The sticky header uses 90% Obsidian over its backdrop. |
| Electric Cobalt | `#2563EB` | Primary actions, active tabs, focus treatment, eyebrows, selection, and meaningful markers. Concentrate it on the next action or active state rather than coloring whole sections. |
| Pure White | `#FFFFFF` | Headings, important copy, active icons, action labels, and key figures. Pure White on Obsidian is 21:1; that ratio does not apply to the rest of the palette. |

### Opacity and hierarchy

| Layer | Reference role |
| --- | --- |
| White 80% | Secondary copy, form labels, and tab/nav supporting text. |
| White 70% | Body copy, subtitles, and inactive tab labels. |
| White 35% | Placeholder/hint and secondary visual traces. A placeholder must not replace a label. |
| White 20% | Card/input borders and fine dividers. The actual reference uses 25% for ghost buttons and field outlines, and 15% for section/nav rules. |
| White 10% | Hairlines and coordinate-grid marks if a component calls for them. Do not restore the site-wide cursor grid, ambient layers, or removed section-break lines. |
| Cobalt 90% | Primary action hover. |
| Cobalt 25% | Soft shadow or local glow; no full-page lighting is needed. |
| Cobalt 15% | Inset icon badges, filled topic pills, and subtle status surfaces. |

Other source opacities, including incidental treatments: Obsidian 30% and 90%; White 5%, 8%, 10%, 15%, 20%, 25%, 30%, 35%, 50%, 60%, 70%, 75%, 80%; Cobalt 15%, 20%, 25%, 35%, 40%, 45%, 90%. These are layers of the three foundation colors, not separate swatches. Short cobalt labels may use the lightened text token for legibility; use exact Cobalt for surfaces and markers. Keep gradients, if any, tied to component meaning (the Vault's official language colors remain intentionally independent).

### Component rules

| Component | Reference style | Portfolio application |
| --- | --- | --- |
| Main CTA and form submit | Cobalt fill, white semibold label, 12 px radius; hover uses 90% Cobalt. 25 px glow at 45% Cobalt. Submit fills the form width. | Explore My World; use `.ui-button--block` for future submissions. |
| Compact primary action | Same primary recipe, 8 px radius, 20 px glow at 40% Cobalt. | Available for future compact actions. Navbar section links all use the same plain link style. |
| Secondary / ghost | Obsidian, white label and 25% white border; switch the border to Cobalt on hover. | View Projects, Vault icon actions, Copy and Sync. Compact icon controls use an 8 px radius. |
| Icon badge / topic pill | 15% Cobalt interior with a Cobalt edge; hover becomes solid Cobalt with a white label/icon. | Hero topics remain rounded, informational labels; no new link or button behavior. |
| Tabs | Inactive is clear with 70% white text; hover text is white. Selected is Cobalt with white copy. | Skills categories, preserving number, arrow, keyboard behavior, and automatic/reveal animations; Vault pagination retains its compact indicator form. |
| Swatches and clickable cards | Obsidian card with white outline, Cobalt on hover. Core cards: 16 px radius, 25% white border and 24 px padding. Variant cards: 12 px radius, 20% border and 20 px padding. Featured Cobalt swatch starts with a Cobalt outline and 30 px/20% glow; hover grows to 45 px/40%. | Reusable `.ui-swatch` variants; no duplicate palette section on the portfolio. |
| Fields and keyboard focus | Obsidian, white values, 25% white outline, 35% white placeholder. Cobalt focus outline/ring; on a filled Cobalt control, use a white outer ring. | Reusable `.ui-field`; no demo form added. Keep focus visible in forced colors and suppress needless transitions for reduced motion. |
| Feedback and live data | Obsidian plus Cobalt outline and signal; retain readable white text. Toast reference uses a 12 px radius, 20 px horizontal padding, 14 px vertical padding, and 30 px glow at 35% Cobalt. | Vault sync and copy feedback, with status conveyed in text; reusable notice/toast styling for future sections. |
| Structural details | White hairlines and restrained geometry. Design with readable hierarchy rather than decorative boxes or distracting effects. | Preserve the portfolio's section layout, portrait interaction, accessible labels and existing link destinations. |

Use Inter for reading, Space Grotesk for portfolio headings, and JetBrains Mono for compact labels. Do not import the reference's sample texts, canvas waves, fake contact submission, or unverified performance claims into the portfolio. Keep official GitHub language marks and language-linked repo accents, even where they are not in this palette.

## Section layout

- Use whitespace to separate sections. The portrait starts monochrome; click or tap toggles its resting color, and the next mouse hover previews a half-color blend. The portrait and side cards pause their depth motion offscreen and stay still in reduced-motion mode. Touch uses only the gentle idle movement.
- Use the shared `--max-width` (`1200px`) for centered desktop content. Keep the navbar, hero, and section headings on the same horizontal rails.
- Below `1280px`, use a fluid inner wrapper and `--viewport-gutter` (`clamp(1rem, 4vw, 2rem)`). Apply the side gutter once; don't stack padding on both a full-width section and its inner wrapper. Avoid fixed minimum widths in narrow layouts and fix overflow at its source.
- Use `--section-padding` (`3.5rem 2rem`) as the baseline for regular sections. Vault uses `3.5rem` above and below. Skills uses `1.25rem` above and `3.5rem` below. The hero has its own vertical composition; don't force it to use the same padding or give every section a fixed viewport height.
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
- Select Skills categories and check that each outline and its labels stay inside the diagram. Check buttons and links with both touch and keyboard, and check normal, hover, and focus colors against their surfaces.
- Check reduced-motion mode. The hero entrance and portrait motion already account for this preference. Keep new effects optional and don't make motion necessary to read or use the page.

### Style source map

| Area | Source |
| --- | --- |
| Shared tokens, gutters, and jump offset | [`css/global.css`](../css/global.css) |
| Navigation and clock layout | [`css/navbar.css`](../css/navbar.css) |
| Hero layout and portrait motion | [`css/hero.css`](../css/hero.css), [`scripts/hero.js`](../scripts/hero.js) |
| Vault cards and dashboard | [`css/github.css`](../css/github.css) |
| Profile links: fixed left rail at desktop, inline below the hero on narrower screens | [Social link setup](SOCIAL_LINKS.md), [`css/social-rail.css`](../css/social-rail.css) |
| Skills diagrams | [`css/skills.css`](../css/skills.css), [`scripts/skills.js`](../scripts/skills.js) |
