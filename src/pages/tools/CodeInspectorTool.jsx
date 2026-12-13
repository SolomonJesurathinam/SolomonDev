import React, { useState, useEffect, useMemo } from 'react';
import {
  Braces,
  Table,
  FileText,
  Copy,
  Download,
  Check,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  Search,
  AlertTriangle,
  CheckCircle2,
  Upload,
  ChevronRight,
  ChevronDown,
  FolderTree,
  Code2,
} from 'lucide-react';
import ToolShell from '../../components/ToolShell';
import { usePageMeta } from '../../hooks/usePageMeta';

const SAMPLE_JSON = `{
  "app": "Universal Reader",
  "developer": "Solomon J",
  "offlineFirst": true,
  "supportedFormats": [
    "JSON",
    "CSV",
    "TSV",
    "Markdown",
    "DOCX / XLSX / PPTX",
    "PDF & IPYNB"
  ],
  "privacy": {
    "cloudUpload": false,
    "accountRequired": false
  }
}`;

const SAMPLE_CSV = `Format,Category,Extension,Interactive Mode
Jupyter Notebook,Data Science,.ipynb,Native & Plot Engines
JSON Payload,Developer Data,.json,Formatter & Collapsible Tree
Spreadsheet Table,Structured Data,.csv / .tsv,Sortable Search Grid
Markdown Note,Documentation,.md,Live GFM Preview
Portable Document,Office & Scans,.pdf,Visual Merge & Split`;

const SAMPLE_MD = `# Universal Reader Notes

Inspect **Markdown**, **JSON**, **CSV**, and **TSV** files privately in your browser.

- Zero cloud uploads — everything runs in local RAM
- Auto-detects dropped \`.json\`, \`.csv\`, \`.tsv\`, and \`.md\` files
- Exports formatted JSON, filtered CSV, or HTML cleanly

> Tip: Drop any local text dataset above to inspect it immediately without uploading.

\`\`\`kotlin
val readerMode = "OfflineFirst"
println("Running cleanly in $readerMode")
\`\`\``;

