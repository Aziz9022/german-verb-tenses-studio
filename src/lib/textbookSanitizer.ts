import DOMPurify from 'dompurify';
import { textbookOpsUrl, textbookRootFileUrl } from './assets';

export interface SanitizedTextbookPage {
  html: string;
  pageTitle: string;
}

export interface AnswerPeekResult {
  anchorId: string;
  exerciseLabel: string;
  unitLabel: string;
  itemNumber: string;
  answerText: string;
  file: string;
}

const pageCache = new Map<string, string>();
const answerDocCache = new Map<string, Document>();

async function fetchRawOpsHtml(filename: string): Promise<string> {
  const cached = pageCache.get(filename);
  if (cached) return cached;
  const url = textbookOpsUrl(filename);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Could not load textbook file "${filename}" (HTTP ${res.status}).`);
  }
  const text = await res.text();
  pageCache.set(filename, text);
  return text;
}

/**
 * Extracts `.calibreEbookContent` from the Calibre XHTML file, normalizes SVG cover images,
 * resolves relative GIF/image paths via BASE_URL, converts internal links to SPA data attributes,
 * and sanitizes with DOMPurify.
 */
export async function loadSanitizedTextbookPage(filename: string): Promise<SanitizedTextbookPage> {
  const rawHtml = await fetchRawOpsHtml(filename);
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml, 'text/html');

  const contentNode = doc.querySelector('.calibreEbookContent') || doc.body;
  const clone = contentNode.cloneNode(true) as HTMLElement;

  // Remove redundant Calibre top/bottom nav bars (replaced by app controls)
  clone.querySelectorAll('.calibreEbNavTop, .calibreEbNav').forEach((el) => el.remove());

  // Rewrite relative <img> src paths to BASE_URL-aware URLs first
  clone.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src');
    if (!src) return;
    if (src.startsWith('../')) {
      img.setAttribute('src', textbookRootFileUrl(src.slice(3)));
    } else if (!src.startsWith('http') && !src.startsWith('data:')) {
      img.setAttribute('src', textbookOpsUrl(src));
    }
    img.setAttribute('loading', 'lazy');
  });

  // Handle Calibre namespaced <svg:svg><svg:image xlink:href="../cover.jpeg"/></svg:svg> in cover.html
  // (placed after img rewrite so cover.jpeg is not double-prefixed with ops/)
  const svgImages = clone.querySelectorAll('image, svg\\:image');
  if (svgImages.length > 0 && filename === 'cover.html') {
    clone.innerHTML = `
      <div class="flex flex-col items-center py-6">
        <img
          src="${textbookRootFileUrl('cover.jpeg')}"
          alt="Practice Makes Perfect: German Verb Tenses, Second Edition — Cover"
          class="max-w-md w-full rounded-xl shadow-lg border border-slate-200"
        />
      </div>
    `;
  }

  // Rewrite internal chapter / answer-key / root links to interactive data attributes
  clone.querySelectorAll('a[href]').forEach((anchor) => {
    const href = anchor.getAttribute('href') || '';
    if (href.startsWith('http://') || href.startsWith('https://')) {
      anchor.setAttribute('target', '_blank');
      anchor.setAttribute('rel', 'noopener noreferrer');
      return;
    }
    if (href.includes('3xnwq2e8.html')) {
      anchor.setAttribute('data-reader-file', 'ch00_fm03_toc.html');
      anchor.setAttribute('href', '#reader-nav');
      return;
    }
    const [targetFile, targetHash] = href.split('#');
    if (targetFile && targetFile.endsWith('.html')) {
      anchor.setAttribute('data-reader-file', targetFile);
      if (targetHash) anchor.setAttribute('data-reader-hash', targetHash);
      anchor.setAttribute('href', '#reader-nav');
    } else if (targetHash) {
      anchor.setAttribute('data-reader-file', filename);
      anchor.setAttribute('data-reader-hash', targetHash);
      anchor.setAttribute('href', '#reader-nav');
    }
  });

  const cleanHtml = DOMPurify.sanitize(clone.innerHTML, {
    ADD_ATTR: ['data-reader-file', 'data-reader-hash', 'loading', 'id', 'class'],
  });

  const heading =
    clone.querySelector('h2, h3')?.textContent?.replace(/\s+/g, ' ').trim() || filename;

  return {
    html: cleanHtml,
    pageTitle: heading,
  };
}

/**
 * Looks up a specific answer item from `ch29_answer.html` or `ch29_answera.html`
 * so learners can peek at an exercise answer right inside the Textbook Reader.
 */
export async function lookupAnswerKeyEntry(
  answerFile: string,
  anchorId: string,
): Promise<AnswerPeekResult | null> {
  let doc = answerDocCache.get(answerFile);
  if (!doc) {
    const raw = await fetchRawOpsHtml(answerFile);
    doc = new DOMParser().parseFromString(raw, 'text/html');
    answerDocCache.set(answerFile, doc);
  }

  const anchorEl = doc.getElementById(anchorId);
  if (!anchorEl) return null;

  const p = anchorEl.closest('p');
  if (!p) return null;

  const fullText = p.textContent?.replace(/\s+/g, ' ').trim() || '';
  const numMatch = fullText.match(/^(\d+)\.\s*(.*)$/);
  const itemNumber = numMatch ? numMatch[1] : '';
  const answerText = numMatch ? numMatch[2] : fullText;

  // Walk backwards to find nearest exercise label (.ans / .ans1) and unit heading (h4)
  let exerciseLabel = '';
  let unitLabel = '';
  let cursor: Element | null = p.previousElementSibling;
  while (cursor) {
    if (!exerciseLabel && (cursor.classList.contains('ans') || cursor.classList.contains('ans1'))) {
      exerciseLabel = cursor.textContent?.replace(/\s+/g, ' ').trim() || '';
    }
    if (cursor.tagName.toLowerCase() === 'h4') {
      unitLabel = cursor.textContent?.replace(/\s+/g, ' ').trim() || '';
      break;
    }
    cursor = cursor.previousElementSibling;
  }

  return {
    anchorId,
    exerciseLabel,
    unitLabel,
    itemNumber,
    answerText,
    file: answerFile,
  };
}
