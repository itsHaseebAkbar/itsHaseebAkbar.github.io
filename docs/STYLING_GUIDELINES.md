# Portfolio styling guidelines

Use this guide when adding sections or changing the layout. Preserve the Void Black, Ivory, and Teal palette, shared alignment, and responsive layout.

## Void Black, Ivory, and Teal design system

Ivory and Teal retain the colors and opacity layers from *Midnight & Teal Portfolio Template.html*. Void Black replaces the original navy foundation. Shared colors are in [colors.css](../css/colors.css); reusable controls are in [controls.css](../css/controls.css).

| Foundation | Value | Role |
| --- | --- | --- |
| Void Black | `#000000` | Page, panels, cards, and inputs. The top bar uses Void Black at 58% over a blurred backdrop in supporting browsers; modal scrims use 85%. |
| Ivory | `#FDFFFC` | Headings, main text, icons, and outlines. Use the softer Ivory layers for supporting text and hairlines. |
| Teal | `#2EC4B6` | Primary fills, selection, focus indicators, and active navigation. Use Void Black text on solid Teal. |

### Reference opacity layers

- **Void Black:** 85% scrims, 90% header.
- **Ivory:** 5%, 10%, 15%, 20%, 25%, 30%, 35%, 40%, 50%, 60%, 70%, 75%, 80%, and 85%. Typical uses are 70-85% for secondary text, 15-25% for borders, and 35% for subdued hints. Use a persistent, readable label for inputs.
- **Teal:** 5%, 10%, 12%, 15%, 18%, 20%, 25%, 28%, 35%, 40%, 50%, 60%, and 90%. Use 15% for quiet badge fills, 60% for their edges, and 90% for other restrained accents. The reference uses 40% for the main CTA glow and 28% for the toast glow.

These layers come from the same three foundations. Reuse semantic tokens first. Official GitHub language colors and accents tied to them are intentional exceptions.

### Component rules

Keep headline text predominantly Ivory. Use Teal deliberately on small typographic accents, such as punctuation or a short line, as well as on hovered, focused, and selected text or icons. Hover still must not change a control’s fill, border, or outline. Preserve functional indicators and official GitHub language colors.

- **Primary:** Teal fill and Void Black label; the fill stays unchanged on hover. Keep an Ivory outer focus ring on solid Teal.
- **Secondary:** Void Black with an Ivory 25% border and an Ivory label. Hover changes the label to Teal without changing the edge.
- **Tabs and badges:** Inactive tabs retain a readable Ivory label; selected tabs use Teal and Void Black. Topic badges have a quiet Teal wash and keep their original labels and icons.
- **Forms and feedback:** Use the shared field and notice classes. Keep focus and status readable and never rely on color alone.
- **Hover:** Animate only text and icon color. Keep fills, borders, shadows, and outlines unchanged on pointer hover. Taskbar items stay transparent. Preserve visible keyboard focus and skip the color transition when reduced motion is enabled.

Use Inter for reading, Space Grotesk for headings, and JetBrains Mono for compact labels. Do not add the reference's demo sections, ambient glow, or Tailwind runtime. Keep the existing layout, content, motion, destinations, and portrait interaction.

## Portfolio visual language

Use the page heading to introduce its content. Do not add decorative labels above headings or helper lines that repeat what an obvious control does. Preserve accessible control names and useful state or error messages. Preserve GitHub language colors .

## Desktop entry

The shared desktop shell in index.html keeps the divider-free glass header, main screen, and taskbar. Scrolling content passes behind the header; at rest it starts below the measured header height. Home shows Hero; About, GitHub, Skills, and Contact each live in one HTML file under pages/ and reuse the same shell. The Home template lives in index.html; About is the detailed CV. About opens with a three-strip monochrome portrait. Keep the CV content in the page flow and omit the portrait and desktop chrome from print. Keep private contact details and the source PDF out of the site. Keep the shell side gutters and layout boundaries; new modules add only their internal spacing. Pages open in place, and scrolling stays inside the current page. On a fresh entry the shell and visible page assemble from dust. On navigation the main panel switches immediately and only the incoming content assembles from a spark anchored to the activated control; the header and taskbar stay fixed. The shared effect lives in scripts/desktop-dust.js and skips reduced motion and forced colors. Preserve old section hashes as working bookmarks. Desktop selection and the native page context menu are disabled by design.


## Section layout

The main screen uses an editorial style: oversized neutral display headings, real content first, and hairlines only inside components. Keep the portrait and static interest tags on Home, the readable CV on About, the dedicated repository index on GitHub, the always-visible skill index, and the Contact directory as real links. No decorative numbers, duplicate eyebrows, or sliding pages.

