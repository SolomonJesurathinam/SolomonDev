import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Copy,
  Check,
  Download,
  BookOpen,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Loader2,
  Type,
} from 'lucide-react';
import ToolShell from '../../components/ToolShell';
import { usePageMeta } from '../../hooks/usePageMeta';
import versesSample from '../../data/tanglishBibleSample.json';
import booksIndex from '../../data/tanglishBibleBooks.json';

const BIBLE_CACHE_NAME = 'tanglish-bible-books-v1';
const bookMemoryCache = new Map();

async function loadBibleBook(bookId) {
  if (bookMemoryCache.has(bookId)) {
    return { data: bookMemoryCache.get(bookId), cached: true };
  }
  const url = `/bible/${bookId}.json`;
  const hasCacheApi = typeof window !== 'undefined' && 'caches' in window;
  if (hasCacheApi) {
    try {
      const cache = await window.caches.open(BIBLE_CACHE_NAME);
      const hit = await cache.match(url);
      if (hit) {
        const json = await hit.json();
        bookMemoryCache.set(bookId, json);
        return { data: json, cached: true };
      }
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Failed to load ${bookId} (${res.status})`);
      await cache.put(url, res.clone());
      const json = await res.json();
      bookMemoryCache.set(bookId, json);
      return { data: json, cached: false };
    } catch {
      // Fall through to direct fetch when Cache API is blocked or unavailable
    }
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load ${bookId} (${res.status})`);
  const json = await res.json();
  bookMemoryCache.set(bookId, json);
  return { data: json, cached: false };
}

function formatSentenceStart(text) {
  if (!text) return '';
  return text.replace(/^[a-z]/, (c) => c.toUpperCase());
}

const POPULAR_BOOK_IDS = ['GEN', 'PSA', 'PRO', 'ISA', 'MAT', 'JHN', 'ROM', 'REV'];

const TOPICS = [
  'All',
  'Psalm 23 · The Shepherd',
  'Psalm 91 · Protection',
  'Hope & Future',
  'Victory & Love',
  'Love Chapter',
  'Joy & Peace',
];

const FONT_SIZE_STYLES = {
  sm: { tg: 'text-sm', ta: 'text-[13px]', en: 'text-xs' },
  md: { tg: 'text-[15.5px]', ta: 'text-sm', en: 'text-[13.5px]' },
  lg: { tg: 'text-lg', ta: 'text-base', en: 'text-[15px]' },
};

const CARD_THEMES = [
  {
    id: 'obsidian',
    label: 'Obsidian',
    bg: '#09090b',
    accent: '#fbbf24',
    text: '#ffffff',
    sub: '#a1a1aa',
    border: '#27272a',
    previewCls: 'bg-zinc-950 text-white border-zinc-800',
  },
  {
    id: 'sapphire',
    label: 'Sapphire',
    bg: '#0f172a',
    accent: '#38bdf8',
    text: '#f8fafc',
    sub: '#94a3b8',
    border: '#1e293b',
    previewCls: 'bg-slate-900 text-slate-50 border-slate-700',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    bg: '#052e26',
    accent: '#34d399',
    text: '#ecfdf5',
    sub: '#a7f3d0',
    border: '#065f46',
    previewCls: 'bg-emerald-950 text-emerald-50 border-emerald-800',
  },
  {
    id: 'parchment',
    label: 'Parchment',
    bg: '#fbf7ef',
    accent: '#b45309',
    text: '#1c1917',
    sub: '#57534e',
    border: '#e7e0d3',
    previewCls: 'bg-[#fbf7ef] text-stone-900 border-stone-300',
  },
];

const FAQS = [
  {
    q: 'Are all 66 Bible books and 31,100 verses available here?',
    a: 'Yes — switch to Read Bible (66 Books) to pick any Old or New Testament book from Genesis to Revelation and browse every chapter side by side in Tanglish, தமிழ், and English.',
  },
  {
    q: 'What extra features does the Tanglish Bible Android app add?',
    a: 'The Android app bundles all 31,100 verses offline inside SQLite (no internet needed), plus Audio Read-Aloud Text-to-Speech, 302,000+ cross-references, highlights, bookmarks, and instant full-Bible keyword search.',
  },
  {
    q: 'How does the HD Verse Share Card generator work?',
    a: 'Click any verse on the left, toggle which scripts (Tanglish, தமிழ், English) you want included, pick a theme on the right, and click Download PNG Card for a crisp 1080×1080 graphic.',
  },
];

const PLAY_URL =
  'https://play.google.com/store/apps/details?id=com.solomonj.tanglishbible.tanglish_bible';

function wrapCanvasLines(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

const DEFAULT_PSA_23_VERSES = versesSample
  .filter((v) => v.id.startsWith('PSA_23_'))
  .map((v, i) => ({
    id: v.id,
    ref: v.ref,
    verse: i + 1,
    tanglish: v.tanglish,
    tamil: v.tamil,
    english: v.english,
    topic: v.topic,
  }));

export default function TanglishBibleTool() {
  usePageMeta({
    title: 'Tanglish Bible (All 66 Books · 31,100 Verses) & Card Maker | Solomon J',
    description:
      'Read all 66 Bible books chapter by chapter in parallel Romanized Tamil (Tanglish), தமிழ், and English, search curated verses, and export HD 1080x1080 PNG share cards for free.',
    path: '/tools/tanglish-bible',
  });

  const [mode, setMode] = useState('reader'); // reader | topics
  const [selectedBookId, setSelectedBookId] = useState('PSA');
  const [selectedChapter, setSelectedChapter] = useState(23);
  const [showBookPicker, setShowBookPicker] = useState(false);
  const [showChapterGrid, setShowChapterGrid] = useState(true);
  const [testamentFilter, setTestamentFilter] = useState('ALL'); // ALL | OT | NT
  const [bookSearch, setBookSearch] = useState('');

  const [loadedBookData, setLoadedBookData] = useState(null);
  const [loadingBook, setLoadingBook] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [chapterQuery, setChapterQuery] = useState('');
  const [topicQuery, setTopicQuery] = useState('');
  const [topic, setTopic] = useState('All');
  const [scripts, setScripts] = useState({ tanglish: true, tamil: true, english: true });
  const [fontSize, setFontSize] = useState('md'); // sm | md | lg

  const [selectedVerse, setSelectedVerse] = useState(
    DEFAULT_PSA_23_VERSES[0] || versesSample[0]
  );
  const [cardThemeId, setCardThemeId] = useState('obsidian');
  const [copiedId, setCopiedId] = useState(null);

  const activeBookMeta = useMemo(
    () => booksIndex.find((b) => b.id === selectedBookId) || booksIndex[0],
    [selectedBookId]
  );

  useEffect(() => {
    if (mode !== 'reader') return;
    let cancelled = false;
    setLoadingBook(true);
    setLoadError('');
    loadBibleBook(selectedBookId)
      .then(({ data }) => {
        if (cancelled) return;
        setLoadedBookData(data);
        setLoadingBook(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err?.message || 'Unable to load chapter data.');
        setLoadingBook(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedBookId, mode]);

  const chapterVerses = useMemo(() => {
    if (loadedBookData && loadedBookData.id === selectedBookId) {
      const chRows = loadedBookData.chapters?.[String(selectedChapter)] || [];
      return chRows.map(([verseNum, tg, ta, en]) => ({
        id: `${selectedBookId}_${selectedChapter}_${verseNum}`,
        ref: `${loadedBookData.en} ${selectedChapter}:${verseNum}`,
        verse: verseNum,
        tanglish: tg,
        tamil: ta,
        english: en,
        topic: `${loadedBookData.en} · ${loadedBookData.ta}`,
      }));
    }
    if (selectedBookId === 'PSA' && selectedChapter === 23) {
      return DEFAULT_PSA_23_VERSES;
    }
    return [];
  }, [loadedBookData, selectedBookId, selectedChapter]);

  const filteredChapterVerses = useMemo(() => {
    const q = chapterQuery.trim().toLowerCase();
    if (!q) return chapterVerses;
    return chapterVerses.filter(
      (v) =>
        String(v.verse).includes(q) ||
        v.tanglish.toLowerCase().includes(q) ||
        v.tamil.toLowerCase().includes(q) ||
        v.english.toLowerCase().includes(q)
    );
  }, [chapterVerses, chapterQuery]);

  const filteredTopicVerses = useMemo(() => {
    const q = topicQuery.trim().toLowerCase();
    return versesSample.filter((v) => {
      const matchTopic = topic === 'All' || v.topic === topic;
      const matchQ =
        !q ||
        v.ref.toLowerCase().includes(q) ||
        v.tanglish.toLowerCase().includes(q) ||
        v.english.toLowerCase().includes(q) ||
        v.tamil.toLowerCase().includes(q) ||
        v.topic.toLowerCase().includes(q);
      return matchTopic && matchQ;
    });
  }, [topicQuery, topic]);

  const filteredBooks = useMemo(() => {
    const q = bookSearch.trim().toLowerCase();
    return booksIndex.filter((b) => {
      const matchTestament = testamentFilter === 'ALL' || b.testament === testamentFilter;
      const matchQ =
        !q ||
        b.en.toLowerCase().includes(q) ||
        b.ta.includes(bookSearch.trim()) ||
        b.tg.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q);
      return matchTestament && matchQ;
    });
  }, [testamentFilter, bookSearch]);

  const handleSelectBook = (bookId) => {
    const meta = booksIndex.find((b) => b.id === bookId);
    setSelectedBookId(bookId);
    setSelectedChapter(1);
    setChapterQuery('');
    setShowBookPicker(false);
    setShowChapterGrid(true);
    if (meta && loadedBookData?.id === bookId) {
      const firstRow = loadedBookData.chapters?.['1']?.[0];
      if (firstRow) {
        setSelectedVerse({
          id: `${bookId}_1_${firstRow[0]}`,
          ref: `${meta.en} 1:${firstRow[0]}`,
          verse: firstRow[0],
          tanglish: firstRow[1],
          tamil: firstRow[2],
          english: firstRow[3],
          topic: `${meta.en} · ${meta.ta}`,
        });
      }
    }
  };

  // Auto-update quote card verse when switching to a chapter whose first verse arrives from fetch
  useEffect(() => {
    if (mode !== 'reader' || chapterVerses.length === 0) return;
    setSelectedVerse((prev) => {
      if (prev && chapterVerses.some((v) => v.id === prev.id)) return prev;
      return chapterVerses[0];
    });
  }, [mode, chapterVerses]);

  const toggleScript = (key) => {
    setScripts((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.tanglish && !next.tamil && !next.english) return prev;
      return next;
    });
  };

  const cardTheme = CARD_THEMES.find((t) => t.id === cardThemeId) || CARD_THEMES[0];
  const fontCls = FONT_SIZE_STYLES[fontSize] || FONT_SIZE_STYLES.md;

  const activeVerse = selectedVerse || chapterVerses[0] || versesSample[0];

  // Build script segments for Quote Card (both Preview & Canvas respect toggles cleanly)
  const cardSegments = useMemo(() => {
    if (!activeVerse) return { primary: '', secondaries: [] };
    const order = [
      scripts.tanglish && activeVerse.tanglish
        ? { key: 'tanglish', text: formatSentenceStart(activeVerse.tanglish), quoted: true }
        : null,
      scripts.tamil && activeVerse.tamil
        ? { key: 'tamil', text: activeVerse.tamil, quoted: false }
        : null,
      scripts.english && activeVerse.english
        ? { key: 'english', text: activeVerse.english, quoted: false }
        : null,
    ].filter(Boolean);
    if (order.length === 0) {
      return {
        primary: formatSentenceStart(activeVerse.tanglish || activeVerse.english || ''),
        secondaries: [],
      };
    }
    return {
      primary: order[0].quoted ? `"${order[0].text}"` : order[0].text,
      secondaries: order.slice(1).map((s) => s.text),
    };
  }, [activeVerse, scripts]);

  const handleCopyVerse = (v) => {
    if (!v || typeof navigator === 'undefined' || !navigator.clipboard) return;
    const parts = [v.ref];
    if (scripts.tanglish && v.tanglish) parts.push(formatSentenceStart(v.tanglish));
    if (scripts.tamil && v.tamil) parts.push(v.tamil);
    if (scripts.english && v.english) parts.push(`"${v.english}"`);
    navigator.clipboard.writeText(parts.join('\n\n')).then(() => {
      setCopiedId(v.id);
      setTimeout(() => setCopiedId(null), 1800);
    });
  };

  const handleDownloadCard = () => {
    if (typeof document === 'undefined' || !activeVerse) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = cardTheme.bg;
    ctx.fillRect(0, 0, 1080, 1080);

    ctx.strokeStyle = cardTheme.border;
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, 984, 984);

    // Header
    ctx.fillStyle = cardTheme.accent;
    ctx.font = 'bold 28px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(activeVerse.ref.toUpperCase(), 96, 132);

    ctx.fillStyle = cardTheme.sub;
    ctx.font = '500 22px sans-serif';
    ctx.fillText(activeVerse.topic || '', 96, 172);

    // Adaptive font scaling so long verses fit cleanly above watermark (y <= 920)
    let chosenSize = 44;
    let primaryLines = [];
    let secondaryBlocks = [];
    let subFontSize = 24;

    for (const pSize of [44, 38, 32, 27]) {
      chosenSize = pSize;
      subFontSize = Math.max(20, Math.round(pSize * 0.56));
      ctx.font = `bold ${pSize}px sans-serif`;
      primaryLines = wrapCanvasLines(ctx, cardSegments.primary, 888);

      ctx.font = `500 ${subFontSize}px sans-serif`;
      secondaryBlocks = cardSegments.secondaries.map((txt) => wrapCanvasLines(ctx, txt, 888));

      const totalHeight =
        primaryLines.length * (pSize * 1.38) +
        (secondaryBlocks.length > 0 ? 58 : 0) +
        secondaryBlocks.reduce((acc, lines) => acc + lines.length * (subFontSize * 1.4) + 18, 0);

      if (240 + totalHeight <= 920) break;
    }

    let y = 250;
    ctx.fillStyle = cardTheme.text;
    ctx.font = `bold ${chosenSize}px sans-serif`;
    for (const line of primaryLines.slice(0, 11)) {
      ctx.fillText(line, 96, y);
      y += chosenSize * 1.38;
    }

    if (secondaryBlocks.length > 0 && y < 860) {
      y += 18;
      ctx.strokeStyle = cardTheme.border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(96, y);
      ctx.lineTo(360, y);
      ctx.stroke();

      y += 42;
      ctx.fillStyle = cardTheme.sub;
      ctx.font = `500 ${subFontSize}px sans-serif`;
      for (const lines of secondaryBlocks) {
        for (const line of lines) {
          if (y > 925) break;
          ctx.fillText(line, 96, y);
          y += subFontSize * 1.4;
        }
        y += 14;
      }
    }

    // Watermark footer
    ctx.fillStyle = cardTheme.accent;
    ctx.font = 'bold 22px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText('TANGLISH BIBLE · SOLOMONJ.COM', 96, 986);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `${activeVerse.ref.replace(/[\s:]+/g, '-').toLowerCase()}-tanglish.png`;
    a.click();
  };

  const renderedVerses = mode === 'reader' ? filteredChapterVerses : filteredTopicVerses;

  return (
    <ToolShell
      slug="/tools/tanglish-bible"
      title="Tanglish Bible Reader (66 Books) & Card Studio"
      subtitle="Read all 66 Bible books chapter by chapter in parallel Romanized Tamil (Tanglish), தமிழ், and English — search curated topics, copy multi-script verses, and export 1080×1080 HD share cards."
      badge="ALL 66 BOOKS · 31,100 VERSES · PNG EXPORT"
      appId="tanglish-bible"
      appName="Tanglish Bible"
      appTagline="31,100 Verses · Full Offline Search · Audio TTS"
      appPlayUrl={PLAY_URL}
      faqs={FAQS}
    >
      {/* Top Bar: Mode Switch + Script Toggles + Font Size */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-zinc-200 bg-zinc-100 p-1">
          <button
            type="button"
            onClick={() => setMode('reader')}
            className={`whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition-all sm:px-4 sm:text-sm ${
              mode === 'reader'
                ? 'bg-zinc-950 text-white shadow-2xs'
                : 'text-zinc-600 hover:text-zinc-950'
            }`}
          >
            Read Bible <span className="hidden sm:inline">(66 Books)</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('topics')}
            className={`whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition-all sm:px-4 sm:text-sm ${
              mode === 'topics'
                ? 'bg-zinc-950 text-white shadow-2xs'
                : 'text-zinc-600 hover:text-zinc-950'
            }`}
          >
            Popular Topics <span className="hidden sm:inline">({versesSample.length})</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Script Toggles */}
          <div className="flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 p-1">
            {[
              { key: 'tanglish', label: 'Tanglish' },
              { key: 'tamil', label: 'தமிழ்' },
              { key: 'english', label: 'EN' },
            ].map((sc) => (
              <button
                key={sc.key}
                type="button"
                onClick={() => toggleScript(sc.key)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  scripts[sc.key]
                    ? 'bg-zinc-950 text-white'
                    : 'text-zinc-500 hover:text-zinc-950'
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>

          {/* Font Size S / M / L */}
          <div className="inline-flex items-center gap-0.5 rounded-full border border-zinc-200 bg-zinc-50 p-1">
            <Type className="mx-1.5 h-3.5 w-3.5 text-zinc-400" />
            {['sm', 'md', 'lg'].map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setFontSize(sz)}
                className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold uppercase ${
                  fontSize === sz
                    ? 'bg-zinc-950 text-white'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {sz === 'sm' ? 'S' : sz === 'md' ? 'M' : 'L'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
        {/* Left: Book/Chapter Reader OR Curated Topics + Verse Cards */}
        <div className="space-y-5 lg:col-span-7">
          {mode === 'reader' ? (
            <div className="rounded-3xl border border-zinc-200 bg-zinc-50/80 p-4 sm:p-5">
              {/* Quick Popular Books + Active Book Switcher Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-zinc-950 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300 uppercase">
                      {activeBookMeta.testament}
                    </span>
                    <h2 className="font-heading text-lg font-bold text-zinc-950">
                      {activeBookMeta.en} · {activeBookMeta.ta}
                    </h2>
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                    Chapter {selectedChapter} of {activeBookMeta.chapters} ·{' '}
                    {activeBookMeta.verses.toLocaleString()} verses in book
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowBookPicker((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-950 shadow-2xs hover:border-zinc-950"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-amber-600" />
                    <span>All 66 Books</span>
                    {showBookPicker ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>

                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      disabled={selectedChapter <= 1}
                      onClick={() => setSelectedChapter((c) => Math.max(1, c - 1))}
                      aria-label="Previous chapter"
                      className="rounded-full border border-zinc-200 bg-white p-1.5 text-zinc-700 hover:border-zinc-400 disabled:opacity-35"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={selectedChapter >= activeBookMeta.chapters}
                      onClick={() =>
                        setSelectedChapter((c) => Math.min(activeBookMeta.chapters, c + 1))
                      }
                      aria-label="Next chapter"
                      className="rounded-full border border-zinc-200 bg-white p-1.5 text-zinc-700 hover:border-zinc-400 disabled:opacity-35"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick Book Shortcuts */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {POPULAR_BOOK_IDS.map((bid) => {
                  const b = booksIndex.find((item) => item.id === bid);
                  if (!b) return null;
                  const active = selectedBookId === bid;
                  return (
                    <button
                      key={bid}
                      type="button"
                      onClick={() => handleSelectBook(bid)}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-zinc-950 bg-zinc-950 text-white'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                      }`}
                    >
                      {b.en}
                    </button>
                  );
                })}
              </div>

              {/* Expandable 66-Book Browser */}
              {showBookPicker && (
                <div className="mt-4 rounded-2xl border border-zinc-200 bg-white p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex rounded-full border border-zinc-200 bg-zinc-50 p-1">
                      {[
                        { id: 'ALL', label: 'All (66)' },
                        { id: 'OT', label: 'Old Testament (39)' },
                        { id: 'NT', label: 'New Testament (27)' },
                      ].map((tf) => (
                        <button
                          key={tf.id}
                          type="button"
                          onClick={() => setTestamentFilter(tf.id)}
                          className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                            testamentFilter === tf.id
                              ? 'bg-zinc-950 text-white'
                              : 'text-zinc-600 hover:text-zinc-950'
                          }`}
                        >
                          {tf.label}
                        </button>
                      ))}
                    </div>

                    <div className="relative flex-1 sm:max-w-[220px]">
                      <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                      <input
                        type="text"
                        value={bookSearch}
                        onChange={(e) => setBookSearch(e.target.value)}
                        placeholder="Find book..."
                        className="w-full rounded-full border border-zinc-200 bg-zinc-50 py-1.5 pr-3 pl-8 text-xs text-zinc-950 outline-none focus:border-zinc-950 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid max-h-60 grid-cols-2 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-3">
                    {filteredBooks.map((b) => {
                      const active = b.id === selectedBookId;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => handleSelectBook(b.id)}
                          className={`flex flex-col rounded-xl border px-3 py-2 text-left transition-colors ${
                            active
                              ? 'border-zinc-950 bg-zinc-950 text-white'
                              : 'border-zinc-200 bg-zinc-50/70 text-zinc-800 hover:border-zinc-400 hover:bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="truncate text-xs font-bold">{b.en}</span>
                            <span
                              className={`font-mono text-[10px] ${
                                active ? 'text-amber-300' : 'text-zinc-400'
                              }`}
                            >
                              {b.chapters}ch
                            </span>
                          </div>
                          <span
                            className={`mt-0.5 truncate text-[11px] ${
                              active ? 'text-zinc-300' : 'text-zinc-500'
                            }`}
                          >
                            {b.ta}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Chapter Picker Grid for Active Book */}
              <div className="mt-4 border-t border-zinc-200/80 pt-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setShowChapterGrid((v) => !v)}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wide text-zinc-700 uppercase hover:text-zinc-950"
                  >
                    <span>
                      Select Chapter (1–{activeBookMeta.chapters})
                    </span>
                    {showChapterGrid ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>

                  {loadingBook && (
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-amber-700">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Loading {activeBookMeta.id}...
                    </span>
                  )}
                </div>

                {showChapterGrid && (
                  <div className="grid max-h-40 grid-cols-7 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-10">
                    {Array.from({ length: activeBookMeta.chapters }, (_, i) => i + 1).map(
                      (chNum) => {
                        const active = chNum === selectedChapter;
                        return (
                          <button
                            key={chNum}
                            type="button"
                            onClick={() => setSelectedChapter(chNum)}
                            className={`rounded-lg border py-1.5 font-mono text-xs font-semibold transition-colors ${
                              active
                                ? 'border-zinc-950 bg-zinc-950 text-white'
                                : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                            }`}
                          >
                            {chNum}
                          </button>
                        );
                      }
                    )}
                  </div>
                )}

                {/* Filter inside current chapter */}
                <div className="relative mt-3">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    value={chapterQuery}
                    onChange={(e) => setChapterQuery(e.target.value)}
                    placeholder={`Filter inside ${activeBookMeta.en} ${selectedChapter} (verse #, Tanglish, தமிழ், EN)...`}
                    className="w-full rounded-full border border-zinc-200 bg-white py-2 pr-4 pl-9 text-xs text-zinc-950 outline-none focus:border-zinc-950 sm:text-sm"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-zinc-200 bg-zinc-50/70 p-4 sm:p-5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={topicQuery}
                  onChange={(e) => setTopicQuery(e.target.value)}
                  placeholder="Search e.g. Psalm 23, samadhanam, peace, அன்பு..."
                  className="w-full rounded-full border border-zinc-200 bg-white py-2.5 pr-4 pl-10 text-sm text-zinc-950 outline-none focus:border-zinc-950"
                />
              </div>

              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {TOPICS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTopic(t)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                      topic === t
                        ? 'border-zinc-950 bg-zinc-950 text-white'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Status Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-xs text-zinc-500">
            {mode === 'reader' ? (
              <span>
                {activeBookMeta.en} {selectedChapter} · {renderedVerses.length} verses
              </span>
            ) : (
              <span>
                Showing {renderedVerses.length} curated topic verses (all 31,100 in Read Bible)
              </span>
            )}
            <span className="text-[11px] text-zinc-400">
              Click any verse to preview HD Card →
            </span>
          </div>

          {loadError && mode === 'reader' ? (
            <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
              {loadError}
            </div>
          ) : loadingBook && renderedVerses.length === 0 ? (
            <div className="flex items-center justify-center gap-2 rounded-3xl border border-zinc-200 bg-zinc-50 p-12 text-sm text-zinc-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>
                Loading {activeBookMeta.en} Chapter {selectedChapter}...
              </span>
            </div>
          ) : renderedVerses.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-zinc-300 bg-zinc-50/70 p-10 text-center text-sm text-zinc-600">
              No verses matched your filter. Try clearing the search box.
            </div>
          ) : (
            <div className="space-y-3">
              {renderedVerses.map((v, idx) => {
                const isSelected = activeVerse?.id === v.id;
                const vNum = v.verse ?? idx + 1;
                return (
                  <article
                    key={v.id}
                    onClick={() => setSelectedVerse(v)}
                    className={`cursor-pointer rounded-2xl border p-4 transition-all sm:p-5 ${
                      isSelected
                        ? 'border-zinc-950 bg-white shadow-sm ring-1 ring-zinc-950/15'
                        : 'border-zinc-200 bg-white hover:border-zinc-400'
                    }`}
                  >
                    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 font-mono text-[11px] font-bold ${
                            isSelected
                              ? 'bg-amber-400 text-zinc-950'
                              : 'bg-zinc-950 text-white'
                          }`}
                        >
                          {vNum}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-zinc-800">
                          {v.ref}
                        </span>
                        {isSelected && (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                            On Card
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyVerse(v);
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:border-zinc-400"
                      >
                        {copiedId === v.id ? (
                          <Check className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        <span>{copiedId === v.id ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    <div className="space-y-2 leading-relaxed">
                      {scripts.tanglish && (
                        <p className={`font-semibold text-zinc-950 ${fontCls.tg}`}>
                          {formatSentenceStart(v.tanglish)}
                        </p>
                      )}
                      {scripts.tamil && (
                        <p className={`text-zinc-800 ${fontCls.ta}`}>{v.tamil}</p>
                      )}
                      {scripts.english && (
                        <p className={`text-zinc-600 ${fontCls.en}`}>{v.english}</p>
                      )}
                    </div>
                  </article>
                );
              })}

              {/* Bottom Chapter Navigation in Reader Mode */}
              {mode === 'reader' && (
                <div className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3">
                  <button
                    type="button"
                    disabled={selectedChapter <= 1}
                    onClick={() => {
                      setSelectedChapter((c) => Math.max(1, c - 1));
                      window?.scrollTo?.({ top: 180, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-800 hover:border-zinc-400 disabled:opacity-35"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Prev Chapter</span>
                  </button>
                  <span className="font-mono text-xs text-zinc-500">
                    {activeBookMeta.en} {selectedChapter} / {activeBookMeta.chapters}
                  </span>
                  <button
                    type="button"
                    disabled={selectedChapter >= activeBookMeta.chapters}
                    onClick={() => {
                      setSelectedChapter((c) => Math.min(activeBookMeta.chapters, c + 1));
                      window?.scrollTo?.({ top: 180, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-800 hover:border-zinc-400 disabled:opacity-35"
                  >
                    <span>Next Chapter</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Sticky Quote Card Maker */}
        <div className="lg:sticky lg:top-24 lg:col-span-5">
          <div className="rounded-3xl border border-zinc-200 bg-zinc-50/80 p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-zinc-950">
                <Sparkles className="h-4 w-4 text-amber-600" />
                <span>HD Quote Card Studio</span>
              </h2>
              <div className="flex items-center gap-1.5">
                {CARD_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setCardThemeId(t.id)}
                    title={t.label}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all ${
                      cardThemeId === t.id
                        ? 'border-zinc-950 bg-zinc-950 text-white'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {activeVerse && (
              <div
                className={`flex min-h-[340px] flex-col justify-between rounded-2xl border p-6 shadow-sm sm:p-7 ${cardTheme.previewCls}`}
              >
                <div>
                  <span
                    className="font-mono text-xs font-bold tracking-wider uppercase"
                    style={{ color: cardTheme.accent }}
                  >
                    {activeVerse.ref}
                  </span>
                  <p className="mt-1 text-xs opacity-65">{activeVerse.topic}</p>
                </div>

                <div className="my-5 space-y-3">
                  <p
                    className={`font-heading leading-relaxed font-bold ${
                      cardSegments.primary.length > 180
                        ? 'text-base sm:text-lg'
                        : 'text-lg sm:text-xl'
                    }`}
                  >
                    {cardSegments.primary}
                  </p>
                  {cardSegments.secondaries.map((sec, i) => (
                    <p key={i} className="text-xs leading-relaxed opacity-80">
                      {sec}
                    </p>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-current/15 pt-3 font-mono text-[10.5px] opacity-75">
                  <span style={{ color: cardTheme.accent }}>TANGLISH BIBLE</span>
                  <span>1080×1080 PNG</span>
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleDownloadCard}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-600"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download PNG Card</span>
              </button>
              <button
                type="button"
                onClick={() => handleCopyVerse(activeVerse)}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-800 hover:border-zinc-400"
              >
                {copiedId === activeVerse?.id ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedId === activeVerse?.id ? 'Copied' : 'Copy Text'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
