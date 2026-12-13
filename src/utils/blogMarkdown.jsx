import React from 'react';

const getKeywordsForLang = (lang) => {
  const common = [
    'if',
    'else',
    'for',
    'while',
    'break',
    'continue',
    'try',
    'catch',
    'finally',
    'return',
    'throw',
    'import',
    'class',
  ];
  switch (lang?.toLowerCase()) {
    case 'kotlin':
    case 'java':
      return [
        ...common,
        'val',
        'var',
        'fun',
        'new',
        'null',
        'public',
        'private',
        'protected',
        'static',
        'void',
        'int',
        'float',
        'double',
        'boolean',
        'as',
        'by',
        'when',
        'package',
        'interface',
        'object',
        'constructor',
        'init',
        'this',
        'super',
        'enum',
        'annotation',
        'companion',
        'internal',
        'expect',
        'actual',
        'suspend',
        'inline',
        'reified',
        'infix',
        'operator',
        'tailrec',
        'external',
        'override',
        'open',
        'abstract',
        'final',
        'sealed',
      ];
    case 'python':
      return [
        ...common,
        'def',
        'print',
        'from',
        'as',
        'in',
        'is',
        'and',
        'or',
        'not',
        'lambda',
        'with',
        'assert',
        'pass',
        'global',
        'nonlocal',
        'yield',
        'None',
        'True',
        'False',
      ];
    case 'js':
    case 'javascript':
    case 'ts':
    case 'typescript':
      return [
        ...common,
        'const',
        'let',
        'var',
        'function',
        'new',
        'null',
        'undefined',
        'export',
        'default',
        'from',
        'async',
        'await',
        'yield',
        'typeof',
        'instanceof',
        'void',
        'delete',
        'in',
        'of',
        'this',
        'super',
        'extends',
        'implements',
        'interface',
        'package',
        'private',
        'protected',
        'public',
        'static',
      ];
    default:
      return [...common, 'val', 'var', 'fun', 'def', 'const', 'let', 'function', 'new', 'null'];
  }
};

const getTypesForLang = (lang) => {
  switch (lang?.toLowerCase()) {
    case 'kotlin':
    case 'java':
      return [
        'String',
        'Int',
        'Float',
        'Double',
        'Boolean',
        'Char',
        'Byte',
        'Short',
        'Long',
        'Unit',
        'Any',
        'Nothing',
        'List',
        'Map',
        'Set',
        'Array',
        'OrtEnvironment',
        'OrtSession',
        'FileUtil',
        'Interpreter',
        'Matrix',
        'PdfRenderer',
        'Bitmap',
        'PrintManager',
        'PrintDocumentAdapter',
        'PrintAttributes',
        'Context',
        'Flow',
        'FileEntity',
      ];
    case 'python':
      return ['str', 'int', 'float', 'bool', 'list', 'dict', 'set', 'tuple', 'object', 'None', 'self', 'AppiumBy', 'WebDriverWait', 'EC'];
    default:
      return ['String', 'Int', 'Float', 'Double', 'Boolean', 'List', 'Map', 'Set', 'Array'];
  }
};

export const getAvatarColor = (name) => {
  const colors = [
    'linear-gradient(135deg, #3b82f6, #1d4ed8)',
    'linear-gradient(135deg, #10b981, #047857)',
    'linear-gradient(135deg, #8b5cf6, #5b21b6)',
    'linear-gradient(135deg, #f59e0b, #b45309)',
    'linear-gradient(135deg, #ec4899, #be185d)',
    'linear-gradient(135deg, #14b8a6, #0f766e)',
  ];
  if (!name) return colors[0];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
};

const parseInlineElements = (text) => {
  if (!text) return '';
  let escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  escaped = escaped.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  escaped = escaped.replace(/\*(.*?)\*/g, '<em>$1</em>');
  escaped = escaped.replace(
    /`(.*?)`/g,
    '<code style="font-family: ui-monospace, SFMono-Regular, monospace; background: #f4f4f5; padding: 0.12rem 0.4rem; border-radius: 6px; border: 1px solid #e4e4e7; font-size: 0.86em; color: #09090b;">$1</code>'
  );
  escaped = escaped.replace(/\[(.*?)\]\((.*?)\)/g, (_, label, href) => {
    const isExternal = /^https?:\/\//i.test(href);
    const targetAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${href}"${targetAttrs} style="color: #2563eb; text-decoration: underline; text-underline-offset: 3px; font-weight: 600;">${label}</a>`;
  });

  return escaped;
};

