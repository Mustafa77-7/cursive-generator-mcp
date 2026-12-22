import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { STYLES, byId, convert, toPlain } from "../src/styles.js";

let checks = 0;
const ok = (fn) => { fn(); checks++; };

// to_cursive("Hello") in the default script style
ok(() => assert.equal(convert("Hello", byId("script")), "ℋℯ𝓁𝓁ℴ"));

// Reserved code points: the naive base+offset slot of every letter that has a Letterlike replacement
const ALL = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const reserved = new Set();
for (const s of STYLES) {
  for (const ch of Object.keys(s.ex || {})) {
    const c = ch.codePointAt(0);
    reserved.add(c <= 90 ? s.up + c - 65 : s.low + c - 97);
  }
}
ok(() => assert.ok(reserved.has(0x1D455), "italic h U+1D455 should be reserved"));
ok(() => assert.ok(reserved.has(0x1D49D), "script B U+1D49D should be reserved"));
ok(() => assert.equal(reserved.size, 11 + 1 + 5 + 7));
for (const s of STYLES) {
  const out = convert(ALL, s);
  ok(() => {
    for (const ch of out) {
      const cp = ch.codePointAt(0);
      assert.ok(!reserved.has(cp), `${s.id} outputs reserved U+${cp.toString(16).toUpperCase()}`);
    }
  });
  // all 52 letters distinct and non-ASCII
  ok(() => {
    const letters = [...out].slice(0, 52);
    assert.equal(new Set(letters).size, 52, `${s.id} letters not distinct`);
    assert.ok(letters.every((ch) => ch.codePointAt(0) > 0x7F), `${s.id} left a letter as ASCII`);
  });
  // round trip through NFKC
  ok(() => assert.equal(toPlain(convert("Hello World 2026", s)), "Hello World 2026", s.id));
  ok(() => assert.equal(toPlain(out), ALL, s.id));
}

// end-to-end over stdio
const client = new Client({ name: "test", version: "1.0.0" });
await client.connect(new StdioClientTransport({ command: "node", args: ["src/index.js"] }));
const { tools } = await client.listTools();
ok(() => assert.deepEqual(tools.map((t) => t.name).sort(), ["all_styles", "explain_characters", "to_cursive", "to_plain_text"]));

const call = (name, args) => client.callTool({ name, arguments: args });

const r1 = await call("to_cursive", { text: "Hello" });
ok(() => assert.equal(r1.content[0].text, "ℋℯ𝓁𝓁ℴ\n\nCopy-paste cursive and 104 handwriting fonts: https://getcursivegenerator.com/"));
const r1b = await call("to_cursive", { text: "Hi", style: "doubleStruck" });
ok(() => assert.match(r1b.content[0].text, /^ℍ𝕚\n/));

const r2 = await call("all_styles", { text: "Hello" });
ok(() => {
  const lines = r2.content[0].text.split("\n");
  assert.equal(lines[0], "Cursive script: ℋℯ𝓁𝓁ℴ");
  assert.match(lines[2], /^Italic \(slanted, not cursive\): /);
  assert.match(lines[6], /^Old English \(blackletter, not cursive\): /);
  assert.ok(!/not cursive/.test(lines[1]), "Bold cursive must not be labelled not cursive");
});

const r3 = await call("to_plain_text", { text: "ℋℯ𝓁𝓁ℴ 𝕎𝕠𝕣𝕝𝕕 𝟚𝟘𝟚𝟞" });
ok(() => assert.equal(r3.content[0].text, "Hello World 2026"));

const r4 = await call("explain_characters", { text: "ℋ𝓁" });
ok(() => {
  const t = r4.content[0].text;
  assert.match(t, /^ℋ {2}U\+210B {2}Letterlike Symbols$/m);
  assert.match(t, /^𝓁 {2}U\+1D4C1 {2}Mathematical Alphanumeric Symbols$/m);
  assert.match(t, /Why 11 script letters come from a different block: https:\/\/getcursivegenerator\.com\/$/);
});

// errors: empty input and over-limit input on every tool
const limits = { to_cursive: 500, all_styles: 500, to_plain_text: 500, explain_characters: 50 };
for (const [name, max] of Object.entries(limits)) {
  const empty = await call(name, { text: "" });
  ok(() => assert.equal(empty.isError, true, `${name} empty`));
  const long = await call(name, { text: "a".repeat(max + 1) });
  ok(() => assert.equal(long.isError, true, `${name} over limit`));
  const atMax = await call(name, { text: "a".repeat(max) });
  ok(() => assert.notEqual(atMax.isError, true, `${name} at limit`));
}
await client.close();
console.log(`All tests passed: ${checks} checks, ${tools.length} tools`);
