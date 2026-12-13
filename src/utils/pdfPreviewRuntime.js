/**
 * On-demand PDF page thumbnail renderer backed by pdfjs-dist@3.11.174 on jsDelivr CDN
 * and persisted in Browser Cache API via fetchCachedCdnText.
 */
import { fetchCachedCdnText } from './ipynbChartRuntime';

const PDFJS_LIB_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';
const PDFJS_WORKER_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';

let loaderPromise = null;
let cachedEngine = false;

async function ensurePdfJs() {
  if (typeof window === 'undefined') return null;
  if (window.pdfjsLib) {
    return { pdfjsLib: window.pdfjsLib, fromCache: true };
  }
  if (!loaderPromise) {
    loaderPromise = (async () => {
      const [libRes, workerRes] = await Promise.all([
        fetchCachedCdnText(PDFJS_LIB_URL),
        fetchCachedCdnText(PDFJS_WORKER_URL),
      ]);
      cachedEngine = libRes.fromCache && workerRes.fromCache;

      const workerBlobUrl = URL.createObjectURL(
        new Blob([workerRes.text], { type: 'text/javascript' })
      );
      const libBlobUrl = URL.createObjectURL(
        new Blob([libRes.text], { type: 'text/javascript' })
      );

      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = libBlobUrl;
        script.onload = () => {
          URL.revokeObjectURL(libBlobUrl);
          resolve();
        };
        script.onerror = () => {
          URL.revokeObjectURL(libBlobUrl);
          reject(new Error('Could not initialize pdf.js script runtime.'));
        };
        document.head.appendChild(script);
      });

      if (!window.pdfjsLib) {
        throw new Error('pdfjsLib did not register cleanly on window.');
      }
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = workerBlobUrl;
      return { pdfjsLib: window.pdfjsLib, fromCache: cachedEngine };
    })().catch((err) => {
      loaderPromise = null;
      throw err;
    });
  }
  return loaderPromise;
}

async function renderPageToDataUrl(page, targetWidth = 240) {
  const unscaled = page.getViewport({ scale: 1 });
  const scale = Math.max(0.25, Math.min(2.2, targetWidth / Math.max(1, unscaled.width)));
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(viewport.width));
  canvas.height = Math.max(1, Math.round(viewport.height));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({ canvasContext: ctx, viewport }).promise;
  const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
  canvas.width = 0;
  canvas.height = 0;
  return dataUrl;
}

export async function renderPdfFirstPage(arrayBuffer, targetWidth = 260) {
  const engine = await ensurePdfJs();
  if (!engine) return { thumbUrl: '', fromCache: false };
  // Copy bytes so pdf.js worker transfer never detaches original pdf-lib buffer
  const data = new Uint8Array(arrayBuffer).slice();
  const doc = await engine.pdfjsLib.getDocument({ data }).promise;
  try {
    const page = await doc.getPage(1);
    const thumbUrl = await renderPageToDataUrl(page, targetWidth);
    page.cleanup();
    return { thumbUrl, fromCache: engine.fromCache };
  } finally {
    await doc.destroy();
  }
}

export async function renderPdfThumbnails(
  arrayBuffer,
  { startPage = 1, maxPages = 36, targetWidth = 220, signal, onPage } = {}
) {
  const engine = await ensurePdfJs();
  if (!engine) return { renderedCount: 0, totalPages: 0, fromCache: false };

  const data = new Uint8Array(arrayBuffer).slice();
  const doc = await engine.pdfjsLib.getDocument({ data }).promise;
  try {
    const totalPages = doc.numPages;
    const endPage = Math.min(totalPages, startPage + maxPages - 1);
    let renderedCount = 0;

    for (let pNum = startPage; pNum <= endPage; pNum += 1) {
      if (signal?.aborted) break;
      const page = await doc.getPage(pNum);
      const thumbUrl = await renderPageToDataUrl(page, targetWidth);
      page.cleanup();
      if (signal?.aborted) break;
      renderedCount += 1;
      onPage?.(pNum - 1, thumbUrl);
    }
    return { renderedCount, totalPages, fromCache: engine.fromCache };
  } finally {
    await doc.destroy();
  }
}