const highlightCode = (code, lang) => {
  if (!code) return '';

  let escaped = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const tokens = [];
  let tokenCounter = 0;

  const addToken = (text, style) => {
    const tokenId = `___TOKEN_${tokenCounter++}___`;
    tokens.push({ id: tokenId, text, style });
    return tokenId;
  };

  escaped = escaped.replace(/("(?:\\"|[^"])*"|'(?:\\'|[^'])*')/g, (match) =>
    addToken(match, 'color: #34d399;')
  );
  escaped = escaped.replace(/(\/\/.*|#.*)/g, (match) =>
    addToken(match, 'color: #64748b; font-style: italic;')
  );
  escaped = escaped.replace(/\b(\d+(?:\.\d+)?f?)\b/g, (match) => addToken(match, 'color: #fb923c;'));

  const langKeywords = getKeywordsForLang(lang);
  if (langKeywords.length > 0) {
    const keywordsRegex = new RegExp(`\\b(${langKeywords.join('|')})\\b`, 'g');
    escaped = escaped.replace(keywordsRegex, '<span style="color: #c084fc; font-weight: 600;">$1</span>');
  }

  const langTypes = getTypesForLang(lang);
  if (langTypes.length > 0) {
    const typesRegex = new RegExp(`\\b(${langTypes.join('|')})\\b`, 'g');
    escaped = escaped.replace(typesRegex, '<span style="color: #60a5fa; font-weight: 500;">$1</span>');
  }

  escaped = escaped.replace(/(@\w+)/g, '<span style="color: #f43f5e;">$1</span>');
  escaped = escaped.replace(/\b(\w+)(?=\()/g, '<span style="color: #38bdf8;">$1</span>');

  for (let i = tokens.length - 1; i >= 0; i--) {
    const token = tokens[i];
    escaped = escaped.replace(token.id, `<span style="${token.style}">${token.text}</span>`);
  }

  return escaped;
};

const LEGACY_IMAGE_REWRITES = {
  'android_studio.png': '/blog/android-studio.webp',
  'gemini_ai_nano.png': '/blog/gemini-ai-nano.webp',
};

function normalizeArticleImageUrl(url = '') {
  for (const [legacyFile, webpPath] of Object.entries(LEGACY_IMAGE_REWRITES)) {
    if (url.endsWith(`/blog/${legacyFile}`) || url === legacyFile) {
      return webpPath;
    }
  }
  return url;
}

/**
 * Shared editorial Markdown renderer for live articles (/blog/:slug) and Admin previews.
 */
export function renderArticleMarkdown(content) {
  if (!content) return null;
  const lines = content.split('\n');
  const hasExplicitH2 = /^##\s/m.test(content);
  const elements = [];
  let insideCodeBlock = false;
  let codeContent = [];
  let codeLang = 'code';

  const splitTableCells = (row) => {
    const trimmed = row.replace(/^\|/, '').replace(/\|$/, '');
    return trimmed.split('|').map((cell) => cell.trim());
  };

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];

    if (line.trim().startsWith('```')) {
      if (insideCodeBlock) {
        insideCodeBlock = false;
        const key = `code-${index}`;
        const codeString = codeContent.join('\n');
        const currentLang = codeLang;
        codeContent = [];
        codeLang = 'code';
        elements.push(
          <div
            key={key}
            className="my-6 overflow-hidden rounded-2xl border border-slate-800 shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </div>
              <span className="font-mono text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                {currentLang}
              </span>
            </div>
            <pre className="m-0 overflow-x-auto bg-slate-800 p-5 font-mono text-[13.5px] leading-relaxed text-slate-200">
              <code dangerouslySetInnerHTML={{ __html: highlightCode(codeString, currentLang) }} />
            </pre>
          </div>
        );
      } else {
        insideCodeBlock = true;
        const match = line.trim().match(/^```(\w+)/);
        codeLang = match ? match[1] : 'code';
      }
      continue;
    }

    if (insideCodeBlock) {
      codeContent.push(line);
      continue;
    }

    if (line.trim().startsWith('@[youtube]')) {
      const match = line.trim().match(/^@\[youtube\]\((.*?)\)/);
      if (match) {
        const videoId = match[1];
        elements.push(
          <div
            key={index}
            className="relative my-8 aspect-video w-full overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-950 shadow-sm"
          >
            <iframe
              src={`https://www.youtube.com/embed/${videoId}`}
              title="YouTube video player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="absolute inset-0 h-full w-full"
            />
          </div>
        );
        continue;
      }
    }

    if (line.trim().startsWith('![')) {
      const match = line.trim().match(/^!\[(.*?)\]\((.*?)\)/);
      if (match) {
        const alt = match[1];
        const url = normalizeArticleImageUrl(match[2]);
        elements.push(
          <figure
            key={index}
            className="my-8 overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-950 p-4 text-center shadow-sm sm:p-6"
          >
            <img
              src={url}
              alt={alt || 'Guide illustration'}
              className="mx-auto block max-h-[480px] w-auto max-w-full rounded-2xl object-contain"
            />
            {alt && (
              <figcaption className="mt-3 font-mono text-xs text-zinc-400">{alt}</figcaption>
            )}
          </figure>
        );
        continue;
      }
    }

    if (line.trim().startsWith('|') && line.includes('|', 1)) {
      const tableLines = [];
      let cursor = index;
      while (cursor < lines.length && lines[cursor].trim().startsWith('|') && lines[cursor].includes('|', 1)) {
        tableLines.push(lines[cursor].trim());
        cursor++;
      }

      if (tableLines.length >= 2) {
        index = cursor - 1;
        const hasSeparator = /^\|?(\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?$/.test(tableLines[1]);
        const headers = hasSeparator ? splitTableCells(tableLines[0]) : [];
        const bodyRows = (hasSeparator ? tableLines.slice(2) : tableLines).map(splitTableCells);

        elements.push(
          <div
            key={`table-${index}`}
            className="my-8 overflow-x-auto rounded-2xl border border-zinc-200 bg-white shadow-sm"
          >
            <table className="w-full min-w-[480px] border-collapse text-left text-sm">
              {headers.length > 0 && (
                <thead className="border-b border-zinc-200 bg-zinc-50">
                  <tr>
                    {headers.map((headerCell, hIdx) => (
                      <th
                        key={hIdx}
                        className="px-4 py-3 font-mono text-[11px] font-bold tracking-wider text-zinc-700 uppercase"
                        dangerouslySetInnerHTML={{ __html: parseInlineElements(headerCell) }}
                      />
                    ))}
                  </tr>
                </thead>
              )}
              <tbody className="divide-y divide-zinc-100">
                {bodyRows.map((rowCells, rIdx) => (
                  <tr key={rIdx} className="transition-colors hover:bg-zinc-50/80">
                    {rowCells.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-4 py-3 text-sm leading-relaxed ${
                          cIdx === 0 ? 'font-semibold text-zinc-950' : 'text-zinc-700'
                        }`}
                        dangerouslySetInnerHTML={{ __html: parseInlineElements(cell) }}
                      />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }
    }

    if (line.trim().startsWith('> ')) {
      const quoteText = line.replace(/^>\s*/, '');
      elements.push(
        <blockquote
          key={index}
          className="my-6 rounded-r-2xl border-l-4 border-zinc-950 bg-zinc-50 px-5 py-4 text-base leading-relaxed text-zinc-800 italic"
          dangerouslySetInnerHTML={{ __html: parseInlineElements(quoteText) }}
        />
      );
      continue;
    }

    if (line.startsWith('### ')) {
      const text = line.replace('### ', '');
      const SubHeading = hasExplicitH2 ? 'h3' : 'h2';
      elements.push(
        <SubHeading
          key={index}
          className="mt-7 mb-3 font-heading text-xl font-bold text-zinc-950"
          dangerouslySetInnerHTML={{ __html: parseInlineElements(text) }}
        />
      );
      continue;
    }
    if (line.startsWith('## ')) {
      const text = line.replace('## ', '');
      elements.push(
        <h2
          key={index}
          className="mt-9 mb-3.5 font-heading text-2xl font-bold tracking-tight text-zinc-950"
          dangerouslySetInnerHTML={{ __html: parseInlineElements(text) }}
        />
      );
      continue;
    }
    if (line.startsWith('# ')) {
      const text = line.replace('# ', '');
      elements.push(
        <h2
          key={index}
          className="mt-10 mb-4 font-heading text-3xl font-bold tracking-tight text-zinc-950"
          dangerouslySetInnerHTML={{ __html: parseInlineElements(text) }}
        />
      );
      continue;
    }

    if (line.trim().startsWith('- ')) {
      const text = line.trim().replace('- ', '');
      elements.push(
        <li
          key={index}
          className="mb-2 ml-6 list-disc text-base leading-relaxed text-zinc-700"
          dangerouslySetInnerHTML={{ __html: parseInlineElements(text) }}
        />
      );
      continue;
    }
    if (/^\d+\.\s/.test(line.trim())) {
      const text = line.trim().replace(/^\d+\.\s/, '');
      elements.push(
        <li
          key={index}
          className="mb-2 ml-6 list-decimal text-base leading-relaxed text-zinc-700"
          dangerouslySetInnerHTML={{ __html: parseInlineElements(text) }}
        />
      );
      continue;
    }

    if (line.trim() === '') {
      elements.push(<div key={index} className="h-3" />);
      continue;
    }

    elements.push(
      <p
        key={index}
        className="mb-4 text-[16.5px] leading-[1.8] text-zinc-700"
        dangerouslySetInnerHTML={{ __html: parseInlineElements(line) }}
      />
    );
  }

  return elements;
}
