# Portfolio styling guidelines

Use this guide when adding sections or changing the layout. Preserve the Midnight & Teal palette, shared alignment, and responsive layout.

## Midnight & Teal design system

The source is *Midnight & Teal Portfolio Template.html*. Shared colors are in [colors.css](../css/colors.css); reusable controls are in [controls.css](../css/controls.css).

| Foundation | Value | Role |
| --- | --- | --- |
| Midnight | `#011627` | Page, panels, cards, and inputs. The navbar uses Midnight at 90%; modal scrims use 85%. |
| Ivory | `#FDFFFC` | Headings, main text, icons, and outlines. Use the softer Ivory layers for supporting text and hairlines. |
| Teal | `#2EC4B6` | Primary fills, selection, focus indicators, active navigation, and the Skills trace. Use Midnight text on solid Teal. |

### Reference opacity layers

- **Midnight:** 85% scrims, 90% header.
- **Ivory:** 5%, 10%, 15%, 20%, 25%, 30%, 35%, 40%, 50%, 60%, 70%, 75%, 80%, and 85%. Typical uses are 70-85% for secondary text, 15-25% for borders, and 35% for subdued hints. Use a persistent, readable label for inputs.
- **Teal:** 5%, 10%, 12%, 15%, 18%, 20%, 25%, 28%, 35%, 40%, 50%, 60%, and 90%. Use 15% for quiet badge fills, 60% for their edges, and 90% for primary hover. The reference uses 40% for the main CTA glow and 28% for the toast glow.

These layers come from the same three foundations. Reuse semantic tokens first. Official GitHub language colors and accents tied to them are intentional exceptions.

### Component rules

- **Primary:** Teal fill and Midnight label; hover uses the 90% Teal layer. Keep an Ivory outer focus ring on solid Teal.
- **Secondary:** Midnight with an Ivory 25% border and an Ivory label. Hover switches the edge to Teal.
- **Tabs and badges:** Inactive tabs retain a readable Ivory label; selected tabs use Teal and Midnight. Topic badges have a quiet Teal wash and keep their original labels and icons.
- **Forms and feedback:** Use the shared field and notice classes. Keep focus and status readable and never rely on color alone.
- **Navigation:** All links retain the same plain style, using Teal for the hover and active indicator. No filled navbar CTA.

Use Inter for reading, Space Grotesk for headings, and JetBrains Mono for compact labels. Do not add the reference's demo sections, ambient glow, or Tailwind runtime. Keep the existing layout, content, motion, destinations, and portrait interaction.

## Section layout

- Use whitespace to separate sections. The portrait starts monochrome; click or tap toggles its resting color, and the next mouse hover previews a half-color blend. The portrait and side cards pause their depth motion offscreen and stay still in reduced-motion mode. Touch uses only the gentle idle movement.
- Use the shared `--max-width` (`1200px`) for centered desktop content. Keep the navbar, hero, and section headings on the same horizontal rails.
- Below `1280px`, use a fluid inner wrapper and `--viewport-gutter` (`clamp(1rem, 4vw, 2rem)`). Apply the side gutter once; don't stack padding on both a full-width section and its inner wrapper. Avoid fixed minimum widths in narrow layouts and fix overflow at its source.
- Keep `--section-space` (`3.5rem`) on each edge of a boundary between sections. The standard section wrapper applies it above and below. Hero keeps its own opening inset; on narrow screens its inline social row carries the bottom inset. Keep internal content gaps independent and leave sections in normal document flow. Measure the bottom of the visible content against the next section's first content: Hero's raised desktop portrait, Vault's slider inset, and Skills' mobile diagram reserve are accounted for in their own styles.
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
4. Reuse the global `scroll-padding-top: var(--nav-height)` (`68px` today). A jump aligns the outer section with the bottom of the fixed navbar and preserves the section's normal padding. Don't add a second offset on individual headings or use extra section padding to correct a jump. Manual scrolling is continuous and does not snap to section starts or ends. The inline social row belongs to Hero. Keep the navbar's original links and allow its active indicator to follow the visible section.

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
