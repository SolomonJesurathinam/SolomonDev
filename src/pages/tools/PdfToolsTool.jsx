import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Upload,
  ArrowLeft,
  ArrowRight,
  Trash2,
  Download,
  FilePlus2,
  Scissors,
  Image as ImageIcon,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  RotateCw,
  GripVertical,
  FileText,
  Check,
  Database,
} from 'lucide-react';
import ToolShell from '../../components/ToolShell';
import { usePageMeta } from '../../hooks/usePageMeta';
import { renderPdfFirstPage, renderPdfThumbnails } from '../../utils/pdfPreviewRuntime';

function saveBytes(bytes, filename) {
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function isPdfFile(file) {
  if (!file) return false;
  return file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
}

function isImageFile(file) {
  if (!file) return false;
  return (
    (file.type && file.type.startsWith('image/')) ||
    /\.(png|jpe?g|webp|gif|bmp)$/i.test(file.name)
  );
}

function reorderList(list, fromIdx, toIdx) {
  if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || toIdx >= list.length) return list;
  const next = [...list];
  const [moved] = next.splice(fromIdx, 1);
  next.splice(toIdx, 0, moved);
  return next;
}

function parsePageRanges(spec, maxPages) {
  const pages = new Set();
  for (const part of spec.split(',')) {
    const p = part.trim();
    if (!p) continue;
    if (p.includes('-')) {
      const [aRaw, bRaw] = p.split('-');
      const start = Math.max(1, parseInt(aRaw, 10));
      const end = Math.min(maxPages, parseInt(bRaw, 10));
      if (!Number.isNaN(start) && !Number.isNaN(end) && start <= end) {
        for (let i = start; i <= end; i += 1) pages.add(i - 1);
      }
    } else {
      const num = parseInt(p, 10);
      if (!Number.isNaN(num) && num >= 1 && num <= maxPages) pages.add(num - 1);
    }
  }
  return Array.from(pages).sort((a, b) => a - b);
}

function formatPageRanges(indices) {
  if (!indices || indices.length === 0) return '';
  const sorted = [...new Set(indices)].sort((a, b) => a - b);
  const ranges = [];
  let start = sorted[0];
  let prev = sorted[0];

  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i] === prev + 1) {
      prev = sorted[i];
    } else {
      ranges.push(start === prev ? `${start + 1}` : `${start + 1}-${prev + 1}`);
      start = sorted[i];
      prev = sorted[i];
    }
  }
  ranges.push(start === prev ? `${start + 1}` : `${start + 1}-${prev + 1}`);
  return ranges.join(', ');
}

async function fileToCanvasPngBytes(file, rotationDeg = 0) {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const rot = ((rotationDeg % 360) + 360) % 360;
      const swap = rot === 90 || rot === 270;
      const canvas = document.createElement('canvas');
      canvas.width = swap ? img.naturalHeight : img.naturalWidth;
      canvas.height = swap ? img.naturalWidth : img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rot * Math.PI) / 180);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => {
        if (!blob) return reject(new Error('Image conversion failed'));
        blob.arrayBuffer().then((buf) => resolve(new Uint8Array(buf)));
      }, 'image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not decode ${file.name}`));
    };
    img.src = url;
  });
}

const FAQS = [
  {
    q: 'Are my PDFs or scans uploaded to any cloud server?',
    a: 'No. Page thumbnail previews (pdf.js), merging, splitting, image rotation, and PDF generation run 100% locally in your browser memory with zero server uploads.',
  },
  {
    q: 'Why does a OneDrive file sometimes disable Open in Windows file dialogs?',
    a: 'Files with a blue OneDrive cloud icon are online-only placeholders. Right-click them in File Explorer and choose Always keep on this device (or wait for local sync) so Chrome can read their bytes locally.',
  },
  {
    q: 'How does visual splitting and drag-to-reorder work?',
    a: 'In Merge and Images-to-PDF, drag any card directly to reorder pages (or use arrow buttons on mobile). In Split/Extract, click page thumbnails directly or type ranges like 1-3, 5 — both stay synchronized.',
  },
  {
    q: 'Need PDF compression or a document scanner on mobile?',
    a: 'Install PDFolio (PDF Reader Lite) on Google Play for offline PDF merging, splitting, lossless compression, unlock tools, and on-device TFLite sorting.',
  },
];

