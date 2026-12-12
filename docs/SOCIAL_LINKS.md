# Social links

Edit [`data/profiles.json`](../data/profiles.json). Each key is a platform; its value is a username or profile URL. The file order is the icon order.

- Use a bare handle or an `@` handle for services that support usernames.
- Use the complete `https://` or `http://` URL for Website, Discord, and Mastodon. A full profile URL also works for the other platforms.
- Set the value to `""`, `null`, or remove its key to hide that icon. Spaces alone also count as blank. If every entry is blank, the whole rail and its line stay hidden.
- To add an unsupported platform, add its URL rule in [`scripts/social-rail.js`](../scripts/social-rail.js) and its icon in [`social-rail.html`](../social-rail.html).
- Preview through the local web server after editing. The rail is fixed on the left at desktop widths and inline below the hero on narrower screens.

Example:

```json
{
    "github": "your-handle",
    "youtube": "@your-channel",
    "website": "https://example.com",
    "instagram": ""
}
```
