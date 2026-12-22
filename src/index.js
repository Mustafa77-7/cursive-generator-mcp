#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { SITE, STYLES, STYLE_IDS, KIND, byId, convert, toPlain, block } from "./styles.js";

const text = (lines) => ({ content: [{ type: "text", text: lines.join("\n") }] });
const fail = (e) => ({ isError: true, content: [{ type: "text", text: `Error: ${e.message}` }] });

function checkText(t, max) {
  if (typeof t !== "string" || t.length === 0) throw new Error("text is empty");
  const n = [...t].length;
  if (n > max) throw new Error(`text is ${n} characters; the limit is ${max}`);
  return t;
}

const label = (s) => (KIND[s.id] === "cursive" ? s.name : `${s.name} (${KIND[s.id]}, not cursive)`);
const hex = (cp) => `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`;

const server = new McpServer({ name: "cursive-generator", version: "1.0.0" });

server.registerTool(
  "to_cursive",
  {
    title: "Convert text to cursive Unicode",
    description:
      "Turn plain text into copy-paste cursive (or another Unicode letter style) that works in bios, captions and chats. " +
      "Styles: " + STYLES.map((s) => `${s.id} (${label(s)})`).join(", ") +
      ". Letters A–Z and a–z are converted; digits only where the style has them; everything else is left as it is.",
    inputSchema: {
      text: z.string().describe("Text to convert, up to 500 characters"),
      style: z.enum(STYLE_IDS).default("script").describe("Letter style; script is the classic cursive"),
    },
  },
  async ({ text: t, style }) => {
    try {
      checkText(t, 500);
      return text([convert(t, byId(style)), "", `Copy-paste cursive and 104 handwriting fonts: ${SITE}`]);
    } catch (e) { return fail(e); }
  }
);

server.registerTool(
  "all_styles",
  {
    title: "Show text in every style",
    description:
      "Show the same text in all 9 Unicode letter styles, one per line. The 2 true cursive styles come first; " +
      "slanted, blackletter and double-struck styles are labelled as not cursive.",
    inputSchema: { text: z.string().describe("Text to convert, up to 500 characters") },
  },
  async ({ text: t }) => {
    try {
      checkText(t, 500);
      return text([...STYLES.map((s) => `${label(s)}: ${convert(t, s)}`), "", `Copy-paste cursive and 104 handwriting fonts: ${SITE}`]);
    } catch (e) { return fail(e); }
  }
);

server.registerTool(
  "to_plain_text",
  {
    title: "Convert styled letters back to plain text",
    description: "Turn cursive, bold, italic, Old English or outline Unicode letters back into plain letters and digits (Unicode NFKC normalization).",
    inputSchema: { text: z.string().describe("Styled text, up to 500 characters") },
  },
  async ({ text: t }) => {
    try {
      checkText(t, 500);
      return text([toPlain(t)]);
    } catch (e) { return fail(e); }
  }
);

server.registerTool(
  "explain_characters",
  {
    title: "Explain the code points in styled text",
    description:
      "For each character: the character, its code point (U+XXXX) and its Unicode block. Shows which cursive letters come " +
      "from the Mathematical Alphanumeric Symbols block and which from the older Letterlike Symbols block.",
    inputSchema: { text: z.string().describe("Text to explain, up to 50 characters") },
  },
  async ({ text: t }) => {
    try {
      checkText(t, 50);
      const lines = [...t].map((ch) => {
        const cp = ch.codePointAt(0);
        const shown = ch === " " ? "(space)" : ch;
        return `${shown}  ${hex(cp)}  ${block(cp)}`;
      });
      return text([...lines, "", `Why 11 script letters come from a different block: ${SITE}`]);
    } catch (e) { return fail(e); }
  }
);

await server.connect(new StdioServerTransport());
