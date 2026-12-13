import React, { useState, useEffect, useMemo } from 'react';
import {
  Upload,
  FileCode,
  Download,
  Eraser,
  Search,
  Sun,
  Moon,
  Link2,
  Loader2,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  RotateCcw,
  Terminal,
  BarChart3,
} from 'lucide-react';
import ToolShell from '../../components/ToolShell';
import IpynbChartFrame from '../../components/IpynbChartFrame';
import { usePageMeta } from '../../hooks/usePageMeta';

const SAMPLE_NOTEBOOK = {
  nbformat: 4,
  nbformat_minor: 5,
  metadata: {
    kernelspec: { display_name: 'Python 3 (ipykernel)', language: 'python', name: 'python3' },
    language_info: { name: 'python', version: '3.11.4' },
  },
  cells: [
    {
      cell_type: 'markdown',
      metadata: {},
      source: [
        '# Iris & Portfolio Signal Analysis Demo\n',
        '\n',
        'Explore how **Ipynb Viewer** renders Markdown headings, equations, Python cells, and rich outputs.\n',
        '\n',
        'Gaussian probability density formula rendered cleanly:\n',
        '$$f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}} e^{-\\frac{1}{2}\\left(\\frac{x-\\mu}{\\sigma}\\right)^2}$$\n',
      ],
    },
    {
      cell_type: 'code',
      execution_count: 1,
      metadata: {},
      outputs: [
        {
          name: 'stdout',
          output_type: 'stream',
          text: ['Loaded 150 samples | Accuracy: 98.0% | Mean Inference: 1.42 ms\n'],
        },
        {
          data: {
            'text/html': [
              '<table border="1" class="nb-table"><thead><tr><th>Model</th><th>Features</th><th>CV Score</th></tr></thead><tbody><tr><td>LightGBM</td><td>4</td><td>0.980</td></tr><tr><td>Logistic Regression</td><td>4</td><td>0.967</td></tr><tr><td>Random Forest</td><td>4</td><td>0.973</td></tr></tbody></table>',
            ],
            'text/plain': ['Model Summary Table'],
          },
          execution_count: 1,
          metadata: {},
          output_type: 'execute_result',
        },
      ],
      source: [
        'import numpy as np\n',
        'from sklearn.datasets import load_iris\n',
        '\n',
        'data = load_iris()\n',
        'print(f"Loaded {len(data.data)} samples | Accuracy: 98.0% | Mean Inference: 1.42 ms")\n',
      ],
    },
    {
      cell_type: 'code',
      execution_count: 2,
      metadata: {},
      outputs: [
        {
          data: {
            'image/svg+xml': [
              '<svg viewBox="0 0 360 110" xmlns="http://www.w3.org/2000/svg" width="360" height="110"><rect width="360" height="110" rx="8" fill="#18181b"/><rect x="28" y="42" width="44" height="46" rx="4" fill="#3b82f6"/><rect x="92" y="24" width="44" height="64" rx="4" fill="#f97316"/><rect x="156" y="34" width="44" height="54" rx="4" fill="#10b981"/><rect x="220" y="16" width="44" height="72" rx="4" fill="#8b5cf6"/><rect x="284" y="50" width="44" height="38" rx="4" fill="#eab308"/><text x="28" y="102" fill="#a1a1aa" font-family="monospace" font-size="10">Jan    Feb    Mar    Apr    May</text></svg>',
            ],
          },
          metadata: {},
          output_type: 'display_data',
        },
      ],
      source: [
        '# Sample SVG chart output embedded inside notebook cell\n',
        'plot_monthly_velocity(metrics)\n',
      ],
    },
  ],
};

