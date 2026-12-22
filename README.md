# Get Cursive Generator MCP server

Free MCP server that turns plain text into **copy-paste cursive** Unicode letters, the kind that work in Instagram bios, TikTok captions, Discord and chats. It also converts styled text back to plain letters and explains which Unicode block each character comes from.

- **Runs locally** (stdio). No API key, no account, no network calls, nothing stored.
- **Node.js 18+**
- **Honest labels:** only 2 of the 9 styles are true cursive. Slanted, blackletter and double-struck styles are labelled "not cursive".

Website: [getcursivegenerator.com](https://getcursivegenerator.com/), with 104 handwriting fonts for images and print.

## Tools

| Tool | What it does |
|---|---|
| `to_cursive` | Convert text (up to 500 characters) to one style: `script` (default), `boldScript`, `italic`, `boldItalic`, `sansItalic`, `sansBoldItalic`, `fraktur`, `boldFraktur`, `doubleStruck` |
| `all_styles` | Show the same text in all 9 styles, one per line, cursive styles first |
| `to_plain_text` | Turn cursive, bold, italic, Old English or outline letters back into plain text (Unicode NFKC) |
| `explain_characters` | For each character (up to 50): the character, its code point (U+XXXX) and its Unicode block |

## Connect

**Claude Desktop / Cursor / any JSON config:**
```json
{ "mcpServers": { "cursive-generator": { "command": "npx", "args": ["-y", "cursive-generator-mcp"] } } }
```

**Claude Code:**
```bash
claude mcp add cursive-generator -- npx -y cursive-generator-mcp
```

## Example prompts

1. "Write my name, Sophia Grace, in cursive for my Instagram bio."
2. "Show 'Happy Birthday' in every cursive and fancy letter style."
3. "Turn this back into normal text: 𝓣𝓱𝓪𝓷𝓴 𝔂𝓸𝓾"
4. "Why does ℋℯ𝓁𝓁ℴ use letters from two different Unicode blocks?"
5. "Give me 'good vibes only' in bold cursive."

## Example response (`all_styles`, "Hello 2026")

```
Cursive script: ℋℯ𝓁𝓁ℴ 2026
Bold cursive: 𝓗𝓮𝓵𝓵𝓸 𝟐𝟎𝟐𝟔
Italic (slanted, not cursive): 𝐻𝑒𝑙𝑙𝑜 2026
Bold italic (slanted, not cursive): 𝑯𝒆𝒍𝒍𝒐 𝟐𝟎𝟐𝟔
Clean italic (slanted, not cursive): 𝘏𝘦𝘭𝘭𝘰 2026
Clean bold italic (slanted, not cursive): 𝙃𝙚𝙡𝙡𝙤 𝟮𝟬𝟮𝟲
Old English (blackletter, not cursive): ℌ𝔢𝔩𝔩𝔬 2026
Bold Old English (blackletter, not cursive): 𝕳𝖊𝖑𝖑𝖔 𝟐𝟎𝟐𝟔
Outline (double-struck, not cursive): ℍ𝕖𝕝𝕝𝕠 𝟚𝟘𝟚𝟞

Copy-paste cursive and 104 handwriting fonts: https://getcursivegenerator.com/
```

## Notes

- 11 script letters (B E F H I L M R e g o) live in the older Letterlike Symbols block, not the Mathematical Alphanumeric Symbols block. The server uses those, so it never outputs an empty (reserved) code point. Same for italic h, 5 Old English capitals and 7 outline capitals.
- Script, italic, clean italic and Old English have no Unicode digits, so digits pass through unchanged.
- Accented letters, emoji and other scripts are left as they are.
- Screen readers may read these characters as maths symbols, so keep plain text for anything important.

## Develop

```bash
npm install
npm test
```

## License

MIT
