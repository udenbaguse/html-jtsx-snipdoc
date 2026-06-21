/**
 * tagUtils.js
 *
 * Modul murni (tanpa dependency `vscode`) yang berisi:
 * - Daftar semua tag HTML standar yang dikenali extension ini.
 * - Daftar void element (tag yang tidak punya closing tag, misal <img>, <br>).
 * - Logic deteksi konteks untuk hover provider & completion provider.
 *
 * Dipisah dari file yang bergantung pada `vscode` supaya logic di file ini
 * bisa langsung di-tes dengan `node` biasa tanpa perlu menjalankan VS Code.
 */

/** Semua tag HTML standar (huruf kecil) yang punya entri dokumentasi. */
const HTML_TAGS = [
  // Root & metadata dokumen
  "html", "head", "title", "base", "link", "meta", "style", "body",
  // Sectioning / struktur konten
  "address", "article", "aside", "footer", "header",
  "h1", "h2", "h3", "h4", "h5", "h6",
  "hgroup", "main", "nav", "section", "search",
  // Konten teks
  "blockquote", "dd", "div", "dl", "dt", "figcaption", "figure",
  "hr", "li", "menu", "ol", "p", "pre", "ul",
  // Semantik teks inline
  "a", "abbr", "b", "bdi", "bdo", "br", "cite", "code", "data", "dfn",
  "em", "i", "kbd", "mark", "q", "rp", "rt", "ruby", "s", "samp",
  "small", "span", "strong", "sub", "sup", "time", "u", "var", "wbr",
  // Gambar & multimedia
  "area", "audio", "img", "map", "track", "video",
  // Konten tertanam (embedded)
  "embed", "iframe", "object", "param", "picture", "source",
  // Scripting
  "canvas", "noscript", "script",
  // Penyuntingan / revisi
  "del", "ins",
  // Konten tabel
  "caption", "col", "colgroup", "table", "tbody", "td", "tfoot", "th", "thead", "tr",
  // Form
  "button", "datalist", "fieldset", "form", "input", "label", "legend",
  "meter", "optgroup", "option", "output", "progress", "select", "textarea",
  // Elemen interaktif
  "details", "dialog", "summary",
  // Web components
  "slot", "template",
];

/** Tag yang tidak punya closing tag (self-closing). */
const VOID_ELEMENTS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input",
  "link", "meta", "param", "source", "track", "wbr",
]);

const HTML_TAGS_SET = new Set(HTML_TAGS);

/**
 * Cek apakah sebuah kata adalah tag HTML yang dikenali (harus huruf kecil
 * persis, supaya komponen custom React seperti <MyButton> tidak ikut cocok).
 *
 * @param {string} word
 */
function isKnownTag(word) {
  return HTML_TAGS_SET.has(word);
}

/**
 * Cek apakah tag adalah void element (tanpa closing tag).
 *
 * @param {string} tagName
 */
function isVoidElement(tagName) {
  return VOID_ELEMENTS.has(tagName);
}

/**
 * Cek apakah posisi sebuah word di dalam baris benar-benar nama tag,
 * dengan melihat karakter tepat sebelumnya (boleh ada "/" untuk closing tag).
 *
 * Contoh valid: "<div" , "</div" , "<img"
 * Contoh tidak valid: "this div text" (bukan tag, cuma kata biasa)
 *
 * @param {string} lineText - isi baris penuh tempat word berada.
 * @param {number} wordStartIndex - index karakter awal word di baris tersebut.
 */
function isPrecededByTagOpen(lineText, wordStartIndex) {
  let i = wordStartIndex - 1;
  if (i >= 0 && lineText[i] === "/") i--;
  return i >= 0 && lineText[i] === "<";
}

/**
 * Deteksi konteks completion tag dari teks sebelum cursor (1 baris saja).
 *
 * Ada 2 mode:
 * - "afterOpenBracket": user baru saja mengetik "<" (boleh diikuti beberapa
 *   huruf), misal "<di". Mode ini juga dipakai saat baru ketik "<" saja.
 * - "bareWord": user mengetik nama tag tanpa "<" di depannya (gaya Emmet),
 *   misal ngetik "h" langsung. Hanya valid kalau posisi sebelumnya adalah
 *   awal baris (boleh ada indentasi) atau tepat setelah tag lain ditutup (">").
 *   Ini mencegah completion ini muncul di tengah penulisan identifier biasa
 *   seperti nama variabel/fungsi di kode JS/TS.
 *
 * @param {string} textBeforeCursor - isi baris dari awal sampai posisi cursor.
 * @returns {{ mode: 'afterOpenBracket'|'bareWord', prefix: string, start: number } | null}
 */
function getTagCompletionContext(textBeforeCursor) {
  // Mode 1: tepat setelah "<", contoh: "<", "<d", "<div"
  const openBracketMatch = textBeforeCursor.match(/<([A-Za-z][A-Za-z0-9]*)?$/);
  if (openBracketMatch) {
    const prefix = openBracketMatch[1] || "";
    const start = textBeforeCursor.length - prefix.length;
    return { mode: "afterOpenBracket", prefix, start };
  }

  // Mode 2: bare word tanpa "<" di depannya (gaya Emmet)
  const bareWordMatch = textBeforeCursor.match(/([A-Za-z][A-Za-z0-9]*)$/);
  if (!bareWordMatch) return null;

  const prefix = bareWordMatch[1];
  const start = textBeforeCursor.length - prefix.length;
  const before = textBeforeCursor.slice(0, start);
  const trimmedBefore = before.trim();

  const validStart = trimmedBefore === "" || trimmedBefore.endsWith(">");
  if (!validStart) return null;

  return { mode: "bareWord", prefix, start };
}

/**
 * Cari semua tag yang diawali prefix tertentu (case-insensitive),
 * dikembalikan dalam bentuk canonical huruf kecil, terurut alfabetis.
 *
 * @param {string} prefix
 */
function getMatchingTags(prefix) {
  const lowerPrefix = prefix.toLowerCase();
  return HTML_TAGS.filter((tag) => tag.startsWith(lowerPrefix)).sort();
}

module.exports = {
  HTML_TAGS,
  VOID_ELEMENTS,
  isKnownTag,
  isVoidElement,
  isPrecededByTagOpen,
  getTagCompletionContext,
  getMatchingTags,
};