const PY_TOKEN_REGEX =
  /(#[^\n]*|[fFrRbBuU]{0,2}(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(?:import|from|as|def|class|return|if|elif|else|for|in|while|with|try|except|finally|raise|yield|lambda|pass|break|continue|and|or|not|is|True|False|None)\b|\b(?:print|len|range|sum|max|min|dict|list|set|str|int|float|type|enumerate|zip|round|abs)\b|\b\d+(?:\.\d+)?\b)/g;

const PY_KEYWORDS = new Set([
  'import',
  'from',
  'as',
  'def',
  'class',
  'return',
  'if',
  'elif',
  'else',
  'for',
  'in',
  'while',
  'with',
  'try',
  'except',
  'finally',
  'raise',
  'yield',
  'lambda',
  'pass',
  'break',
  'continue',
  'and',
  'or',
  'not',
  'is',
  'True',
  'False',
  'None',
]);

const PY_BUILTINS = new Set([
  'print',
  'len',
  'range',
  'sum',
  'max',
  'min',
  'dict',
  'list',
  'set',
  'str',
  'int',
  'float',
  'type',
  'enumerate',
  'zip',
  'round',
  'abs',
]);

const DEMO_ATTACHMENT_PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAHgAAAAsCAYAAACue3wzAAAApklEQVR4nO3asQmEQABEUUswOhYsxVauCyvwUiuyMcFISzBYD5fxBT8feOl0pQyHcuueHiDAAizALw1weIDDAxwe4Jtavlt1gBsO8EX9OlcHGDBgwIABA24PeJ8+1QEGDBgwYMBPAI+/rTrAgAEDBgwYMGDAgAEDBgwYMGDAgAEDBgwYMGDAgAEDBgwYMGDAgAE388nSfwIcHuDwAIcHODzA4QEO7wTRfQjmn0HfnAAAAABJRU5ErkJggg==';

const CHARTS_DEMO_NOTEBOOK = {
  nbformat: 4,
  nbformat_minor: 5,
  metadata: {
    kernelspec: { display_name: 'Python 3 (ipykernel)', language: 'python', name: 'python3' },
    language_info: { name: 'python', version: '3.11.4' },
  },
  cells: [
    {
      cell_type: 'markdown',
      metadata: {},
      attachments: {
        'studio_signal.png': {
          'image/png': DEMO_ATTACHMENT_PNG,
        },
      },
      source: [
        '# Interactive Charts & Embedded Images Demo\n',
        '\n',
        'Markdown cell attachments resolve directly inside your browser:\n',
        '\n',
        '![Embedded Signal Badge](attachment:studio_signal.png)\n',
        '\n',
        'Below, **Plotly** and **Vega-Lite** runtimes download from CDN on demand and stay cached in your browser Cache Storage.',
      ],
    },
    {
      cell_type: 'code',
      execution_count: 1,
      metadata: {},
      outputs: [
        {
          output_type: 'display_data',
          metadata: {},
          data: {
            'application/vnd.plotly.v1+json': {
              data: [
                {
                  type: 'bar',
                  name: 'Organic Installs',
                  x: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
                  y: [420, 510, 495, 640, 725],
                  marker: { color: '#2563eb' },
                },
                {
                  type: 'scatter',
                  mode: 'lines+markers',
                  name: 'Cumulative MAU',
                  x: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
                  y: [410, 480, 530, 610, 760],
                  line: { color: '#10b981', width: 3 },
                },
              ],
              layout: {
                title: 'Weekly App Engagement (Interactive Plotly)',
                barmode: 'group',
                legend: { orientation: 'h', y: -0.2 },
              },
            },
            'text/plain': ['<plotly.graph_objs._figure.Figure>'],
          },
        },
      ],
      source: [
        'import plotly.graph_objects as go\n',
        '\n',
        'fig = go.Figure(data=[go.Bar(x=days, y=installs), go.Scatter(x=days, y=mau)])\n',
        'fig.show()',
      ],
    },
    {
      cell_type: 'code',
      execution_count: 2,
      metadata: {},
      outputs: [
        {
          output_type: 'display_data',
          metadata: {},
          data: {
            'application/vnd.vegalite.v5+json': {
              $schema: 'https://vega.github.io/schema/vega-lite/v5.json',
              description: 'Notebook format distribution via Altair / Vega-Lite',
              width: 360,
              height: 180,
              data: {
                values: [
                  { Engine: 'Native Reader', Share: 68 },
                  { Engine: 'Plotly 2D/3D', Share: 84 },
                  { Engine: 'Vega-Lite', Share: 76 },
                  { Engine: 'PDF Export', Share: 92 },
                ],
              },
              mark: { type: 'bar', cornerRadiusEnd: 5 },
              encoding: {
                x: { field: 'Engine', type: 'nominal', axis: { labelAngle: 0 } },
                y: { field: 'Share', type: 'quantitative', title: 'Usage Index' },
                color: { field: 'Engine', type: 'nominal', legend: null },
              },
            },
            'text/plain': ['alt.Chart(...)'],
          },
        },
      ],
      source: [
        'import altair as alt\n',
        'alt.Chart(df).mark_bar(cornerRadiusEnd=5).encode(x="Engine", y="Share")',
      ],
    },
    {
      cell_type: 'code',
      execution_count: 3,
      metadata: {},
      outputs: [
        {
          output_type: 'display_data',
          metadata: {},
          data: {
            'application/geo+json': {
              type: 'FeatureCollection',
              features: [
                {
                  type: 'Feature',
                  properties: {
                    name: 'Chennai Coastal Corridor',
                    stroke: '#2563eb',
                    fill: '#3b82f6',
                    'fill-opacity': 0.22,
                  },
                  geometry: {
                    type: 'Polygon',
                    coordinates: [
                      [
                        [80.22, 13.09],
                        [80.29, 13.09],
                        [80.29, 13.02],
                        [80.22, 13.02],
                        [80.22, 13.09],
                      ],
                    ],
                  },
                },
                {
                  type: 'Feature',
                  properties: {
                    name: 'Solomon J Studio Hub',
                    city: 'Chennai, India',
                    'marker-color': '#10b981',
                  },
                  geometry: {
                    type: 'Point',
                    coordinates: [80.255, 13.055],
                  },
                },
              ],
            },
            'text/plain': ['<IPython.display.GeoJSON object>'],
          },
        },
      ],
      source: ['from IPython.display import GeoJSON\n', 'GeoJSON(locations)'],
    },
  ],
};

function getNormalizedCells(nb) {
  if (!nb || typeof nb !== 'object') return [];
  if (Array.isArray(nb.cells)) return nb.cells;
  if (Array.isArray(nb.worksheets)) {
    return nb.worksheets.flatMap((ws) => (Array.isArray(ws?.cells) ? ws.cells : []));
  }
  return [];
}

function toImageDataUri(rawVal, mime = 'image/png') {
  const cleanMime = String(mime || 'image/png').split(';')[0].trim();
  const str = asText(rawVal);
  if (!str) return '';
  if (/^data:image\//i.test(str.trim())) return str.trim();
  if (cleanMime === 'image/svg+xml') {
    const trimmed = str.trim();
    if (trimmed.startsWith('<')) {
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(trimmed)}`;
    }
  }
  return `data:${cleanMime};base64,${str.replace(/\s+/g, '')}`;
}

const IMAGE_MIME_ORDER = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/gif',
  'image/webp',
  'image/svg+xml',
];

function extractAttachmentMap(attachments) {
  const lookup = new Map();
  const entries = [];
  if (!attachments || typeof attachments !== 'object') return { lookup, entries };

  for (const [name, mimeObj] of Object.entries(attachments)) {
    if (!mimeObj || typeof mimeObj !== 'object') continue;
    const foundMime =
      IMAGE_MIME_ORDER.find((m) => Boolean(mimeObj[m])) ||
      Object.keys(mimeObj).find((k) => k.startsWith('image/'));
    if (!foundMime) continue;
    const uri = toImageDataUri(mimeObj[foundMime], foundMime);
    if (!uri) continue;
    lookup.set(name, uri);
    lookup.set(name.toLowerCase(), uri);
    try {
      lookup.set(decodeURIComponent(name), uri);
    } catch {
      // ignore invalid percent encoding
    }
    entries.push({ name, uri });
  }
  return { lookup, entries };
}

function resolveCellAttachments(mdText, attachments) {
  const { lookup, entries } = extractAttachmentMap(attachments);
  if (lookup.size === 0) return { resolvedText: mdText, unreferencedImages: [] };

  const used = new Set();
  const resolvedText = mdText.replace(/attachment:([^\s)"'>]+)/gi, (full, rawRef) => {
    let uri = lookup.get(rawRef) || lookup.get(rawRef.toLowerCase());
    if (!uri) {
      try {
        const decoded = decodeURIComponent(rawRef);
        uri = lookup.get(decoded) || lookup.get(decoded.toLowerCase());
      } catch {
        // ignore decode error
      }
    }
    if (!uri) return full;
    used.add(rawRef.toLowerCase());
    return uri;
  });

  const unreferencedImages = entries.filter((item) => !used.has(item.name.toLowerCase()));
  return { resolvedText, unreferencedImages };
}

const SAFE_URI_REGEX =
  /^(?:(?:(?:f|ht)tps?|mailto|tel|blob):|data:image\/(?:png|jpeg|jpg|gif|webp|svg\+xml)|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i;

const SVG_DOMPURIFY_CONFIG = {
  USE_PROFILES: { svg: true, svgFilters: true },
  ADD_TAGS: [
    'svg',
    'g',
    'defs',
    'clipPath',
    'use',
    'style',
    'path',
    'rect',
    'circle',
    'ellipse',
    'line',
    'polyline',
    'polygon',
    'text',
    'tspan',
    'image',
  ],
};

function renderHighlightedPython(code, darkCanvas) {
  if (!code) return null;
  const parts = code.split(PY_TOKEN_REGEX);
  return parts.map((tok, i) => {
    if (!tok) return null;
    if (tok.startsWith('#')) {
      return (
        <span key={i} className={darkCanvas ? 'text-zinc-400 italic' : 'text-zinc-500 italic'}>
          {tok}
        </span>
      );
    }
    if (/^[fFrRbBuU]{0,2}["']/.test(tok)) {
      return (
        <span key={i} className={darkCanvas ? 'text-emerald-400' : 'text-emerald-700'}>
          {tok}
        </span>
      );
    }
    if (PY_KEYWORDS.has(tok)) {
      return (
        <span
          key={i}
          className={darkCanvas ? 'font-medium text-violet-400' : 'font-medium text-violet-700'}
        >
          {tok}
        </span>
      );
    }
    if (PY_BUILTINS.has(tok)) {
      return (
        <span key={i} className={darkCanvas ? 'text-sky-400' : 'text-blue-700'}>
          {tok}
        </span>
      );
    }
    if (/^\d+(?:\.\d+)?$/.test(tok)) {
      return (
        <span key={i} className={darkCanvas ? 'text-amber-300' : 'text-amber-700'}>
          {tok}
        </span>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

function asText(src) {
  if (Array.isArray(src)) return src.join('');
  return typeof src === 'string' ? src : '';
}

function stripAnsi(str) {
  // eslint-disable-next-line no-control-regex
  return (str || '').replace(/\x1B\[[0-9;]*[A-Za-z]/g, '');
}

const ANSI_LIGHT = {
  30: '#24292F',
  31: '#CF222E',
  32: '#116329',
  33: '#9A6700',
  34: '#0969DA',
  35: '#8250DF',
  36: '#1B7C83',
  37: '#57606A',
  90: '#6E7781',
  91: '#D1242F',
  92: '#1A7F37',
  93: '#BF8700',
  94: '#218BFF',
  95: '#A475F9',
  96: '#3192AA',
  97: '#24292F',
};

const ANSI_DARK = {
  30: '#8B949E',
  31: '#FF7B72',
  32: '#7EE787',
  33: '#E3B341',
  34: '#79C0FF',
  35: '#D2A8FF',
  36: '#56D4DD',
  37: '#E6EDF3',
  90: '#6E7681',
  91: '#FFA198',
  92: '#AFF5B4',
  93: '#F8E3A1',
  94: '#A5D6FF',
  95: '#E2C5FF',
  96: '#A5F3FC',
  97: '#FFFFFF',
};

function normalizeCarriageReturnsPreserveAnsi(str) {
  return (str || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => {
      if (!line.includes('\r')) return line;
      const segments = line.split('\r');
      for (let i = segments.length - 1; i >= 0; i--) {
        if (stripAnsi(segments[i]).length > 0) return segments[i];
      }
      return '';
    })
    .join('\n')
    .replace(/\n+$/, '');
}

function renderAnsiText(lineText, darkCanvas) {
  if (!lineText || !lineText.includes('\u001b[')) {
    return stripAnsi(lineText);
  }
  const palette = darkCanvas ? ANSI_DARK : ANSI_LIGHT;
  // eslint-disable-next-line no-control-regex
  const re = /\x1B\[([0-9;]*)m/g;
  const nodes = [];
  let lastIdx = 0;
  let fg = null;
  let bold = false;
  let m;

  while ((m = re.exec(lineText)) !== null) {
    if (m.index > lastIdx) {
      const chunk = stripAnsi(lineText.slice(lastIdx, m.index));
      if (chunk) {
        nodes.push(
          fg || bold ? (
            <span
              key={`${nodes.length}-${m.index}`}
              style={{ color: fg || undefined, fontWeight: bold ? 700 : undefined }}
            >
              {chunk}
            </span>
          ) : (
            <React.Fragment key={`${nodes.length}-${m.index}`}>{chunk}</React.Fragment>
          )
        );
      }
    }
    const codes = m[1] ? m[1].split(';') : [];
    if (codes.length === 0) {
      fg = null;
      bold = false;
    } else {
      for (const rawCode of codes) {
        const c = parseInt(rawCode, 10);
        if (Number.isNaN(c) || c === 0) {
          fg = null;
          bold = false;
        } else if (c === 1) {
          bold = true;
        } else if (c === 22) {
          bold = false;
        } else if (c === 39) {
          fg = null;
        } else if (palette[c]) {
          fg = palette[c];
        }
      }
    }
    lastIdx = re.lastIndex;
  }

  if (lastIdx < lineText.length) {
    const tail = stripAnsi(lineText.slice(lastIdx));
    if (tail) {
      nodes.push(
        fg || bold ? (
          <span
            key={`tail-${nodes.length}`}
            style={{ color: fg || undefined, fontWeight: bold ? 700 : undefined }}
          >
            {tail}
          </span>
        ) : (
          <React.Fragment key={`tail-${nodes.length}`}>{tail}</React.Fragment>
        )
      );
    }
  }
  return nodes;
}

function toRawGithubUrl(input) {
  const cleanUrl = input.trim().split('#')[0];
  const colabGh = cleanUrl.match(
    /^https?:\/\/colab\.research\.google\.com\/github\/([^/]+)\/([^/]+)\/blob\/(.+)$/
  );
  if (colabGh) {
    return `https://raw.githubusercontent.com/${colabGh[1]}/${colabGh[2]}/${colabGh[3]}`;
  }
  const ghBlob = cleanUrl.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/(?:blob|raw)\/(.+)$/);
  if (ghBlob) {
    return `https://raw.githubusercontent.com/${ghBlob[1]}/${ghBlob[2]}/${ghBlob[3]}`;
  }
  return cleanUrl;
}

function downloadFile(content, filename, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

const FAQS = [
  {
    q: 'Are my .ipynb notebooks uploaded to any server?',
    a: 'No. File parsing, Markdown attachments, embedded images, LaTeX math, Python/Markdown export, and output stripping run 100% locally in your browser RAM with zero server uploads.',
  },
  {
    q: 'How do Plotly, Vega-Lite/Altair, Bokeh, and GeoJSON charts work here?',
    a: 'Chart engines are downloaded on-demand from jsDelivr/Bokeh CDN only when your notebook contains interactive charts, persisted in Browser Cache Storage, and rendered inside sandboxed auto-resizing iframes.',
  },
  {
    q: 'How can I open and download a notebook from GitHub or Colab?',
    a: 'Paste any public github.com/.../blob/..., raw.githubusercontent.com, or colab.research.google.com/github/... link into the URL loader above — then click Download .ipynb to save the full notebook locally.',
  },
  {
    q: 'What does Strip Outputs (.ipynb) do?',
    a: 'It removes all cell outputs, images, and execution numbers while keeping your source Markdown and code cells intact — ideal for clean Git commits or sharing lightweight files.',
  },
  {
    q: 'When should I use the Ipynb Viewer Android app instead?',
    a: 'Use the Android app when you want instant full-offline viewing on mobile (bundled Plotly & Math engines), connected Google Drive folders, or Dark/Light A4 PDF exports.',
  },
];

const COLLAPSE_LINE_LIMIT = 20;
const COLLAPSE_PREVIEW_LINES = 12;

function StreamOrPlainBlock({ text, variant = 'plain', darkCanvas }) {
  const [expanded, setExpanded] = useState(false);
  const normalized = normalizeCarriageReturnsPreserveAnsi(text);
  const rawLines = normalized.split('\n');
  const isLong = rawLines.length > COLLAPSE_LINE_LIMIT;
  const visibleSlice =
    isLong && !expanded ? `${rawLines.slice(0, COLLAPSE_PREVIEW_LINES).join('\n')}\n…` : normalized;

  const palette =
    variant === 'stderr'
      ? darkCanvas
        ? 'border-amber-500/40 bg-[#22190c] text-amber-200'
        : 'border-amber-300 bg-amber-50 text-amber-950'
      : darkCanvas
      ? 'border-zinc-800 bg-[#131820] text-zinc-200'
      : 'border-zinc-200 bg-[#f6f8fa] text-zinc-900';

  const footerBtnPalette =
    variant === 'stderr'
      ? darkCanvas
        ? 'border-amber-500/30 bg-[#1b1409] text-amber-300 hover:bg-[#2a1f0f]'
        : 'border-amber-200 bg-amber-100/70 text-amber-900 hover:bg-amber-100'
      : darkCanvas
      ? 'border-zinc-800 bg-[#181e27] text-zinc-300 hover:bg-zinc-800'
      : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50';

  return (
    <div className={`overflow-hidden rounded-xl border ${palette}`}>
      <pre className="overflow-x-auto px-3.5 py-2.5 font-mono text-xs leading-relaxed">
        {renderAnsiText(visibleSlice, darkCanvas)}
      </pre>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className={`flex w-full items-center justify-between border-t px-3.5 py-1.5 font-mono text-[11px] font-semibold transition-colors ${footerBtnPalette}`}
        >
          <span>
            {expanded
              ? 'Collapse long output'
              : `Show all ${rawLines.length} lines (${rawLines.length - COLLAPSE_PREVIEW_LINES} more hidden)`}
          </span>
          <span>{expanded ? '▲' : '▼'}</span>
        </button>
      )}
    </div>
  );
}

