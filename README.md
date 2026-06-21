# HTML J/Tsx SnipDoc

Hover-popup dokumentasi Bahasa Indonesia + snippet/autocomplete tag untuk HTML, JSX, dan TSX dalam 1 extension.

Repository: https://github.com/udenbaguse/html-jtsx-snipdoc.git

## Features

- **Hover documentation** — hover di nama tag (misal `<div>`, `<img>`) untuk melihat penjelasan singkat berbahasa Indonesia, syntax, dan contoh penggunaan.
  - Hanya aktif saat posisi memang dipakai sebagai tag (`<div`, `</div`), bukan saat kata yang sama muncul sebagai variabel/teks biasa, supaya tidak salah trigger.
- **Snippet & autocomplete tag** — ketik nama tag untuk menampilkan daftar saran, dan saat dipilih (Enter/klik) tag pembuka & penutup otomatis dibuat dengan cursor diposisikan di tengah.
  - Bisa diketik setelah `<`, contoh `<di` -> menyarankan `div`, `dialog`, dst.
  - Atau diketik tanpa `<` (gaya Emmet), contoh ketik `h` di awal baris -> menyarankan `h1`...`h6`, `head`, `header`, dst.
  - Void element (misal `<img>`, `<br>`, `<input>`) otomatis dibuat self-closing, tidak diberi closing tag.
- **Bahasa**: aktif di `html`, `javascriptreact` (`.jsx`), dan `typescriptreact` (`.tsx`).
- Mencakup ke-113 tag HTML standar (lihat `src/docs/html-tags.json`).

## Structure

- `src/extension.js`: extension entry point, mendaftarkan hover provider & completion provider.
- `src/hoverProvider.js`: hover provider untuk dokumentasi tag.
- `src/completionProvider.js`: completion provider untuk snippet/autocomplete tag.
- `src/tagUtils.js`: modul murni (tanpa dependency `vscode`) berisi daftar tag, void element, dan logic deteksi konteks. Bisa di-tes langsung pakai `node` tanpa membuka VS Code.
- `src/docsLoader.js`: JSON documentation loader.
- `src/docs/html-tags.json`: data dokumentasi 113 tag HTML berbahasa Indonesia.
- `webpack.config.js`: production bundle configuration.
- `scripts/merge-docs.js`: menggabungkan semua JSON di `src/docs` sebelum bundling.
- `scripts/minify-docs.js`: membuat file docs terminifikasi yang dipakai webpack.

## Running

```bash
npm install
npm run compile
```

Open this folder in VS Code, press `F5`, and choose the **Run Extension** configuration.
The launch configuration also runs `npm: compile` before starting the Extension Host.

Catatan: VS Code & Emmet bawaan juga punya fitur tag-completion/auto-closing sendiri untuk `html`/`jsx`/`tsx`. Saran dari extension ini akan tampil berdampingan dengan saran bawaan tersebut di list completion (bukan menggantikannya).

## Adding / Editing Tag Data

Edit `src/docs/html-tags.json` (atau tambah file JSON baru di `src/docs`, semuanya akan digabung otomatis).

```json
{
  "div": {
    "title": "<div>",
    "category": "Konten Teks",
    "description": "Penjelasan singkat berbahasa Indonesia.",
    "syntax": "<div>...</div>",
    "example": "<div class=\"card\">...</div>"
  }
}
```

Key (misal `div`) harus sama persis (huruf kecil) dengan nama tag yang dideteksi sebagai tag HTML di `src/tagUtils.js` (`HTML_TAGS`). Kalau menambah tag baru yang belum ada di daftar tersebut, tambahkan juga nama tagnya ke `HTML_TAGS` (dan ke `VOID_ELEMENTS` kalau tag itu self-closing) supaya hover-context-check & completion-nya ikut mengenalinya.

Bisa juga menambahkan entri non-tag (misal istilah/keyword JS biasa) — entri seperti ini akan tetap tampil di hover tanpa syarat harus didahului `<`, selama key-nya tidak ada di `HTML_TAGS`.

## Validation

```bash
npm run check
```

## Packaging

```bash
npm run package
```
