const vscode = require("vscode");
const loadDocs = require("./docsLoader");
const tagUtils = require("./tagUtils");

const DEFAULT_LANGUAGES = ["html", "javascriptreact", "typescriptreact"];
const docs = loadDocs();

/**
 * Bangun satu CompletionItem untuk sebuah tag.
 *
 * @param {string} tagName - nama tag, contoh "div", "h1".
 * @param {'afterOpenBracket'|'bareWord'} mode - lihat tagUtils.getTagCompletionContext.
 * @param {import('vscode').Range} range - range yang akan digantikan oleh insertText.
 */
function buildCompletionItem(tagName, mode, range) {
  const doc = docs[tagName];
  const item = new vscode.CompletionItem(tagName, vscode.CompletionItemKind.Snippet);

  item.range = range;
  item.filterText = tagName;
  item.sortText = tagName;

  if (doc) {
    item.detail = doc.title;
    const markdown = new vscode.MarkdownString();
    markdown.appendMarkdown(doc.description || "");
    if (doc.example) {
      markdown.appendMarkdown("\n\n**Contoh**\n");
      markdown.appendCodeblock(doc.example, "html");
    }
    item.documentation = markdown;
  } else {
    item.detail = `<${tagName}>`;
  }

  const isVoid = tagUtils.isVoidElement(tagName);
  let snippetText;

  if (mode === "afterOpenBracket") {
    // "<" sudah diketik user, jadi tidak perlu ditambahkan lagi.
    snippetText = isVoid ? `${tagName} />$0` : `${tagName}>$0</${tagName}>`;
  } else {
    // mode "bareWord": user belum mengetik "<", jadi disisipkan juga.
    snippetText = isVoid ? `<${tagName} />$0` : `<${tagName}>$0</${tagName}>`;
  }

  item.insertText = new vscode.SnippetString(snippetText);
  return item;
}

/**
 * Buat completion provider untuk snippet & autocomplete tag HTML.
 *
 * Mendukung 2 cara mengetik:
 * 1. Setelah "<", contoh "<di" -> menyarankan "div", "dialog", dst.
 * 2. Bare word tanpa "<" (gaya Emmet), contoh ngetik "h" di awal baris atau
 *    setelah tag lain ditutup -> menyarankan "h1".."h6", "head", dst.
 *
 * Saat salah satu pilihan diterima (Enter / klik), tag pembuka & penutup
 * otomatis dibuat sekaligus, dengan cursor diposisikan di antara keduanya
 * (atau di dalam atribut pertama untuk void element seperti <img />).
 *
 * @param {{ languages?: string[] }} [options]
 */
function createCompletionProvider(options = {}) {
  const languages = options.languages || DEFAULT_LANGUAGES;

  const provider = {
    provideCompletionItems(document, position) {
      const lineText = document.lineAt(position.line).text;
      const textBeforeCursor = lineText.slice(0, position.character);

      const ctx = tagUtils.getTagCompletionContext(textBeforeCursor);
      if (!ctx) return undefined;

      const matches = tagUtils.getMatchingTags(ctx.prefix);
      if (matches.length === 0) return undefined;

      const range = new vscode.Range(
        position.line,
        ctx.start,
        position.line,
        position.character,
      );

      const items = matches.map((tagName) => buildCompletionItem(tagName, ctx.mode, range));
      return new vscode.CompletionList(items, false);
    },
  };

  // "<" didaftarkan sebagai trigger character supaya completion langsung
  // muncul begitu user mengetik "<", sebelum mengetik huruf apa pun.
  return vscode.languages.registerCompletionItemProvider(languages, provider, "<");
}

module.exports = createCompletionProvider;