function NotebookCellOutput({ out, darkCanvas, libs, renderMarkdownHtml }) {
  if (out.output_type === 'stream') {
    return (
      <StreamOrPlainBlock
        text={asText(out.text)}
        variant={out.name === 'stderr' ? 'stderr' : 'stdout'}
        darkCanvas={darkCanvas}
      />
    );
  }

  if (out.output_type === 'error' || out.output_type === 'pyerr') {
    const headerTitle = `${out.ename || 'Error'}${out.evalue ? `: ${out.evalue}` : ''}`;
    const traceRaw =
      (out.traceback || []).length > 0 ? out.traceback.join('\n') : headerTitle;
    const traceNormalized = normalizeCarriageReturnsPreserveAnsi(traceRaw);
    return (
      <div
        className={`overflow-hidden rounded-xl border ${
          darkCanvas
            ? 'border-rose-500/40 bg-[#1d1014] text-rose-100'
            : 'border-rose-300 bg-rose-50 text-rose-950'
        }`}
      >
        <div
          className={`flex items-center justify-between gap-2 border-b px-3.5 py-1.5 font-mono text-[11px] font-bold ${
            darkCanvas
              ? 'border-rose-500/30 bg-[#2a141a] text-rose-300'
              : 'border-rose-200 bg-rose-100/80 text-rose-800'
          }`}
        >
          <span className="truncate">{headerTitle}</span>
          <span className="shrink-0 uppercase opacity-75">Traceback</span>
        </div>
        <pre
          className={`overflow-x-auto p-3.5 font-mono text-xs leading-relaxed ${
            darkCanvas ? 'text-rose-200' : 'text-rose-900'
          }`}
        >
          {renderAnsiText(traceNormalized, darkCanvas)}
        </pre>
      </div>
    );
  }

  const data = out.data || {};
  const plotlyJson = data['application/vnd.plotly.v1+json'];
  if (plotlyJson) {
    return (
      <IpynbChartFrame
        kind="plotly"
        payload={plotlyJson}
        darkCanvas={darkCanvas}
        fallbackText={stripAnsi(asText(data['text/plain']))}
      />
    );
  }

  const vegaMime = [
    'application/vnd.vegalite.v5+json',
    'application/vnd.vegalite.v4+json',
    'application/vnd.vegalite.v3+json',
    'application/vnd.vegalite.v2+json',
    'application/vnd.vega.v5+json',
  ].find((m) => Boolean(data[m]));
  if (vegaMime) {
    return (
      <IpynbChartFrame
        kind="vega"
        payload={data[vegaMime]}
        darkCanvas={darkCanvas}
        fallbackText={stripAnsi(asText(data['text/plain']))}
      />
    );
  }

  const rawHtml = asText(data['text/html'] || out.html);
  const bokehLoad = data['application/vnd.bokehjs_load.v0+json'];
  const bokehExec = data['application/vnd.bokehjs_exec.v0+json'];

  if (bokehLoad && (!rawHtml || !rawHtml.includes('Bokeh.embed'))) {
    return (
      <div
        className={`rounded-xl border px-3.5 py-2 font-mono text-[11px] ${
          darkCanvas
            ? 'border-zinc-800 bg-[#131820] text-zinc-400'
            : 'border-zinc-200 bg-zinc-50 text-zinc-600'
        }`}
      >
        BokehJS runtime initialized
      </div>
    );
  }

  if (
    bokehExec ||
    /bk-root|Bokeh\.embed|bokehjs|cdn\.bokeh\.org\/bokeh/i.test(rawHtml)
  ) {
    return (
      <IpynbChartFrame
        kind="bokeh"
        payload={rawHtml || ''}
        extraJs={bokehExec ? JSON.stringify(bokehExec) : ''}
        darkCanvas={darkCanvas}
        fallbackText={stripAnsi(asText(data['text/plain']))}
      />
    );
  }

  if (rawHtml && (/Plotly\.newPlot|plotly-graph-div/i.test(rawHtml) || /<script\b/i.test(rawHtml))) {
    return (
      <IpynbChartFrame
        kind="html"
        payload={rawHtml}
        darkCanvas={darkCanvas}
        fallbackText={stripAnsi(asText(data['text/plain']))}
      />
    );
  }

  // Static / animated images (nbformat v4 MIME keys + nbformat v3 short keys)
  const rasterCandidates = [
    ['image/gif', data['image/gif'] || out.gif],
    ['image/png', data['image/png'] || out.png],
    ['image/jpeg', data['image/jpeg'] || data['image/jpg'] || out.jpeg],
    ['image/webp', data['image/webp']],
  ];
  for (const [mime, val] of rasterCandidates) {
    if (val) {
      return (
        <img
          src={toImageDataUri(val, mime)}
          alt="Notebook output visual"
          className="w-fit max-w-full rounded-xl border border-zinc-200/80 bg-white p-1.5"
        />
      );
    }
  }

  const rawSvg = asText(data['image/svg+xml'] || out.svg);
  if (rawSvg && rawSvg.trim()) {
    const cleanSvg = libs ? libs.DOMPurify.sanitize(rawSvg, SVG_DOMPURIFY_CONFIG) : '';
    return cleanSvg ? (
      <div
        className={`w-fit max-w-full overflow-x-auto rounded-xl border p-2 ${
          darkCanvas ? 'border-zinc-800 bg-[#131820]' : 'border-zinc-200 bg-white'
        }`}
        dangerouslySetInnerHTML={{ __html: cleanSvg }}
      />
    ) : null;
  }

  if (data['application/geo+json']) {
    const geoRaw = data['application/geo+json'];
    const fallbackPretty =
      typeof geoRaw === 'string' ? geoRaw : JSON.stringify(geoRaw, null, 2);
    return (
      <IpynbChartFrame
        kind="geojson"
        payload={geoRaw}
        darkCanvas={darkCanvas}
        fallbackText={fallbackPretty}
      />
    );
  }

  if (rawHtml && rawHtml.trim()) {
    const cleanHtml = libs
      ? libs.DOMPurify.sanitize(rawHtml, { ALLOWED_URI_REGEXP: SAFE_URI_REGEX })
      : '';
    return (
      <div
        className={`overflow-x-auto rounded-xl border p-3 text-xs [&_img]:max-w-full [&_img]:rounded-lg [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:px-3 [&_td]:py-1.5 [&_th]:border [&_th]:px-3 [&_th]:py-1.5 [&_th]:text-left [&_[style*="background:#fff"]]:text-zinc-900 [&_[style*="background: #fff"]]:text-zinc-900 [&_[style*="background:white"]]:text-zinc-900 [&_[style*="background: white"]]:text-zinc-900 [&_[style*="background-color:#fff"]]:text-zinc-900 [&_[style*="background-color: #fff"]]:text-zinc-900 [&_[style*="background-color:white"]]:text-zinc-900 [&_[style*="background-color: white"]]:text-zinc-900 ${
          darkCanvas
            ? 'border-zinc-800 bg-[#131820] text-zinc-200 [&_td]:border-zinc-800 [&_th]:border-zinc-800 [&_th]:bg-[#1b222c]'
            : 'border-zinc-200 bg-white text-zinc-900 [&_td]:border-zinc-200 [&_th]:border-zinc-200 [&_th]:bg-zinc-50'
        }`}
        dangerouslySetInnerHTML={cleanHtml ? { __html: cleanHtml } : undefined}
      />
    );
  }

  if (data['application/json']) {
    const jRaw = data['application/json'];
    let formatted;
    try {
      formatted = JSON.stringify(typeof jRaw === 'string' ? JSON.parse(jRaw) : jRaw, null, 2);
    } catch {
      formatted = asText(jRaw);
    }
    return (
      <pre
        className={`max-h-72 overflow-auto rounded-xl px-3.5 py-2.5 font-mono text-xs ${
          darkCanvas
            ? 'border border-zinc-800 bg-[#131820] text-zinc-300'
            : 'border border-zinc-200 bg-zinc-100/80 text-zinc-800'
        }`}
      >
        {formatted}
      </pre>
    );
  }

  if (data['text/latex']) {
    const latexRaw = asText(data['text/latex']).trim();
    const wrapped =
      latexRaw.startsWith('$') || latexRaw.startsWith('\\[')
        ? latexRaw
        : `$$\n${latexRaw}\n$$`;
    const rendered = renderMarkdownHtml(wrapped);
    if (rendered) {
      return (
        <div
          className={`overflow-x-auto rounded-xl border p-3 text-sm ${
            darkCanvas
              ? 'border-zinc-800 bg-[#131820] text-zinc-200'
              : 'border-zinc-200 bg-white text-zinc-900'
          }`}
          dangerouslySetInnerHTML={{ __html: rendered }}
        />
      );
    }
  }

  if (data['text/markdown']) {
    const mdRendered = renderMarkdownHtml(asText(data['text/markdown']));
    if (mdRendered) {
      return (
        <div
          className={`ipynb-md overflow-x-auto rounded-xl border p-3.5 ${
            darkCanvas
              ? 'ipynb-md-dark border-zinc-800 bg-[#131820]'
              : 'ipynb-md-light border-zinc-200 bg-white'
          }`}
          dangerouslySetInnerHTML={{ __html: mdRendered }}
        />
      );
    }
  }

  if (data['text/plain'] || out.text) {
    return (
      <StreamOrPlainBlock
        text={asText(data['text/plain'] || out.text)}
        variant="plain"
        darkCanvas={darkCanvas}
      />
    );
  }

  return null;
}

