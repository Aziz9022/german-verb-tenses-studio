# DeutschVerb Studio

Interactive German verb learning platform built around **Practice Makes Perfect: German Verb Tenses, Second Edition** (Astrid Henschel / McGraw-Hill), designed for beginner (A1) to intermediate (B1) learners.

## Features

- **Dashboard:** Real-time progress, completed chapters, accuracy, topics needing revision, and recent activity stored locally in IndexedDB.
- **Structured Learning Path:** Beginner-friendly explanations following the exact textbook sequence (Stage 0 Foundations + Units 1–25), clearly distinguishing **Textbook** material from **Supplementary (A1 Guide)** bridges.
- **Textbook Reader:** Displays the original Calibre textbook chapters, tables, images, appendices, and Answer Keys with inline **Answer Key Peek** and chapter completion tracking.
- **Conjugation Lab:** 35 verbs across regular, stem-changing, auxiliary, modal, mixed, strong, separable, and inseparable categories, with 5-tense tables, side-by-side Compare mode, and Self-Test mode.
- **Practice Arena & Sentence Builder:** Multiple-choice, fill-in-the-blank, conjugation, translation, error correction, word-tile sentence construction with V2/bracket diagnostics, and multi-answer validation.
- **Tense & Verb Guide + Verb Vocabulary:** Side-by-side tense comparisons, verb classification rules, searchable verb list, revision bookmarks, and German SpeechSynthesis audio.
- **Global Font & Reading Accessibility:** Persistent font-size slider (`13px`–`28px`), 5 presets (`Small` to `Very Large`), line-spacing options, and JSON Backup & Restore.

---

## Local Development

Requirements: **Node.js 20+** (tested with Node v22).

```bash
npm install
npm run dev
```

Run tests and production build:

```bash
npm test
npm run build
npm run preview
```

---

## GitHub Pages Deployment

This project is pre-configured for static hosting on GitHub Pages with hash-based routing (`#/...`) and automatic `VITE_BASE_PATH` handling.

1. Create a GitHub repository and push this folder (including `3xnwq2e8_files/`, `src/`, `package.json`, and `.github/workflows/deploy.yml`) to the `main` branch.
   - Ensure `3xnwq2e8_files/` is committed — Vite copies it into `dist/3xnwq2e8_files/` during build without duplicating source files.
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Push to `main` (or trigger **Actions → Deploy DeutschVerb Studio to GitHub Pages → Run workflow**).
5. Your app will be published at `https://<username>.github.io/<repository-name>/`.

### Custom Subdirectory Build Test (Local)

To test locally with a repository subdirectory base path before pushing:

```bash
# PowerShell
$env:VITE_BASE_PATH="/your-repo-name/"; npm run build; npx vite preview --port 4173
```

Then open `http://localhost:4173/your-repo-name/`.

### Moving Learning Data Between Localhost & GitHub Pages

IndexedDB storage is isolated per browser origin (`localhost` vs. `github.io`). To transfer your progress, notes, vocabulary bookmarks, and settings:

1. Open **Settings & Data → Export Backup (.json)** on your local app.
2. Open your deployed GitHub Pages site and choose **Settings & Data → Restore from Backup**.
