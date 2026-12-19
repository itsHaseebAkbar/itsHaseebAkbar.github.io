# Portfolio styling guidelines

Use this guide when adding sections or changing the layout. Preserve the Void Black, Ivory, and Teal palette, shared alignment, and responsive layout.

## Void Black, Ivory, and Teal design system

Ivory and Teal retain the colors and opacity layers from *Midnight & Teal Portfolio Template.html*. Void Black replaces the original navy foundation. Shared colors are in [colors.css](../css/colors.css); reusable controls are in [controls.css](../css/controls.css).

| Foundation | Value | Role |
| --- | --- | --- |
| Void Black | `#000000` | Page, panels, cards, and inputs. The navbar uses Void Black at 90%; modal scrims use 85%. |
| Ivory | `#FDFFFC` | Headings, main text, icons, and outlines. Use the softer Ivory layers for supporting text and hairlines. |
| Teal | `#2EC4B6` | Primary fills, selection, focus indicators, active navigation, and the Skills trace. Use Void Black text on solid Teal. |

### Reference opacity layers

- **Void Black:** 85% scrims, 90% header.
- **Ivory:** 5%, 10%, 15%, 20%, 25%, 30%, 35%, 40%, 50%, 60%, 70%, 75%, 80%, and 85%. Typical uses are 70-85% for secondary text, 15-25% for borders, and 35% for subdued hints. Use a persistent, readable label for inputs.
- **Teal:** 5%, 10%, 12%, 15%, 18%, 20%, 25%, 28%, 35%, 40%, 50%, 60%, and 90%. Use 15% for quiet badge fills, 60% for their edges, and 90% for primary hover. The reference uses 40% for the main CTA glow and 28% for the toast glow.

These layers come from the same three foundations. Reuse semantic tokens first. Official GitHub language colors and accents tied to them are intentional exceptions.

### Component rules

Keep headings and static accents neutral. In the desktop, use Teal foregrounds for hovered, focused, and selected controls rather than coloring resting headings or filling resting buttons. Preserve functional indicators and official GitHub language colors.

- **Primary:** Teal fill and Void Black label; hover uses the 90% Teal layer. Keep an Ivory outer focus ring on solid Teal.
- **Secondary:** Void Black with an Ivory 25% border and an Ivory label. Hover switches the edge to Teal.
- **Tabs and badges:** Inactive tabs retain a readable Ivory label; selected tabs use Teal and Void Black. Topic badges have a quiet Teal wash and keep their original labels and icons.
- **Forms and feedback:** Use the shared field and notice classes. Keep focus and status readable and never rely on color alone.
- **Navigation:** All links retain the same plain style, using Teal for the hover and active indicator. No filled taskbar CTA.

Use Inter for reading, Space Grotesk for headings, and JetBrains Mono for compact labels. Do not add the reference's demo sections, ambient glow, or Tailwind runtime. Keep the existing layout, content, motion, destinations, and portrait interaction.

## Portfolio visual language

Use the page heading to introduce its content. Do not add a second label above it that merely restates the page name. Preserve GitHub language colors and the Skills diagram.

## Desktop entry

The shared desktop shell in index.html keeps the divider-free header, main screen, and taskbar. Home shows Hero; About, Projects, Skills, and Contact each live in one HTML file under pages/ and reuse the same shell. Home reuses the Hero in pages/about.html. Keep the shell side gutters and layout boundaries; new modules add only their internal spacing. Navigation slides between pages, while scrolling stays inside the current page. Preserve old section hashes as working bookmarks.


## Section layout

- Use whitespace to separate sections. The portrait starts monochrome; click or tap toggles its resting color, and the next mouse hover previews a half-color blend. Keep the portrait and the topic lens controls usable without animation. Touch taps toggle the portrait without requiring a hover.
- The header, main screen, and taskbar share the side gutter set in css/desktop-screen.css. Keep module spacing internal to the main screen and avoid adding a second outer gutter.
- Keep scrollbar chrome hidden as it is today, but keep scrolling available by touch, wheel, and keyboard. Don't use `overflow: hidden` on the page to hide layout problems.

### Current layout breakpoints

| Below | Layout change |
| --- | --- |
| `1280px` | Shared fluid gutters; preserve the existing layout at and above this width. |
| `1050px` | Vault project cards go from three columns to two. |
| `850px` | Hero stacks text above the portrait, with the two cards below the portrait. |
| `650px` | Vault projects use one column; Vault stats use two. Vault and Skills titles scale down. |
| `420px` | Hero heading and buttons use tighter sizing. |

## Add a section and wire navigation

1. Keep one HTML file per page in pages/. Put its content in a template with data-portfolio-content set to the section ID. Keep styles in css/ and register the page, section ID, and script in scripts/main.js.
2. Use the page file itself as its direct URL and add its taskbar link in index.html. Set data-desktop-page to the same section ID prefixed with #.
3. Use .section-container for standard content and let the desktop shell handle outer alignment. Long pages scroll inside the main screen.

## Preview before publishing

- Open the local VS Code Live Server preview instead of opening `index.html` directly as a file. The page fetches its section fragments.
- Check `1440px` and `1280px` for unchanged desktop rails, `1100px` for hero card fit, `768px` for the stacked hero, and `390px` and `320px` for horizontal overflow. Check the full page, not just the first screen.
- Open Projects and Skills from the taskbar and directly at /pages/projects.html and /pages/skills.html. Check that the header and taskbar stay in place as the main screen scrolls.
- Select Skills categories and check that each outline and its labels stay inside the diagram. Check buttons and links with both touch and keyboard, and check normal, hover, and focus colors against their surfaces.
- Check reduced-motion mode. The hero entrance and portrait motion already account for this preference. Keep new effects optional and don't make motion necessary to read or use the page.

### Style source map

| Area | Source |
| --- | --- |
| Shared tokens and base layout | [`css/global.css`](../css/global.css) |
| Taskbar and clock layout | [`css/desktop-taskbar.css`](../css/desktop-taskbar.css) |
| Hero layout and portrait motion | [`css/hero.css`](../css/hero.css), [`scripts/hero.js`](../scripts/hero.js) |
| Vault cards and dashboard | [`css/github.css`](../css/github.css) |
| Profile links in the desktop header | [Social link setup](SOCIAL_LINKS.md), [`css/social-rail.css`](../css/social-rail.css) |
| Skills diagrams | [`css/skills.css`](../css/skills.css), [`scripts/skills.js`](../scripts/skills.js) |