export default function IpynbViewerTool() {
  usePageMeta({
    title: 'Online .ipynb Viewer & Output Stripper — Free Local Jupyter Reader | Solomon J',
    description:
      'Open .ipynb Jupyter Notebooks online for free without uploading to a server. Render Markdown, LaTeX equations, code, and outputs — plus export .py, .md, or strip outputs.',
    path: '/tools/ipynb-viewer',
  });

  const [notebook, setNotebook] = useState(SAMPLE_NOTEBOOK);
  const [rawNotebookText, setRawNotebookText] = useState(null);
  const [fileName, setFileName] = useState('sample_portfolio_analysis.ipynb');
  const [urlInput, setUrlInput] = useState('');
  const [loadingUrl, setLoadingUrl] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusBanner, setStatusBanner] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [hideCode, setHideCode] = useState(false);
  const [hideOutputs, setHideOutputs] = useState(false);
  const [hideMarkdown, setHideMarkdown] = useState(false);
  const [darkCanvas, setDarkCanvas] = useState(false);
  const [copiedCellIdx, setCopiedCellIdx] = useState(-1);

  const [libs, setLibs] = useState(null);

  useEffect(() => {
    let active = true;
    // Dynamically load Markdown, KaTeX, and DOMPurify only when viewer is opened on client
    async function loadLibs() {
      if (!document.getElementById('katex-cdn-css')) {
        const lk = document.createElement('link');
        lk.id = 'katex-cdn-css';
        lk.rel = 'stylesheet';
        lk.href = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css';
        document.head.appendChild(lk);
      }
      const [{ marked }, dompurifyMod, katexMod] = await Promise.all([
        import('marked'),
        import('dompurify'),
        import('katex'),
      ]);
      if (!active) return;
      marked.setOptions({ breaks: true, gfm: true });
      setLibs({
        marked,
        DOMPurify: dompurifyMod.default || dompurifyMod,
        katex: katexMod.default || katexMod,
      });
    }
    loadLibs();
    return () => {
      active = false;
    };
  }, []);

  const parseNotebookJson = (text, name) => {
    try {
      const parsed = JSON.parse(text);
      const parsedCells = getNormalizedCells(parsed);
      if (!parsed || (!Array.isArray(parsed.cells) && !Array.isArray(parsed.worksheets))) {
        throw new Error('Invalid .ipynb file: missing "cells" array.');
      }
      setNotebook(parsed);
      setRawNotebookText(text);
      setFileName(name || 'notebook.ipynb');
      setErrorMsg('');
      setStatusBanner(`Loaded "${name}" (${parsedCells.length} cells) locally in browser.`);
    } catch (err) {
      setErrorMsg(err.message || 'Could not parse notebook JSON.');
    }
  };

  const handleFileUpload = async (file) => {
    if (!file) return;
    const text = await file.text();
    parseNotebookJson(text, file.name);
  };

  const handleLoadUrl = async (e) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setLoadingUrl(true);
    setErrorMsg('');
    try {
      const rawUrl = toRawGithubUrl(urlInput);
      const res = await fetch(rawUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status} fetching notebook URL`);
      const text = await res.text();
      const guessedName = rawUrl.split('/').pop()?.split('?')[0] || 'github_notebook.ipynb';
      parseNotebookJson(text, guessedName);
    } catch (err) {
      setErrorMsg(err.message || 'Could not fetch URL (verify CORS or public repository link).');
    } finally {
      setLoadingUrl(false);
    }
  };

  const handleResetDemo = () => {
    setNotebook(SAMPLE_NOTEBOOK);
    setRawNotebookText(null);
    setFileName('sample_portfolio_analysis.ipynb');
    setErrorMsg('');
    setStatusBanner('');
    setSearchTerm('');
  };

  const handleLoadChartsDemo = () => {
    setNotebook(CHARTS_DEMO_NOTEBOOK);
    setRawNotebookText(null);
    setFileName('interactive_charts_demo.ipynb');
    setErrorMsg('');
    setStatusBanner(
      'Loaded embedded attachment + interactive Plotly & Vega-Lite chart demo (CDN runtimes cached in browser).'
    );
    setSearchTerm('');
  };

  const handleCopyCell = async (src, idx) => {
    try {
      await navigator.clipboard.writeText(src);
      setCopiedCellIdx(idx);
      setTimeout(() => setCopiedCellIdx(-1), 1400);
    } catch {
      // Ignore clipboard permission fallback silently
    }
  };

  const baseName = fileName.replace(/\.ipynb$/i, '');

  const handleDownloadIpynb = () => {
    const content = rawNotebookText || JSON.stringify(notebook, null, 2);
    const outName = /\.ipynb$/i.test(fileName) ? fileName : `${baseName}.ipynb`;
    downloadFile(content, outName, 'application/x-ipynb+json;charset=utf-8');
    setStatusBanner(`Downloaded "${outName}" (${counts.total} cells).`);
  };

  const handleExportPy = () => {
    const chunks = [`# Exported from ${fileName} via solomonj.com/tools/ipynb-viewer\n`];
    for (const cell of getNormalizedCells(notebook)) {
      const src = asText(cell.source || cell.input);
      if (!src.trim()) continue;
      if (cell.cell_type === 'markdown') {
        const commented = src
          .split('\n')
          .map((l) => `# ${l}`)
          .join('\n');
        chunks.push(`# %% [markdown]\n${commented}\n`);
      } else if (cell.cell_type === 'code') {
        chunks.push(`# %%\n${src.trimEnd()}\n`);
      }
    }
    downloadFile(chunks.join('\n'), `${baseName}.py`, 'text/x-python;charset=utf-8');
  };

  const handleExportMd = () => {
    const chunks = [];
    const lang = notebook.metadata?.language_info?.name || 'python';
    for (const cell of getNormalizedCells(notebook)) {
      const src = asText(cell.source || cell.input).trim();
      if (!src) continue;
      if (cell.cell_type === 'markdown') {
        chunks.push(src);
      } else if (cell.cell_type === 'code') {
        chunks.push(`\`\`\`${lang}\n${src}\n\`\`\``);
      }
    }
    downloadFile(chunks.join('\n\n'), `${baseName}.md`, 'text/markdown;charset=utf-8');
  };

  const handleStripOutputs = () => {
    const cleaned = {
      ...notebook,
      cells: getNormalizedCells(notebook).map((cell) => {
        if (cell.cell_type !== 'code') return cell;
        return {
          ...cell,
          execution_count: null,
          outputs: [],
        };
      }),
    };
    downloadFile(JSON.stringify(cleaned, null, 2), `${baseName}_clean.ipynb`, 'application/json');
    setStatusBanner('Downloaded stripped .ipynb (all outputs & execution counts cleared).');
  };

  const renderMarkdownHtml = (mdText, attachments = null) => {
    if (!libs) return { html: null, unreferencedImages: [] };
    const { resolvedText, unreferencedImages } = resolveCellAttachments(mdText, attachments);
    let processed = resolvedText;
    // Render display math $$...$$ then inline math $...$ before Marked
    const blocks = [];
    processed = processed.replace(/\$\$([\s\S]+?)\$\$/g, (_, eq) => {
      try {
        const html = libs.katex.renderToString(eq.trim(), { displayMode: true, throwOnError: false });
        const key = `@@KATEX_B_${blocks.length}@@`;
        blocks.push({ key, html });
        return key;
      } catch {
        return `$$${eq}$$`;
      }
    });
    processed = processed.replace(/(?<!\$)\$(?!\$)([^\n$]+?)\$(?!\$)/g, (_, eq) => {
      try {
        const html = libs.katex.renderToString(eq.trim(), { displayMode: false, throwOnError: false });
        const key = `@@KATEX_I_${blocks.length}@@`;
        blocks.push({ key, html });
        return key;
      } catch {
        return `$${eq}$`;
      }
    });

    let html = libs.marked.parse(processed);
    for (const b of blocks) {
      html = html.replace(b.key, b.html);
    }
    const sanitized = libs.DOMPurify.sanitize(html, {
      ...SVG_DOMPURIFY_CONFIG,
      USE_PROFILES: { html: true, svg: true, svgFilters: true },
      ADD_TAGS: [...SVG_DOMPURIFY_CONFIG.ADD_TAGS, 'img'],
      ADD_ATTR: ['src', 'alt', 'title', 'width', 'height'],
      ALLOWED_URI_REGEXP: SAFE_URI_REGEX,
    });
    return { html: sanitized, unreferencedImages };
  };

  const allCells = useMemo(() => getNormalizedCells(notebook), [notebook]);

  const visibleCells = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return allCells.filter((cell) => {
      if (hideMarkdown && cell.cell_type === 'markdown') return false;
      if (hideCode && cell.cell_type === 'code' && hideOutputs) return false;
      if (!q) return true;
      const src = asText(cell.source || cell.input).toLowerCase();
      const out = (cell.outputs || [])
        .map((o) => asText(o.text) + asText(o.data?.['text/plain']))
        .join('\n')
        .toLowerCase();
      return src.includes(q) || out.includes(q);
    });
  }, [allCells, searchTerm, hideCode, hideOutputs, hideMarkdown]);

  const counts = useMemo(() => {
    return {
      total: allCells.length,
      code: allCells.filter((c) => c.cell_type === 'code').length,
      md: allCells.filter((c) => c.cell_type === 'markdown').length,
    };
  }, [allCells]);

  const kernelLabel = notebook.metadata?.kernelspec?.display_name || 'Python 3';
  const langLabel = notebook.metadata?.language_info?.name || 'Python';
  const isDemoFile = fileName === 'sample_portfolio_analysis.ipynb';
  const isChartsDemo = fileName === 'interactive_charts_demo.ipynb';

  return (
    <ToolShell
      slug="/tools/ipynb-viewer"
      title="Online .ipynb Jupyter Notebook Viewer"
      subtitle="Open Jupyter Notebooks locally in your browser with zero file upload. Inspect code, Markdown, equations, and plots — plus download .ipynb, export .py/.md, or strip outputs."
      appId="ipynb-viewer"
      appName="Ipynb Viewer 3.0"
      appTagline="Offline Jupyter studio on Android with Plotly 2D/3D, Drive folders & PDF export"
      appPlayUrl="https://play.google.com/store/apps/details?id=com.solomonj.ipynbviewer"
      faqs={FAQS}
    >
      {/* Equal-Height File Intake & GitHub URL Deck */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <label
          onDragOver={(e) => {
            e.preventDefault();
            if (!isDragging) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files?.[0]) handleFileUpload(e.dataTransfer.files[0]);
          }}
          className={`group flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed px-5 py-4 transition-all lg:col-span-6 ${
            isDragging
              ? 'border-emerald-500 bg-emerald-50/70'
              : 'border-zinc-300 bg-zinc-50/70 hover:border-zinc-950 hover:bg-white'
          }`}
        >
          <input
            type="file"
            accept=".ipynb,.json"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
          />
          <span
            className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-colors ${
              isDragging
                ? 'bg-emerald-600 text-white'
                : 'bg-zinc-950 text-white group-hover:bg-zinc-800'
            }`}
          >
            <Upload className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-heading text-sm font-bold text-zinc-950">
                Drop .ipynb file here or browse
              </span>
              <span className="rounded-full border border-zinc-200 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-600">
                Local RAM only
              </span>
            </div>
            <div className="mt-0.5 truncate font-mono text-xs text-zinc-500">
              {fileName} · {counts.code} code · {counts.md} markdown
            </div>
          </div>
        </label>

        <form
          onSubmit={handleLoadUrl}
          className="flex flex-col justify-center gap-2 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 lg:col-span-6"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10.5px] font-semibold tracking-wider text-zinc-500 uppercase">
              GitHub / Colab / Raw URL
            </span>
            <span className="font-mono text-[10px] text-zinc-400">Auto blob → raw</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Link2 className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://github.com/... or colab.research.google.com/github/..."
                className="w-full rounded-xl border border-zinc-300 bg-white py-2.5 pr-3.5 pl-10 text-xs text-zinc-950 outline-none transition-colors focus:border-zinc-950 sm:text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loadingUrl}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-60"
            >
              {loadingUrl ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Load URL'}
            </button>
          </div>
        </form>
      </div>

      {errorMsg && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {statusBanner && !errorMsg && (
        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {statusBanner}
          </span>
          <button
            type="button"
            onClick={handleResetDemo}
            className="font-mono text-[11px] font-semibold underline hover:text-emerald-950"
          >
            Reset demo
          </button>
        </div>
      )}

      {/* Unified Studio Control Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter cells..."
              className="w-40 rounded-xl border border-zinc-200 bg-zinc-50 py-1.5 pr-2.5 pl-8 text-xs text-zinc-900 outline-none transition-colors focus:border-zinc-950 focus:bg-white sm:w-48"
            />
          </div>

          <div className="inline-flex items-center gap-0.5 rounded-xl border border-zinc-200 bg-zinc-100/80 p-0.5">
            <button
              type="button"
              onClick={() => setHideCode((v) => !v)}
              title={hideCode ? 'Show Python code cells' : 'Hide Python code cells'}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                hideCode
                  ? 'text-zinc-400 line-through hover:text-zinc-700'
                  : 'bg-white text-zinc-950 shadow-2xs'
              }`}
            >
              {hideCode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5 text-emerald-600" />}
              <span>Code</span>
            </button>
            <button
              type="button"
              onClick={() => setHideOutputs((v) => !v)}
              title={hideOutputs ? 'Show cell outputs' : 'Hide cell outputs'}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                hideOutputs
                  ? 'text-zinc-400 line-through hover:text-zinc-700'
                  : 'bg-white text-zinc-950 shadow-2xs'
              }`}
            >
              {hideOutputs ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5 text-emerald-600" />}
              <span>Outputs</span>
            </button>
            <button
              type="button"
              onClick={() => setHideMarkdown((v) => !v)}
              title={hideMarkdown ? 'Show Markdown cells' : 'Hide Markdown cells'}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                hideMarkdown
                  ? 'text-zinc-400 line-through hover:text-zinc-700'
                  : 'bg-white text-zinc-950 shadow-2xs'
              }`}
            >
              {hideMarkdown ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5 text-emerald-600" />}
              <span>Markdown</span>
            </button>
          </div>

          <div className="inline-flex items-center rounded-xl border border-zinc-200 bg-zinc-50 p-0.5">
            <button
              type="button"
              onClick={() => setDarkCanvas(false)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                !darkCanvas ? 'bg-white text-zinc-950 shadow-2xs' : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <Sun className="h-3.5 w-3.5 text-amber-500" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => setDarkCanvas(true)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                darkCanvas ? 'bg-zinc-950 text-white shadow-2xs' : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              <span>Dark</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isChartsDemo && (
            <button
              type="button"
              onClick={handleLoadChartsDemo}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:border-emerald-400 hover:bg-emerald-100"
            >
              <BarChart3 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Plotly &amp; Charts Demo</span>
            </button>
          )}
          {!isDemoFile && (
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:border-zinc-400 hover:bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Starter Demo</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleDownloadIpynb}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-950 bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download .ipynb</span>
          </button>
          <button
            type="button"
            onClick={handleExportPy}
            className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-zinc-50"
          >
            <FileCode className="h-3.5 w-3.5 text-zinc-500" />
            <span>.py</span>
          </button>
          <button
            type="button"
            onClick={handleExportMd}
            className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-zinc-50"
          >
            <Download className="h-3.5 w-3.5 text-zinc-500" />
            <span>.md</span>
          </button>
          <button
            type="button"
            onClick={handleStripOutputs}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-orange-700"
          >
            <Eraser className="h-3.5 w-3.5" />
            <span>Strip Outputs (.ipynb)</span>
          </button>
        </div>
      </div>

      {/* Notebook Render Canvas with Studio Chrome */}
      <div
        className={`mt-4 overflow-hidden rounded-3xl border shadow-sm transition-colors ${
          darkCanvas
            ? 'border-zinc-800 bg-[#0d1117] text-zinc-100'
            : 'border-zinc-200 bg-[#fafafa] text-zinc-900'
        }`}
      >
        {/* Top Notebook Document Bar */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2.5 sm:px-6 ${
            darkCanvas
              ? 'border-zinc-800 bg-[#161b22] text-zinc-300'
              : 'border-zinc-200 bg-white text-zinc-700'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500" />
            <span className="truncate font-mono text-xs font-semibold">{fileName}</span>
            <span
              className={`hidden items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10.5px] sm:inline-flex ${
                darkCanvas
                  ? 'border-zinc-700 bg-zinc-900 text-zinc-400'
                  : 'border-zinc-200 bg-zinc-50 text-zinc-500'
              }`}
            >
              <Terminal className="h-3 w-3" />
              {kernelLabel}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] opacity-75">
              Showing {visibleCells.length} of {counts.total} cells
            </span>
            <button
              type="button"
              onClick={handleDownloadIpynb}
              title={`Download ${fileName}`}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                darkCanvas
                  ? 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                  : 'border-zinc-200 bg-zinc-50 text-zinc-800 hover:border-zinc-400 hover:bg-white'
              }`}
            >
              <Download className="h-3 w-3" />
              <span>.ipynb</span>
            </button>
          </div>
        </div>

        {/* Notebook Cells */}
        <div className="p-4 sm:p-7">
          {visibleCells.length === 0 ? (
            <p className="py-12 text-center text-sm opacity-65">
              No visible cells match the current filter.
            </p>
          ) : (
            <div className="flex flex-col gap-6">
              {visibleCells.map((cell, idx) => {
                const src = asText(cell.source || cell.input);
                if (cell.cell_type === 'markdown') {
                  const { html: mdHtml, unreferencedImages } = renderMarkdownHtml(
                    src,
                    cell.attachments
                  );
                  return (
                    <div
                      key={idx}
                      className={`rounded-2xl border px-5 py-4 ${
                        darkCanvas
                          ? 'border-zinc-800/80 bg-[#12171f]'
                          : 'border-zinc-200 bg-white'
                      }`}
                    >
                      <div
                        className={`ipynb-md max-w-none ${
                          darkCanvas ? 'ipynb-md-dark' : 'ipynb-md-light'
                        }`}
                        dangerouslySetInnerHTML={
                          mdHtml
                            ? { __html: mdHtml }
                            : {
                                __html: `<pre class="whitespace-pre-wrap font-sans">${src.replace(
                                  /</g,
                                  '&lt;'
                                )}</pre>`,
                              }
                        }
                      />
                      {unreferencedImages.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-3">
                          {unreferencedImages.map((att) => (
                            <img
                              key={att.name}
                              src={att.uri}
                              alt={att.name}
                              className="max-w-full rounded-xl border border-zinc-200/80 bg-white p-1"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                if (cell.cell_type !== 'code') {
                  return (
                    <pre
                      key={idx}
                      className={`overflow-x-auto rounded-2xl border p-4 font-mono text-xs ${
                        darkCanvas
                          ? 'border-zinc-800 bg-[#161b22] text-zinc-200'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-800'
                      }`}
                    >
                      {src}
                    </pre>
                  );
                }

                const isCopied = copiedCellIdx === idx;
                return (
                  <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-[64px_1fr] sm:gap-3">
                    {/* Execution Prompt Gutter */}
                    <div className="flex items-center justify-between sm:block sm:pt-2.5 sm:text-right">
                      <span
                        className={`whitespace-nowrap font-mono text-[11px] font-semibold ${
                          darkCanvas ? 'text-sky-400/90' : 'text-blue-700'
                        }`}
                      >
                        In [{cell.execution_count ?? cell.prompt_number ?? ' '}]
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-col gap-3">
                      {!hideCode && (
                        <div
                          className={`overflow-hidden rounded-2xl border ${
                            darkCanvas
                              ? 'border-zinc-800 bg-[#161b22]'
                              : 'border-zinc-200 bg-white shadow-2xs'
                          }`}
                        >
                          <div
                            className={`flex items-center justify-between border-b px-4 py-1.5 font-mono text-[11px] ${
                              darkCanvas
                                ? 'border-zinc-800 bg-[#1c222b] text-zinc-400'
                                : 'border-zinc-200 bg-zinc-50 text-zinc-500'
                            }`}
                          >
                            <span className="capitalize">{langLabel} Cell</span>
                            <button
                              type="button"
                              onClick={() => handleCopyCell(src, idx)}
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10.5px] font-medium transition-colors ${
                                darkCanvas
                                  ? 'hover:bg-zinc-800 hover:text-white'
                                  : 'hover:bg-zinc-200/70 hover:text-zinc-950'
                              }`}
                            >
                              {isCopied ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-500" />
                                  <span className="text-emerald-500">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                          <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed sm:text-[13px]">
                            <code>{renderHighlightedPython(src, darkCanvas)}</code>
                          </pre>
                        </div>
                      )}

                      {!hideOutputs && cell.outputs && cell.outputs.length > 0 && (
                        <div
                          className={`flex flex-col gap-2.5 border-l-2 pl-3 sm:pl-4 ${
                            darkCanvas ? 'border-zinc-700' : 'border-zinc-300'
                          }`}
                        >
                          {cell.outputs.map((out, oIdx) => (
                            <NotebookCellOutput
                              key={oIdx}
                              out={out}
                              darkCanvas={darkCanvas}
                              libs={libs}
                              renderMarkdownHtml={(txt) => renderMarkdownHtml(txt).html}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