export default function PdfToolsTool() {
  usePageMeta({
    title: 'Private Visual PDF Merger, Splitter & Image-to-PDF | Solomon J',
    description:
      'Preview PDF pages, drag-and-drop to reorder PDFs or images, rotate scans, and merge or split locally in your browser with zero server upload.',
    path: '/tools/pdf-tools',
  });

  const [tab, setTab] = useState('merge'); // merge | split | images
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [previewCacheBadge, setPreviewCacheBadge] = useState('');

  // Merge state
  const [mergeList, setMergeList] = useState([]);
  const [mergeDragging, setMergeDragging] = useState(false);
  const [dragMergeIdx, setDragMergeIdx] = useState(null);
  const [overMergeIdx, setOverMergeIdx] = useState(null);

  // Split state
  const [splitFile, setSplitFile] = useState(null);
  const [splitDragging, setSplitDragging] = useState(false);
  const [splitPagesCount, setSplitPagesCount] = useState(0);
  const [splitRange, setSplitRange] = useState('1-2');
  const [splitThumbs, setSplitThumbs] = useState({});
  const [renderingThumbs, setRenderingThumbs] = useState(false);
  const [loadedMaxPage, setLoadedMaxPage] = useState(0);
  const splitAbortRef = useRef(null);

  // Images state
  const [imgList, setImgList] = useState([]);
  const [imgDragging, setImgDragging] = useState(false);
  const [pageLayout, setPageLayout] = useState('a4'); // a4 | fit
  const [dragImgIdx, setDragImgIdx] = useState(null);
  const [overImgIdx, setOverImgIdx] = useState(null);
  const imgUrlsRef = useRef(new Set());

  useEffect(() => {
    const activeUrls = imgUrlsRef.current;
    return () => {
      splitAbortRef.current?.abort();
      activeUrls.forEach((u) => URL.revokeObjectURL(u));
      activeUrls.clear();
    };
  }, []);

  // ---------- TAB 1: MERGE PDFS ----------
  const addMergePdfs = async (files) => {
    setErrorMsg('');
    setSuccessMsg('');
    const pdfFiles = Array.from(files || []).filter(isPdfFile);
    if (pdfFiles.length === 0) {
      setErrorMsg('Select valid .pdf files.');
      return;
    }

    const { PDFDocument } = await import('pdf-lib');
    const items = [];
    for (const f of pdfFiles) {
      try {
        const bytes = await f.arrayBuffer();
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        items.push({
          id: `${f.name}-${Date.now()}-${Math.random()}`,
          file: f,
          bytes,
          name: f.name,
          sizeKb: Math.max(1, Math.round(f.size / 1024)),
          pages: doc.getPageCount(),
          thumbUrl: '',
          thumbLoading: true,
        });
      } catch (e) {
        setErrorMsg(`Could not read "${f.name}": ${e.message}`);
      }
    }
    if (items.length === 0) return;

    setMergeList((prev) => [...prev, ...items]);

    for (const item of items) {
      renderPdfFirstPage(item.bytes, 240)
        .then(({ thumbUrl, fromCache }) => {
          setPreviewCacheBadge(fromCache ? 'Served from browser cache' : 'PDF engine cached locally');
          setMergeList((prev) =>
            prev.map((m) => (m.id === item.id ? { ...m, thumbUrl, thumbLoading: false } : m))
          );
        })
        .catch(() => {
          setMergeList((prev) =>
            prev.map((m) => (m.id === item.id ? { ...m, thumbLoading: false } : m))
          );
        });
    }
  };

  const handleMerge = async () => {
    if (mergeList.length < 2) {
      setErrorMsg('Add at least 2 PDF files to merge.');
      return;
    }
    setBusy(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const { PDFDocument } = await import('pdf-lib');
      const merged = await PDFDocument.create();
      for (const item of mergeList) {
        const src = await PDFDocument.load(item.bytes);
        const copied = await merged.copyPages(src, src.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      const outBytes = await merged.save();
      saveBytes(outBytes, 'merged_solomonj.pdf');
      setSuccessMsg(`Merged ${mergeList.length} PDFs cleanly in browser memory!`);
    } catch (e) {
      setErrorMsg(e.message || 'Failed merging PDFs.');
    } finally {
      setBusy(false);
    }
  };

  // ---------- TAB 2: VISUAL SPLIT / EXTRACT ----------
  const streamSplitThumbnails = async (bytes, startPage, count = 36) => {
    splitAbortRef.current?.abort();
    const controller = new AbortController();
    splitAbortRef.current = controller;
    setRenderingThumbs(true);
    try {
      const { fromCache } = await renderPdfThumbnails(bytes, {
        startPage,
        maxPages: count,
        targetWidth: 210,
        signal: controller.signal,
        onPage: (pageIdx, thumbUrl) => {
          setSplitThumbs((prev) => ({ ...prev, [pageIdx]: thumbUrl }));
        },
      });
      if (!controller.signal.aborted) {
        setLoadedMaxPage((prev) => Math.max(prev, startPage + count - 1));
        setPreviewCacheBadge(fromCache ? 'Served from browser cache' : 'PDF engine cached locally');
      }
    } catch {
      // Visual thumbnails are progressive; extraction via pdf-lib works even if preview fails
    } finally {
      if (!controller.signal.aborted) setRenderingThumbs(false);
    }
  };

  const handlePickSplitPdf = async (file) => {
    if (!file || !isPdfFile(file)) {
      if (file) setErrorMsg('Select a valid .pdf file.');
      return;
    }
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const { PDFDocument } = await import('pdf-lib');
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const count = doc.getPageCount();
      setSplitFile({ file, bytes, name: file.name });
      setSplitPagesCount(count);
      setSplitRange(count > 1 ? `1-${Math.min(3, count)}` : '1');
      setSplitThumbs({});
      setLoadedMaxPage(0);
      streamSplitThumbnails(bytes, 1, Math.min(36, count));
    } catch (e) {
      setErrorMsg(`Could not load "${file.name}": ${e.message}`);
    }
  };

  const selectedSplitIndices = useMemo(
    () => (splitPagesCount > 0 ? parsePageRanges(splitRange, splitPagesCount) : []),
    [splitRange, splitPagesCount]
  );

  const selectedSplitSet = useMemo(() => new Set(selectedSplitIndices), [selectedSplitIndices]);

  const toggleSplitPage = (idx) => {
    const next = new Set(selectedSplitSet);
    if (next.has(idx)) next.delete(idx);
    else next.add(idx);
    setSplitRange(formatPageRanges(Array.from(next)));
  };

  const handleSplit = async () => {
    if (!splitFile) return;
    if (selectedSplitIndices.length === 0) {
      setErrorMsg(`Select at least 1 page between 1 and ${splitPagesCount} (e.g. "1-3, 5").`);
      return;
    }
    setBusy(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const { PDFDocument } = await import('pdf-lib');
      const src = await PDFDocument.load(splitFile.bytes);
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, selectedSplitIndices);
      copied.forEach((p) => out.addPage(p));
      const outBytes = await out.save();
      saveBytes(outBytes, splitFile.name.replace(/\.pdf$/i, '') + '_extracted.pdf');
      setSuccessMsg(`Extracted ${selectedSplitIndices.length} page(s) cleanly!`);
    } catch (e) {
      setErrorMsg(e.message || 'Extraction failed.');
    } finally {
      setBusy(false);
    }
  };

  // ---------- TAB 3: IMAGES TO PDF ----------
  const handlePickImages = (files) => {
    setErrorMsg('');
    setSuccessMsg('');
    const picked = Array.from(files || []).filter(isImageFile);
    if (picked.length === 0) {
      setErrorMsg('No supported JPG, PNG, or WebP images selected.');
      return;
    }
    const list = picked.map((f) => {
      const previewUrl = URL.createObjectURL(f);
      imgUrlsRef.current.add(previewUrl);
      return {
        id: `${f.name}-${Date.now()}-${Math.random()}`,
        file: f,
        name: f.name,
        sizeKb: Math.max(1, Math.round(f.size / 1024)),
        previewUrl,
        rotation: 0,
      };
    });
    setImgList((prev) => [...prev, ...list]);
  };

  const removeImageAt = (idx) => {
    setImgList((prev) => {
      const target = prev[idx];
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
        imgUrlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((_, i) => i !== idx);
    });
  };

  const clearAllImages = () => {
    imgList.forEach((item) => {
      if (item.previewUrl) {
        URL.revokeObjectURL(item.previewUrl);
        imgUrlsRef.current.delete(item.previewUrl);
      }
    });
    setImgList([]);
  };

  const rotateImageAt = (idx) => {
    setImgList((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, rotation: (item.rotation + 90) % 360 } : item))
    );
  };

  const handleBuildImagePdf = async () => {
    if (imgList.length === 0) {
      setErrorMsg('Select at least 1 image first.');
      return;
    }
    setBusy(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const { PDFDocument } = await import('pdf-lib');
      const pdf = await PDFDocument.create();
      for (const item of imgList) {
        let embedded;
        const mime = (item.file.type || '').toLowerCase();
        const isDirectJpg =
          item.rotation === 0 && (mime === 'image/jpeg' || /\.jpe?g$/i.test(item.name));
        const isDirectPng =
          item.rotation === 0 && (mime === 'image/png' || /\.png$/i.test(item.name));

        if (isDirectJpg) {
          embedded = await pdf.embedJpg(await item.file.arrayBuffer());
        } else if (isDirectPng) {
          embedded = await pdf.embedPng(await item.file.arrayBuffer());
        } else {
          const pngBytes = await fileToCanvasPngBytes(item.file, item.rotation);
          embedded = await pdf.embedPng(pngBytes);
        }

        const { width, height } = embedded.scale(1);
        if (pageLayout === 'fit') {
          const page = pdf.addPage([width, height]);
          page.drawImage(embedded, { x: 0, y: 0, width, height });
        } else {
          const a4W = 595.28;
          const a4H = 841.89;
          const margin = 24;
          const maxW = a4W - margin * 2;
          const maxH = a4H - margin * 2;
          const ratio = Math.min(maxW / width, maxH / height);
          const drawW = width * ratio;
          const drawH = height * ratio;
          const page = pdf.addPage([a4W, a4H]);
          page.drawImage(embedded, {
            x: (a4W - drawW) / 2,
            y: (a4H - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }
      }
      const outBytes = await pdf.save();
      saveBytes(outBytes, 'images_bundle_solomonj.pdf');
      setSuccessMsg(`Created PDF from ${imgList.length} image(s)!`);
    } catch (e) {
      setErrorMsg(e.message || 'Could not generate PDF from images.');
    } finally {
      setBusy(false);
    }
  };

  const totalMergePages = mergeList.reduce((sum, m) => sum + m.pages, 0);

  return (
    <ToolShell
      slug="/tools/pdf-tools"
      title="Private Offline PDF Merge, Split & Image-to-PDF"
      subtitle="Preview PDF pages visually, drag-and-drop to reorder PDFs or scans, rotate images, and merge or split locally in your browser with zero file uploads."
      appId="pdfolio"
      appName="PDFolio"
      appTagline="Offline PDF tools: merge, split, compress, unlock & smart AI sort on Android"
      appPlayUrl="https://play.google.com/store/apps/details?id=com.solomonj.androidreaderlite"
      faqs={FAQS}
    >
      {/* Mode Switcher + Preview Engine Status */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-zinc-200 bg-zinc-50 p-1.5">
          {[
            { id: 'merge', label: 'Merge PDFs', icon: FilePlus2 },
            { id: 'split', label: 'Visual Split / Extract', icon: Scissors },
            { id: 'images', label: 'Images to PDF', icon: ImageIcon },
          ].map((item) => {
            const IconComp = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-zinc-950 text-white shadow-2xs'
                    : 'text-zinc-600 hover:bg-white hover:text-zinc-950'
                }`}
              >
                <IconComp className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {previewCacheBadge && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-700">
            <Database className="h-3.5 w-3.5" />
            <span>{previewCacheBadge}</span>
          </span>
        )}
      </div>

      {errorMsg && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* TAB 1: VISUAL MERGE */}
      {tab === 'merge' && (
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-6">
          <label
            onDragOver={(e) => {
              e.preventDefault();
              if (!mergeDragging) setMergeDragging(true);
            }}
            onDragLeave={() => setMergeDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setMergeDragging(false);
              if (e.dataTransfer.files?.length) addMergePdfs(e.dataTransfer.files);
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-all ${
              mergeDragging
                ? 'border-emerald-500 bg-emerald-50/70'
                : 'border-zinc-300 bg-zinc-50/70 hover:border-zinc-950 hover:bg-white'
            }`}
          >
            <input
              type="file"
              accept=".pdf,application/pdf"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) addMergePdfs(e.target.files);
                e.target.value = '';
              }}
            />
            <Upload className="mb-2.5 h-7 w-7 text-zinc-700" />
            <div className="font-heading text-base font-bold text-zinc-950">
              Select or drop PDFs to merge
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              Drag thumbnail cards below to reorder PDFs before merging — 100% client-side.
            </p>
          </label>

          {mergeList.length > 0 && (
            <div className="mt-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="font-mono text-xs text-zinc-600">
                  {mergeList.length} PDF{mergeList.length === 1 ? '' : 's'} · {totalMergePages} total
                  pages · Drag cards to reorder
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMergeList([])}
                    className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-600 hover:border-zinc-400 hover:text-zinc-950"
                  >
                    Clear All
                  </button>
                  <button
                    type="button"
                    onClick={handleMerge}
                    disabled={busy || mergeList.length < 2}
                    className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
                  >
                    {busy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    <span>{busy ? 'Merging...' : `Merge ${mergeList.length} PDFs`}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {mergeList.map((item, idx) => (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={(e) => {
                      setDragMergeIdx(idx);
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (overMergeIdx !== idx) setOverMergeIdx(idx);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (dragMergeIdx !== null && dragMergeIdx !== idx) {
                        setMergeList((prev) => reorderList(prev, dragMergeIdx, idx));
                      }
                      setDragMergeIdx(null);
                      setOverMergeIdx(null);
                    }}
                    onDragEnd={() => {
                      setDragMergeIdx(null);
                      setOverMergeIdx(null);
                    }}
                    className={`group flex cursor-grab flex-col justify-between overflow-hidden rounded-2xl border bg-white p-3 transition-all active:cursor-grabbing ${
                      overMergeIdx === idx && dragMergeIdx !== idx
                        ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                        : dragMergeIdx === idx
                        ? 'border-zinc-400 opacity-60'
                        : 'border-zinc-200 hover:border-zinc-400'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-zinc-950 px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-white">
                        <GripVertical className="h-3 w-3 opacity-70" />
                        <span>#{idx + 1}</span>
                      </span>
                      <span className="font-mono text-[10.5px] text-zinc-500">
                        {item.pages}p · {item.sizeKb} KB
                      </span>
                    </div>

                    <div className="flex h-44 items-center justify-center overflow-hidden rounded-xl border border-zinc-200/80 bg-zinc-100/80 p-2">
                      {item.thumbLoading ? (
                        <Loader2 className="h-5 w-5 animate-spin text-zinc-400" />
                      ) : item.thumbUrl ? (
                        <img
                          src={item.thumbUrl}
                          alt={`Page 1 preview of ${item.name}`}
                          draggable={false}
                          className="max-h-full max-w-full rounded-md object-contain shadow-xs"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-1 text-zinc-400">
                          <FileText className="h-8 w-8" />
                          <span className="font-mono text-[10px]">Page 1</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-2.5 truncate text-xs font-semibold text-zinc-950" title={item.name}>
                      {item.name}
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-1 border-t border-zinc-100 pt-2">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setMergeList((prev) => reorderList(prev, idx, idx - 1))}
                          disabled={idx === 0}
                          aria-label="Move earlier"
                          className="rounded-lg border border-zinc-200 bg-zinc-50 p-1 text-zinc-700 hover:bg-white disabled:opacity-35"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setMergeList((prev) => reorderList(prev, idx, idx + 1))}
                          disabled={idx === mergeList.length - 1}
                          aria-label="Move later"
                          className="rounded-lg border border-zinc-200 bg-zinc-50 p-1 text-zinc-700 hover:bg-white disabled:opacity-35"
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMergeList((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Remove PDF"
                        className="rounded-lg border border-zinc-200 bg-white p-1 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: VISUAL SPLIT / EXTRACT */}
      {tab === 'split' && (
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-6">
          <label
            onDragOver={(e) => {
              e.preventDefault();
              if (!splitDragging) setSplitDragging(true);
            }}
            onDragLeave={() => setSplitDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setSplitDragging(false);
              if (e.dataTransfer.files?.[0]) handlePickSplitPdf(e.dataTransfer.files[0]);
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-7 text-center transition-all ${
              splitDragging
                ? 'border-emerald-500 bg-emerald-50/70'
                : 'border-zinc-300 bg-zinc-50/70 hover:border-zinc-950 hover:bg-white'
            }`}
          >
            <input
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.[0]) handlePickSplitPdf(e.target.files[0]);
                e.target.value = '';
              }}
            />
            <Scissors className="mb-2 h-7 w-7 text-zinc-700" />
            <div className="font-heading text-base font-bold text-zinc-950">
              {splitFile
                ? `${splitFile.name} (${splitPagesCount} pages)`
                : 'Choose or drop a PDF to inspect pages'}
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              Click any page thumbnail below to select/deselect or enter custom ranges.
            </p>
          </label>

          {splitFile && (
            <div className="mt-6 flex flex-col gap-5">
              {/* Controls + Preset Bar */}
              <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="flex-1">
                  <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                    Selected Pages ({selectedSplitIndices.length} of {splitPagesCount})
                  </label>
                  <input
                    type="text"
                    value={splitRange}
                    onChange={(e) => setSplitRange(e.target.value)}
                    placeholder="e.g. 1-3, 5"
                    className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 font-mono text-sm text-zinc-950 outline-none focus:border-zinc-950"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    {
                      label: 'All',
                      apply: () => setSplitRange(splitPagesCount > 1 ? `1-${splitPagesCount}` : '1'),
                    },
                    {
                      label: 'Odd',
                      apply: () =>
                        setSplitRange(
                          formatPageRanges(
                            Array.from({ length: splitPagesCount }, (_, i) => i).filter(
                              (i) => i % 2 === 0
                            )
                          )
                        ),
                    },
                    {
                      label: 'Even',
                      apply: () =>
                        setSplitRange(
                          formatPageRanges(
                            Array.from({ length: splitPagesCount }, (_, i) => i).filter(
                              (i) => i % 2 === 1
                            )
                          )
                        ),
                    },
                    {
                      label: 'Clear',
                      apply: () => setSplitRange(''),
                    },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={preset.apply}
                      className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:border-zinc-400 hover:text-zinc-950"
                    >
                      {preset.label}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={handleSplit}
                    disabled={busy || selectedSplitIndices.length === 0}
                    className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
                  >
                    {busy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    <span>Extract {selectedSplitIndices.length} Page(s)</span>
                  </button>
                </div>
              </div>

              {/* Visual Page Grid */}
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {Array.from({ length: Math.min(splitPagesCount, Math.max(loadedMaxPage, 36)) }, (_, idx) => {
                  const selected = selectedSplitSet.has(idx);
                  const thumb = splitThumbs[idx];
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleSplitPage(idx)}
                      className={`group flex flex-col overflow-hidden rounded-2xl border p-2.5 text-left transition-all ${
                        selected
                          ? 'border-zinc-950 bg-white ring-2 ring-zinc-950/15'
                          : 'border-zinc-200 bg-zinc-50/70 opacity-65 hover:border-zinc-400 hover:opacity-100'
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between gap-1">
                        <span className="font-mono text-[11px] font-bold text-zinc-900">
                          Page {idx + 1}
                        </span>
                        <span
                          className={`inline-flex h-5 w-5 items-center justify-center rounded-full border ${
                            selected
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-zinc-300 bg-white text-transparent'
                          }`}
                        >
                          <Check className="h-3 w-3" />
                        </span>
                      </div>

                      <div className="flex h-36 w-full items-center justify-center overflow-hidden rounded-xl border border-zinc-200/80 bg-zinc-100/80 p-1.5">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={`PDF page ${idx + 1}`}
                            className="max-h-full max-w-full rounded object-contain shadow-2xs"
                          />
                        ) : renderingThumbs ? (
                          <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />
                        ) : (
                          <span className="font-mono text-[10px] text-zinc-400">p.{idx + 1}</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {loadedMaxPage < splitPagesCount && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    disabled={renderingThumbs}
                    onClick={() =>
                      streamSplitThumbnails(
                        splitFile.bytes,
                        loadedMaxPage + 1,
                        Math.min(36, splitPagesCount - loadedMaxPage)
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-5 py-2 text-xs font-semibold text-zinc-800 hover:border-zinc-950 disabled:opacity-50"
                  >
                    {renderingThumbs && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>
                      Load thumbnails for pages {loadedMaxPage + 1}–
                      {Math.min(splitPagesCount, loadedMaxPage + 36)}
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: IMAGES TO PDF */}
      {tab === 'images' && (
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-6">
          <label
            onDragOver={(e) => {
              e.preventDefault();
              if (!imgDragging) setImgDragging(true);
            }}
            onDragLeave={() => setImgDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setImgDragging(false);
              if (e.dataTransfer.files?.length) handlePickImages(e.dataTransfer.files);
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-all ${
              imgDragging
                ? 'border-emerald-500 bg-emerald-50/70'
                : 'border-zinc-300 bg-zinc-50/70 hover:border-zinc-950 hover:bg-white'
            }`}
          >
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp,image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) handlePickImages(e.target.files);
                e.target.value = '';
              }}
            />
            <ImageIcon className="mb-2.5 h-7 w-7 text-zinc-700" />
            <div className="font-heading text-base font-bold text-zinc-950">
              Select or drop JPG, PNG, or WebP images
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              Drag thumbnail cards to reorder pages, rotate 90°, or switch between A4 &amp; Original Fit.
            </p>
            <p className="mt-1 font-mono text-[10.5px] text-zinc-400">
              Tip: In Windows OneDrive folders, files with a blue cloud icon must sync locally before Chrome can open them.
            </p>
          </label>

          {imgList.length > 0 && (
            <div className="mt-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-zinc-700">Page Sizing:</span>
                  <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-0.5">
                    {[
                      { id: 'a4', label: 'Standard A4 Fit' },
                      { id: 'fit', label: 'Exact Image Size' },
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setPageLayout(mode.id)}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                          pageLayout === mode.id
                            ? 'bg-zinc-950 text-white'
                            : 'text-zinc-600 hover:text-zinc-950'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={clearAllImages}
                    className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-600 hover:border-zinc-400 hover:text-zinc-950"
                  >
                    Clear All
                  </button>
                  <button
                    type="button"
                    onClick={handleBuildImagePdf}
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
                  >
                    {busy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    <span>Build PDF ({imgList.length} pages)</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {imgList.map((item, idx) => (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={(e) => {
                      setDragImgIdx(idx);
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (overImgIdx !== idx) setOverImgIdx(idx);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (dragImgIdx !== null && dragImgIdx !== idx) {
                        setImgList((prev) => reorderList(prev, dragImgIdx, idx));
                      }
                      setDragImgIdx(null);
                      setOverImgIdx(null);
                    }}
                    onDragEnd={() => {
                      setDragImgIdx(null);
                      setOverImgIdx(null);
                    }}
                    className={`flex cursor-grab flex-col justify-between overflow-hidden rounded-2xl border bg-white p-3 transition-all active:cursor-grabbing ${
                      overImgIdx === idx && dragImgIdx !== idx
                        ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                        : dragImgIdx === idx
                        ? 'border-zinc-400 opacity-60'
                        : 'border-zinc-200 hover:border-zinc-400'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-zinc-950 px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-white">
                        <GripVertical className="h-3 w-3 opacity-70" />
                        <span>Page {idx + 1}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => rotateImageAt(idx)}
                        title="Rotate 90° clockwise"
                        aria-label="Rotate image 90 degrees"
                        className="rounded-lg border border-zinc-200 bg-zinc-50 p-1 text-zinc-700 hover:border-zinc-400 hover:bg-white"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex h-36 items-center justify-center overflow-hidden rounded-xl border border-zinc-200/80 bg-zinc-100/80 p-2">
                      <img
                        src={item.previewUrl}
                        alt={item.name}
                        draggable={false}
                        style={{
                          transform: item.rotation ? `rotate(${item.rotation}deg)` : undefined,
                        }}
                        className="max-h-28 max-w-28 rounded object-contain shadow-xs transition-transform duration-150"
                      />
                    </div>

                    <div className="mt-2 truncate text-xs font-semibold text-zinc-950" title={item.name}>
                      {item.name}
                    </div>
                    <div className="font-mono text-[10.5px] text-zinc-500">
                      {item.sizeKb} KB{item.rotation ? ` · ${item.rotation}°` : ''}
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-1 border-t border-zinc-100 pt-2">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setImgList((prev) => reorderList(prev, idx, idx - 1))}
                          disabled={idx === 0}
                          aria-label="Move page earlier"
                          className="rounded-lg border border-zinc-200 bg-zinc-50 p-1 text-zinc-700 hover:bg-white disabled:opacity-35"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setImgList((prev) => reorderList(prev, idx, idx + 1))}
                          disabled={idx === imgList.length - 1}
                          aria-label="Move page later"
                          className="rounded-lg border border-zinc-200 bg-zinc-50 p-1 text-zinc-700 hover:bg-white disabled:opacity-35"
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeImageAt(idx)}
                        aria-label="Remove image"
                        className="rounded-lg border border-zinc-200 bg-white p-1 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </ToolShell>
  );
}
