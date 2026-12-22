# Installing the Get Cursive Generator MCP server

This server runs locally over stdio. It needs Node.js 18 or newer, no API key, no environment variables and no network access.

## Configuration

Add this to the MCP settings file (for Cline: `cline_mcp_settings.json`):

```json
{
  "mcpServers": {
    "cursive-generator": {
      "command": "npx",
      "args": ["-y", "cursive-generator-mcp"]
    }
  }
}
```

## Check that it works

The server exposes 4 tools: `to_cursive`, `all_styles`, `to_plain_text`, `explain_characters`.

Test call: `to_cursive` with `{"text":"Hello"}` should return `ℋℯ𝓁𝓁ℴ` on the first line.

## Docker (optional)

```bash
docker build -t cursive-generator-mcp .
docker run -i --rm cursive-generator-mcp
```