function downloadText(content, filename, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

function detectDelimiter(text) {
  const firstLine =
    (text || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find(Boolean) || '';
  let tabs = 0;
  let commas = 0;
  let semis = 0;
  let inQuotes = false;
  for (let i = 0; i < firstLine.length; i += 1) {
    const ch = firstLine[i];
    if (ch === '"') inQuotes = !inQuotes;
    else if (!inQuotes) {
      if (ch === '\t') tabs += 1;
      else if (ch === ',') commas += 1;
      else if (ch === ';') semis += 1;
    }
  }
  if (tabs >= commas && tabs > 0) return '\t';
  if (semis > commas && semis > 0) return ';';
  return ',';
}

function parseDelimitedRows(text, delimiter = ',') {
  const rows = [];
  let row = [];
  let val = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];
    if (ch === '"') {
      if (inQuotes && next === '"') {
        val += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      row.push(val.trim());
      val = '';
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && next === '\n') i += 1;
      row.push(val.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      val = '';
    } else {
      val += ch;
    }
  }
  if (val.length > 0 || row.length > 0) {
    row.push(val.trim());
    if (row.some((c) => c.length > 0)) rows.push(row);
  }
  return rows;
}

function sortJsonKeys(obj) {
  if (Array.isArray(obj)) return obj.map(sortJsonKeys);
  if (obj && typeof obj === 'object') {
    return Object.keys(obj)
      .sort()
      .reduce((acc, k) => {
        acc[k] = sortJsonKeys(obj[k]);
        return acc;
      }, {});
  }
  return obj;
}

function JsonTreeNode({ label, value, depth = 0 }) {
  const isArr = Array.isArray(value);
  const isObj = !isArr && value !== null && typeof value === 'object';
  const [open, setOpen] = useState(depth < 2);

  if (!isArr && !isObj) {
    let valColor = 'text-zinc-900';
    let formattedVal = String(value);
    if (typeof value === 'string') {
      valColor = 'text-emerald-700';
      formattedVal = `"${value}"`;
    } else if (typeof value === 'number') {
      valColor = 'text-amber-700';
    } else if (typeof value === 'boolean') {
      valColor = 'text-violet-700 font-semibold';
    } else if (value === null) {
      valColor = 'text-zinc-400 italic';
      formattedVal = 'null';
    }
    return (
      <div className="flex flex-wrap items-baseline gap-1.5 py-0.5 font-mono text-xs">
        {label !== undefined && <span className="font-semibold text-blue-700">"{label}":</span>}
        <span className={`break-all ${valColor}`}>{formattedVal}</span>
      </div>
    );
  }

  const entries = isArr ? value.map((v, i) => [String(i), v]) : Object.entries(value);
  const summary = isArr ? `[${entries.length}]` : `{${entries.length}}`;

  return (
    <div className="py-0.5 font-mono text-xs">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 rounded px-1 py-0.5 text-left hover:bg-zinc-200/70"
      >
        {open ? (
          <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 text-zinc-500" />
        )}
        {label !== undefined && <span className="font-semibold text-blue-700">"{label}":</span>}
        <span className="text-zinc-500">{summary}</span>
      </button>
      {open && entries.length > 0 && (
        <div className="mt-0.5 ml-4 border-l border-zinc-200 pl-3">
          {entries.map(([k, v]) => (
            <JsonTreeNode key={k} label={isArr ? undefined : k} value={v} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

const FAQS = [
  {
    q: 'Is my JSON, CSV, TSV, or Markdown file sent over the network?',
    a: 'No. File parsing, validation, CSV/TSV delimiter detection, tree inspection, and Markdown rendering execute completely locally inside your browser.',
  },
  {
    q: 'Does it detect .csv and tab-separated .tsv files automatically?',
    a: 'Yes! Drop any .json, .csv, .tsv, or .md file into the intake bar above — the tool switches to the matching tab, detects commas vs tabs vs semicolons, and renders the data immediately.',
  },
  {
    q: 'Can I filter CSV rows and export them as JSON or cleaned CSV?',
    a: 'Yes! Use the search box and clickable column headers in the CSV / TSV Explorer tab, then click Export JSON or Export CSV to save the filtered result.',
  },
  {
    q: 'Need a multi-format document & code viewer offline on Android?',
    a: 'Universal Reader opens DOCX, XLSX, PPTX, PDF, CSV, JSON, Markdown, IPYNB, emails, and 30+ programming languages completely offline on Android.',
  },
];

export default function CodeInspectorTool() {
  usePageMeta({
    title: 'Local JSON, CSV/TSV & Markdown File Inspector | Solomon J',
    description:
      'Drop or paste JSON, CSV, TSV, and Markdown files locally: validate and browse JSON trees, explore sortable CSV/TSV tables with JSON/CSV export, and preview Markdown.',
    path: '/tools/code-inspector',
  });

  const [tab, setTab] = useState('json'); // json | csv | md
  const [isDragging, setIsDragging] = useState(false);
  const [fileStatus, setFileStatus] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  // JSON state
  const [jsonInput, setJsonInput] = useState(SAMPLE_JSON);
  const [jsonError, setJsonError] = useState('');
  const [jsonView, setJsonView] = useState('editor'); // editor | tree

  // CSV/TSV state
  const [csvInput, setCsvInput] = useState(SAMPLE_CSV);
  const [csvQuery, setCsvQuery] = useState('');
  const [sortCol, setSortCol] = useState({ idx: -1, asc: true });

  // Markdown state
  const [mdInput, setMdInput] = useState(SAMPLE_MD);
  const [mdLibs, setMdLibs] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      const [{ marked }, dp] = await Promise.all([import('marked'), import('dompurify')]);
      if (!active) return;
      marked.setOptions({ gfm: true, breaks: true });
      setMdLibs({ marked, DOMPurify: dp.default || dp });
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleOpenFile = async (file) => {
    if (!file) return;
    const text = await file.text();
    const lower = file.name.toLowerCase();
    if (lower.endsWith('.json') || lower.endsWith('.geojson')) {
      setJsonInput(text);
      setJsonError('');
      setTab('json');
    } else if (lower.endsWith('.csv') || lower.endsWith('.tsv')) {
      setCsvInput(text);
      setCsvQuery('');
      setSortCol({ idx: -1, asc: true });
      setTab('csv');
    } else if (lower.endsWith('.md') || lower.endsWith('.markdown')) {
      setMdInput(text);
      setTab('md');
    } else {
      const trimmed = text.trim();
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        setJsonInput(text);
        setJsonError('');
        setTab('json');
      } else {
        setMdInput(text);
        setTab('md');
      }
    }
    setFileStatus(`Loaded "${file.name}" (${Math.max(1, Math.round(file.size / 1024))} KB) locally in browser.`);
  };

  const formatJson = (indent = 2, sorted = false) => {
    try {
      const parsed = JSON.parse(jsonInput);
      const data = sorted ? sortJsonKeys(parsed) : parsed;
      setJsonInput(JSON.stringify(data, null, indent));
      setJsonError('');
    } catch (e) {
      setJsonError(e.message || 'Invalid JSON syntax');
    }
  };

  const jsonParsedState = useMemo(() => {
    try {
      const parsed = JSON.parse(jsonInput);
      const detail = Array.isArray(parsed)
        ? `${parsed.length} items`
        : typeof parsed === 'object' && parsed !== null
        ? `${Object.keys(parsed).length} root keys`
        : typeof parsed;
      return { ok: true, parsed, detail: `Valid JSON · ${detail}` };
    } catch (e) {
      return { ok: false, parsed: null, detail: e.message };
    }
  }, [jsonInput]);

  const detectedDelimiter = useMemo(() => detectDelimiter(csvInput), [csvInput]);
  const delimiterLabel =
    detectedDelimiter === '\t'
      ? 'TSV (Tab)'
      : detectedDelimiter === ';'
      ? 'Semicolon'
      : 'CSV (Comma)';

  const parsedCsv = useMemo(
    () => parseDelimitedRows(csvInput, detectedDelimiter),
    [csvInput, detectedDelimiter]
  );
  const csvHeaders = parsedCsv[0] || [];
  const totalCsvRows = Math.max(0, parsedCsv.length - 1);

  const csvBody = useMemo(() => {
    const q = csvQuery.trim().toLowerCase();
    let rows = parsedCsv.slice(1);
    if (q) {
      rows = rows.filter((r) => r.some((cell) => cell.toLowerCase().includes(q)));
    }
    if (sortCol.idx >= 0) {
      rows = [...rows].sort((a, b) => {
        const va = a[sortCol.idx] ?? '';
        const vb = b[sortCol.idx] ?? '';
        const na = Number(va);
        const nb = Number(vb);
        if (!Number.isNaN(na) && !Number.isNaN(nb) && va !== '' && vb !== '') {
          return sortCol.asc ? na - nb : nb - na;
        }
        return sortCol.asc ? va.localeCompare(vb) : vb.localeCompare(va);
      });
    }
    return rows;
  }, [parsedCsv, csvQuery, sortCol]);

  const renderedMd = useMemo(() => {
    if (!mdLibs) return '';
    return mdLibs.DOMPurify.sanitize(mdLibs.marked.parse(mdInput || ''));
  }, [mdLibs, mdInput]);

  const copyText = (text, key) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1500);
  };

  const exportCsvAsJson = () => {
    const out = csvBody.map((row) =>
      csvHeaders.reduce((acc, h, idx) => {
        acc[h || `col_${idx}`] = row[idx] ?? '';
        return acc;
      }, {})
    );
    downloadText(JSON.stringify(out, null, 2), 'table_export.json', 'application/json');
  };

  const exportFilteredCsv = () => {
    const escapeCell = (v) => {
      const s = String(v ?? '');
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const all = [csvHeaders, ...csvBody].map((r) => r.map(escapeCell).join(',')).join('\n');
    downloadText(all, 'filtered_table.csv', 'text/csv;charset=utf-8');
  };

  return (
    <ToolShell
      slug="/tools/code-inspector"
      title="Local JSON, CSV/TSV & Markdown File Inspector"
      subtitle="Drop or paste JSON, CSV, TSV, and Markdown files locally: validate payloads & browse JSON trees, sort CSV/TSV tables, and preview Markdown with zero cloud uploads."
      appId="universal-reader"
      appName="Universal Reader"
      appTagline="Read DOCX, XLSX, PPTX, PDF, IPYNB & 30+ code languages offline on Android"
      appPlayUrl="https://play.google.com/store/apps/details?id=com.solomonj.universalreader"
      faqs={FAQS}
    >
      {/* Universal Auto-Detect File Dropper */}
      <label
        onDragOver={(e) => {
          e.preventDefault();
          if (!isDragging) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files?.[0]) handleOpenFile(e.dataTransfer.files[0]);
        }}
        className={`mb-5 flex cursor-pointer items-center justify-between gap-4 rounded-2xl border-2 border-dashed px-5 py-3.5 transition-all ${
          isDragging
            ? 'border-emerald-500 bg-emerald-50/70'
            : 'border-zinc-300 bg-zinc-50/70 hover:border-zinc-950 hover:bg-white'
        }`}
      >
        <input
          type="file"
          accept=".json,.geojson,.csv,.tsv,.md,.markdown,.txt"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.[0]) handleOpenFile(e.target.files[0]);
            e.target.value = '';
          }}
        />
        <div className="flex min-w-0 items-center gap-3.5">
          <span
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
              isDragging ? 'bg-emerald-600 text-white' : 'bg-zinc-950 text-white'
            }`}
          >
            <Upload className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="font-heading text-sm font-bold text-zinc-950">
              Drop .json, .csv, .tsv, or .md file here to auto-open
            </div>
            <p className="truncate font-mono text-xs text-zinc-500">
              {fileStatus || 'Or edit sample payloads directly below — zero uploads.'}
            </p>
          </div>
        </div>
        <span className="hidden shrink-0 rounded-full border border-zinc-200 bg-white px-3 py-1 font-mono text-[11px] font-semibold text-zinc-700 sm:inline-flex">
          Browse File
        </span>
      </label>

      {/* Tabs */}
      <div className="mb-5 inline-flex flex-wrap gap-1.5 rounded-2xl border border-zinc-200 bg-zinc-50 p-1.5">
        {[
          { id: 'json', label: 'JSON Formatter & Tree', icon: Braces },
          { id: 'csv', label: 'CSV / TSV Explorer', icon: Table },
          { id: 'md', label: 'Markdown Previewer', icon: FileText },
        ].map((item) => {
          const IconComp = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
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

      {/* JSON INSPECTOR */}
      {tab === 'json' && (
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-0.5">
                <button
                  type="button"
                  onClick={() => setJsonView('editor')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    jsonView === 'editor'
                      ? 'bg-zinc-950 text-white'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>Editor</span>
                </button>
                <button
                  type="button"
                  onClick={() => setJsonView('tree')}
                  disabled={!jsonParsedState.ok}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold disabled:opacity-40 ${
                    jsonView === 'tree'
                      ? 'bg-zinc-950 text-white'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  <FolderTree className="h-3.5 w-3.5" />
                  <span>Tree View</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => formatJson(2, false)}
                className="rounded-xl bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                Prettify
              </button>
              <button
                type="button"
                onClick={() => formatJson(0, false)}
                className="rounded-xl border border-zinc-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-zinc-100"
              >
                Minify
              </button>
              <button
                type="button"
                onClick={() => formatJson(2, true)}
                className="rounded-xl border border-zinc-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-zinc-100"
              >
                Sort Keys A–Z
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => copyText(jsonInput, 'json')}
                className="inline-flex items-center gap-1 rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-zinc-100"
              >
                {copiedKey === 'json' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedKey === 'json' ? 'Copied!' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={() => downloadText(jsonInput, 'formatted.json', 'application/json')}
                className="inline-flex items-center gap-1 rounded-xl bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download .json</span>
              </button>
            </div>
          </div>

          <div
            className={`mb-3 flex items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-xs ${
              jsonParsedState.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            {jsonParsedState.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            <span>{jsonError || jsonParsedState.detail}</span>
          </div>

          {jsonView === 'tree' && jsonParsedState.ok ? (
            <div className="max-h-[420px] overflow-auto rounded-2xl border border-zinc-200 bg-[#f6f8fa] p-4">
              <JsonTreeNode value={jsonParsedState.parsed} />
            </div>
          ) : (
            <textarea
              rows={15}
              value={jsonInput}
              onChange={(e) => {
                setJsonInput(e.target.value);
                setJsonError('');
              }}
              spellCheck={false}
              className="w-full rounded-2xl border border-zinc-200 bg-[#f6f8fa] p-4 font-mono text-xs leading-relaxed text-zinc-900 outline-none focus:border-zinc-950 focus:bg-white sm:text-[13px]"
            />
          )}
        </div>
      )}

      {/* CSV / TSV EXPLORER */}
      {tab === 'csv' && (
        <div className="flex flex-col gap-4 rounded-3xl border border-zinc-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="search"
                  value={csvQuery}
                  onChange={(e) => setCsvQuery(e.target.value)}
                  placeholder="Filter rows..."
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pr-3 pl-9 text-xs text-zinc-950 outline-none focus:border-zinc-950 focus:bg-white"
                />
              </div>
              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 font-mono text-[11px] text-zinc-600">
                {csvBody.length}/{totalCsvRows} rows · {csvHeaders.length} cols · {delimiterLabel}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={exportFilteredCsv}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-50"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download .csv</span>
              </button>
              <button
                type="button"
                onClick={exportCsvAsJson}
                className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export Filtered JSON</span>
              </button>
            </div>
          </div>

          <textarea
            rows={5}
            value={csvInput}
            onChange={(e) => setCsvInput(e.target.value)}
            spellCheck={false}
            placeholder="Paste CSV or tab-separated TSV data here..."
            className="w-full rounded-2xl border border-zinc-200 bg-[#f6f8fa] p-3.5 font-mono text-xs leading-relaxed text-zinc-900 outline-none focus:border-zinc-950 focus:bg-white"
          />

          <div className="max-h-96 overflow-auto rounded-2xl border border-zinc-200">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-zinc-100 font-mono text-[11px] text-zinc-700">
                <tr>
                  {csvHeaders.map((h, i) => {
                    const isSorted = sortCol.idx === i;
                    return (
                      <th key={`${h}-${i}`} className="border-b border-zinc-200 px-3.5 py-2.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            setSortCol((prev) => ({
                              idx: i,
                              asc: prev.idx === i ? !prev.asc : true,
                            }))
                          }
                          className={`inline-flex items-center gap-1 font-semibold hover:text-zinc-950 ${
                            isSorted ? 'text-zinc-950' : 'text-zinc-700'
                          }`}
                        >
                          <span>{h || `Col ${i + 1}`}</span>
                          {isSorted ? (
                            sortCol.asc ? (
                              <ArrowUp className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <ArrowDown className="h-3 w-3 text-emerald-600" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3 w-3 opacity-45" />
                          )}
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {csvBody.length === 0 ? (
                  <tr>
                    <td colSpan={Math.max(1, csvHeaders.length)} className="px-4 py-8 text-center text-zinc-500">
                      No rows match "{csvQuery}".
                    </td>
                  </tr>
                ) : (
                  csvBody.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-zinc-50/90">
                      {csvHeaders.map((_, cIdx) => (
                        <td key={cIdx} className="px-3.5 py-2.5 font-mono text-zinc-800">
                          {row[cIdx] ?? ''}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MARKDOWN PREVIEW */}
      {tab === 'md' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="flex flex-col rounded-3xl border border-zinc-200 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-zinc-500 uppercase">
                Markdown Source
              </span>
              <span className="font-mono text-xs text-zinc-500">
                {mdInput.trim().split(/\s+/).filter(Boolean).length} words
              </span>
            </div>
            <textarea
              rows={15}
              value={mdInput}
              onChange={(e) => setMdInput(e.target.value)}
              spellCheck={false}
              className="w-full flex-1 rounded-2xl border border-zinc-200 bg-[#f6f8fa] p-4 font-mono text-xs leading-relaxed text-zinc-900 outline-none focus:border-zinc-950 focus:bg-white"
            />
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-2.5">
              <span className="font-mono text-xs font-semibold text-zinc-500 uppercase">
                Live Preview
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyText(renderedMd, 'html')}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-zinc-800 hover:bg-zinc-100"
                >
                  {copiedKey === 'html' ? (
                    <Check className="h-3 w-3 text-emerald-600" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span>{copiedKey === 'html' ? 'Copied HTML!' : 'Copy HTML'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadText(mdInput, 'document.md', 'text/markdown;charset=utf-8')}
                  className="inline-flex items-center gap-1 rounded-lg bg-zinc-950 px-2.5 py-1 font-mono text-[11px] font-semibold text-white hover:bg-zinc-800"
                >
                  <Download className="h-3 w-3" />
                  <span>.md</span>
                </button>
              </div>
            </div>
            <div
              className="ipynb-md ipynb-md-light max-w-none"
              dangerouslySetInnerHTML={{ __html: renderedMd }}
            />
          </div>
        </div>
      )}
    </ToolShell>
  );
}
