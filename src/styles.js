// Unicode "font" styles built from the Mathematical Alphanumeric Symbols block (U+1D400–1D7FF).
// Some letters live in the older Letterlike Symbols block; those are listed as exceptions.
// Ported from the getcursivegenerator.com browser extension (styles.js). Tables unchanged.
// Pure functions: no I/O, no network.

export const SITE = "https://getcursivegenerator.com/";

const A = 65, a = 97, ZERO = 48;

export const STYLES = [
  { id: 'script', name: 'Cursive script', up: 0x1D49C, low: 0x1D4B6,
    ex: { B: 0x212C, E: 0x2130, F: 0x2131, H: 0x210B, I: 0x2110, L: 0x2112, M: 0x2133, R: 0x211B, e: 0x212F, g: 0x210A, o: 0x2134 } },
  { id: 'boldScript', name: 'Bold cursive', up: 0x1D4D0, low: 0x1D4EA, dig: 0x1D7CE },
  { id: 'italic', name: 'Italic', up: 0x1D434, low: 0x1D44E, ex: { h: 0x210E } },
  { id: 'boldItalic', name: 'Bold italic', up: 0x1D468, low: 0x1D482, dig: 0x1D7CE },
  { id: 'sansItalic', name: 'Clean italic', up: 0x1D608, low: 0x1D622 },
  { id: 'sansBoldItalic', name: 'Clean bold italic', up: 0x1D63C, low: 0x1D656, dig: 0x1D7EC },
  { id: 'fraktur', name: 'Old English', up: 0x1D504, low: 0x1D51E,
    ex: { C: 0x212D, H: 0x210C, I: 0x2111, R: 0x211C, Z: 0x2128 } },
  { id: 'boldFraktur', name: 'Bold Old English', up: 0x1D56C, low: 0x1D586, dig: 0x1D7CE },
  { id: 'doubleStruck', name: 'Outline', up: 0x1D538, low: 0x1D552, dig: 0x1D7D8,
    ex: { C: 0x2102, H: 0x210D, N: 0x2115, P: 0x2119, Q: 0x211A, R: 0x211D, Z: 0x2124 } }
];

export const STYLE_IDS = STYLES.map((s) => s.id);
export const byId = (id) => STYLES.find((s) => s.id === id);

// What the style really is. The site never calls a slanted or blackletter style "cursive".
export const KIND = {
  script: 'cursive', boldScript: 'cursive',
  italic: 'slanted', boldItalic: 'slanted', sansItalic: 'slanted', sansBoldItalic: 'slanted',
  fraktur: 'blackletter', boldFraktur: 'blackletter',
  doubleStruck: 'double-struck',
};

export function convert(text, style) {
  let out = '';
  for (const ch of text) {
    const c = ch.codePointAt(0);
    if (style.ex && style.ex[ch]) { out += String.fromCodePoint(style.ex[ch]); continue; }
    if (c >= A && c <= A + 25) { out += String.fromCodePoint(style.up + c - A); continue; }
    if (c >= a && c <= a + 25) { out += String.fromCodePoint(style.low + c - a); continue; }
    if (style.dig && c >= ZERO && c <= ZERO + 9) { out += String.fromCodePoint(style.dig + c - ZERO); continue; }
    out += ch;
  }
  return out;
}

export const toPlain = (text) => text.normalize('NFKC');

export function block(cp) {
  if (cp >= 0x1D400 && cp <= 0x1D7FF) return 'Mathematical Alphanumeric Symbols';
  if (cp >= 0x2100 && cp <= 0x214F) return 'Letterlike Symbols';
  if (cp < 0x80) return 'Basic Latin (plain ASCII)';
  return 'other';
}