- Use whitespace to separate sections. The portrait starts monochrome. Hover previews 50% color; click or tap pins or unpins that same look. It never switches to full color. Keep the portrait usable without animation. Home’s interest tags are descriptive, not controls. Do not add games, fake tools, or interest mixers to the main screen. Touch taps toggle the portrait without requiring a hover.
- Edit Home quotes in `data/quotes.json`. The first entry always opens; subsequent entries shuffle. Keep quotes short so they fit alongside the interests, or beneath them at narrow widths. Hovering or focusing the quote holds it after typing finishes. Reduced motion keeps the quote still.
- The header, main screen, and taskbar share the side gutter set in css/desktop-screen.css. Keep module spacing internal to the main screen and avoid adding a second outer gutter.
- GitHub shows one repository at a time. The numbered rail jumps to any repository. Only the incoming project assembles from the activated control; the controls stay visible, and reduced motion skips the transition. Aggregate stats align to the right, across from the GitHub heading on desktop; the language bar divides the header from the project. Add links to github/urls.json without adding markup. GitHub Pages-enabled repositories add a separate View live site link automatically. The repository sync prefers the public Pages URL supplied by GitHub and falls back to its standard github.io address.
- Keep scrollbar chrome hidden as it is today, but keep scrolling available by touch, wheel, and keyboard. Don't use `overflow: hidden` on the page to hide layout problems.

### Current layout breakpoints

| Below | Layout change |
| --- | --- |
| `1280px` | Shared fluid gutters; preserve the existing layout at and above this width. |
| `1050px` | Vault project cards go from three columns to two. |
| `850px` | Hero stacks text above the portrait, with the two cards below the portrait. |
| `650px` | Vault projects use one column; Vault stats use two. Vault and Skills titles scale down. |
| `420px` | Hero heading and buttons use tighter sizing. |

## GitHub project screenshots

Edit `github/urls.json`. Each repo has a `url` and an optional `images` array. Leave `images: []` for repos without pictures; old URL strings still work. Save local images anywhere under the site, such as `assets/projects/`, and use paths relative to the site root without a leading slash. Direct HTTPS image URLs and public GitHub file links also work.

```json
{
  "url": "https://github.com/itsHaseebAkbar/Internet-Downloader",
  "images": [
    { "src": "assets/projects/downloader/main.webp", "alt": "Downloader showing the active queue" },
    { "src": "https://example.com/direct-image.webp", "alt": "Progress screen", "source": "https://example.com/image-credit" }
  ]
}
```

An image can also be just a path or URL string. The first entry opens by default. Galleries load one image at a time and have no fixed image count. Screenshots fit inside a fixed 16:9 landscape frame without cropping or stretching. The optional `source` goes to a credit or original page; without it, the link opens the image itself. Broken images are skipped. Saved repository data is shown silently if live refresh is unavailable.

## Add a section and wire navigation

1. Keep one HTML file per page in pages/. Put its content in a template with data-portfolio-content set to the section ID. Keep styles in css/ and register the page, section ID, and script in scripts/main.js.
2. Use the page file itself as its direct URL and add its taskbar link in index.html. Set data-desktop-page to the same section ID prefixed with #.
3. Use .section-container for standard content and let the desktop shell handle outer alignment. Long pages scroll inside the main screen.

## Preview before publishing

- Open the local VS Code Live Server preview instead of opening `index.html` directly as a file. The page fetches its section fragments.
- Check `1440px` and `1280px` for unchanged desktop rails, `1100px` for hero card fit, `768px` for the stacked hero, and `390px` and `320px` for horizontal overflow. Check the full page, not just the first screen.
- Open GitHub and Skills from the taskbar and directly at /pages/projects.html and /pages/skills.html. Check that the header and taskbar stay in place as the main screen scrolls.
- Check that all Skills entries remain visible at desktop and phone widths. The page and category headings are visually hidden, but stay available to screen readers.
- Check reduced-motion mode. The hero entrance and portrait motion already account for this preference. Keep new effects optional and don't make motion necessary to read or use the page.

### Style source map

| Area | Source |
| --- | --- |
| Shared tokens and base layout | [`css/global.css`](../css/global.css) |
| Taskbar and clock layout | [`css/desktop-taskbar.css`](../css/desktop-taskbar.css) |
| About CV and print layout | [pages/about.html](../pages/about.html), [css/about.css](../css/about.css) |
| Hero layout and portrait motion | [`css/hero.css`](../css/hero.css), [`scripts/hero.js`](../scripts/hero.js) |
| GitHub repository index and stats | [`css/github.css`](../css/github.css) |
| Profile links in the desktop header | [Social link setup](SOCIAL_LINKS.md), [`css/social-rail.css`](../css/social-rail.css) |
| Skills index | [`css/skills.css`](../css/skills.css), [`scripts/skills.js`](../scripts/skills.js) |
