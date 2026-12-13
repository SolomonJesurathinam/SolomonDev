/**
 * On-demand CDN runtime & Cache Storage helper for /tools/ipynb-viewer.
 * Downloads Plotly, Vega-Lite/Altair, Bokeh, and Leaflet assets only when
 * a notebook contains matching outputs, caches them in Browser Cache API
 * ('ipynb-viewer-cdn-v1'), and produces self-contained sandboxed iframe HTML.
 */

const CACHE_NAME = 'ipynb-viewer-cdn-v1';

const CDN_ASSETS = {
  plotly: 'https://cdn.jsdelivr.net/npm/plotly.js-dist-min@2.35.2/plotly.min.js',
  vega: 'https://cdn.jsdelivr.net/npm/vega@5/build/vega.min.js',
  vegaLite: 'https://cdn.jsdelivr.net/npm/vega-lite@5/build/vega-lite.min.js',
  vegaEmbed: 'https://cdn.jsdelivr.net/npm/vega-embed@6/build/vega-embed.min.js',
  leafletCss: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css',
  leafletJs: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js',
};

const ALLOWED_SCRIPT_RE = /^https:\/\/(cdn\.bokeh\.org|cdn\.jsdelivr\.net)\//i;

const memoryTextCache = new Map();
const inflightRequests = new Map();

function escapeClosingScript(text) {
  return String(text || '').replace(/<\/(script)/gi, '<\\/$1');
}

function safeJsonPayload(data) {
  let raw = typeof data === 'string' ? data : JSON.stringify(data);
  if (typeof raw !== 'string') raw = '{}';
  return escapeClosingScript(raw);
}

/**
 * Fetches a CDN script/stylesheet once and persists the response in CacheStorage.
 * Returns { text, fromCache }.
 */
export async function fetchCachedCdnText(url) {
  if (memoryTextCache.has(url)) {
    return { text: memoryTextCache.get(url), fromCache: true };
  }
  if (inflightRequests.has(url)) {
    return inflightRequests.get(url);
  }

  const job = (async () => {
    let cache = null;
    if (typeof window !== 'undefined' && 'caches' in window) {
      try {
        cache = await window.caches.open(CACHE_NAME);
        const cachedResp = await cache.match(url);
        if (cachedResp && cachedResp.ok) {
          const text = await cachedResp.text();
          memoryTextCache.set(url, text);
          return { text, fromCache: true };
        }
      } catch {
        cache = null;
      }
    }

    const res = await fetch(url, { mode: 'cors', credentials: 'omit' });
    if (!res.ok) {
      throw new Error(`CDN HTTP ${res.status} loading ${url}`);
    }
    const clone = res.clone();
    const text = await res.text();
    memoryTextCache.set(url, text);

    if (cache) {
      try {
        await cache.put(url, clone);
      } catch {
        // Ignore quota / opaque storage failures silently
      }
    }
    return { text, fromCache: false };
  })();

  inflightRequests.set(url, job);
  try {
    return await job;
  } finally {
    inflightRequests.delete(url);
  }
}

export function detectBokehVersion(text) {
  const str = typeof text === 'string' ? text : JSON.stringify(text || '');
  const scriptMatch = str.match(/bokeh-(\d+\.\d+\.\d+)/);
  if (scriptMatch?.[1]) return scriptMatch[1];
  const jsonMatch = str.match(/"version"\s*:\s*"(\d+\.\d+\.\d+)"/);
  if (jsonMatch?.[1]) return jsonMatch[1];
  return '3.4.0';
}

const CONTRAST_GUARD_JS = `
  function fixContrast() {
    try {
      var parseRgba = function (s) {
        if (!s || s.indexOf('rgb') !== 0) return null;
        var o = s.indexOf('(');
        var c = s.indexOf(')');
        if (o === -1 || c === -1) return null;
        var p = s.slice(o + 1, c).split(',');
        return {
          r: Number(p[0]),
          g: Number(p[1]),
          b: Number(p[2]),
          a: p[3] === undefined ? 1 : Number(p[3])
        };
      };
      var lum = function (c) { return 0.299 * c.r + 0.587 * c.g + 0.114 * c.b; };
      var root = document.getElementById('ipynb-content');
      if (!root) return;
      var all = root.querySelectorAll('*');
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        var cs = window.getComputedStyle(el);
        var bgCol = parseRgba(cs.backgroundColor);
        var fgCol = parseRgba(cs.color);
        if (bgCol && bgCol.a > 0.4 && fgCol) {
          if (lum(bgCol) > 175 && lum(fgCol) > 155) el.style.color = '#18181b';
          else if (lum(bgCol) < 75 && lum(fgCol) < 100) el.style.color = '#f4f4f5';
        }
      }
    } catch (e) {}
  }
  fixContrast();
  setTimeout(fixContrast, 120);
`;

const HEIGHT_OBSERVER_JS = `
  function notifyHeight(frameId) {
    var send = function () {
      var target = document.getElementById('plot') || document.querySelector('.vega-card') || document.getElementById('map') || document.getElementById('ipynb-content');
      var h = target ? (target.getBoundingClientRect().height + 24) : (document.body ? document.body.scrollHeight : 320);
      window.parent.postMessage({ type: 'ipynb-frame-height', frameId: frameId, height: Math.ceil(h) }, '*');
    };
    send();
    setTimeout(send, 100);
    setTimeout(send, 400);
    if (typeof ResizeObserver !== 'undefined') {
      var target = document.getElementById('plot') || document.querySelector('.vega-card') || document.getElementById('map') || document.body;
      if (target) new ResizeObserver(send).observe(target);
    }
    window.addEventListener('resize', send);
  }
`;

/**
 * Downloads cached Plotly engine and constructs sandboxed iframe document.
 */
export async function buildPlotlyFrameDoc(specData, darkCanvas, frameId) {
  const { text: plotlyJs, fromCache } = await fetchCachedCdnText(CDN_ASSETS.plotly);
  const bg = darkCanvas ? '#131820' : '#ffffff';
  const fg = darkCanvas ? '#e4e4e7' : '#18181b';
  const grid = darkCanvas ? '#27272a' : '#e4e4e7';
  const payload = safeJsonPayload(specData);

  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<style>
  html, body { margin: 0; padding: 0; background: ${bg}; color: ${fg}; font-family: system-ui, -apple-system, sans-serif; overflow-x: hidden; }
  #plot { width: 100%; min-height: 360px; }
</style>
</head>
<body>
<div id="plot"></div>
<script id="__spec__" type="application/json">${payload}</script>
<script>${escapeClosingScript(plotlyJs)}</script>
<script>
(function () {
  var frameId = ${JSON.stringify(frameId)};
  var isDark = ${JSON.stringify(Boolean(darkCanvas))};
  try {
    var spec = JSON.parse(document.getElementById('__spec__').textContent || '{}');
    if (typeof spec === 'string') spec = JSON.parse(spec);
    var data = Array.isArray(spec.data) ? spec.data : (Array.isArray(spec) ? spec : []);
    var layout = Object.assign({}, spec.layout || {});
    var has3d = data.some(function (t) {
      var tp = t && String(t.type || '').toLowerCase();
      return tp.indexOf('3d') !== -1 || tp === 'surface' || tp === 'mesh3d' || tp === 'cone' || tp === 'volume';
    });
    if (!has3d && !layout.height) layout.height = 370;
    if (isDark) {
      layout.paper_bgcolor = '${bg}';
      layout.plot_bgcolor = '${bg}';
      layout.font = Object.assign({}, layout.font || {}, { color: '${fg}' });
      var styleAxis = function (ax) {
        var o = Object.assign({}, ax || {});
        o.gridcolor = '${grid}';
        o.zerolinecolor = '${grid}';
        o.linecolor = '${grid}';
        return o;
      };
      if (!has3d) {
        layout.xaxis = styleAxis(layout.xaxis);
        layout.yaxis = styleAxis(layout.yaxis);
      }
      Object.keys(layout).forEach(function (k) {
        if (/^[xy]axis\\d+$/.test(k)) layout[k] = styleAxis(layout[k]);
        if (/^scene\\d*$/.test(k) && layout[k] && typeof layout[k] === 'object') {
          layout[k] = Object.assign({}, layout[k], { bgcolor: '${bg}' });
        }
      });
    } else {
      layout.paper_bgcolor = layout.paper_bgcolor || '#ffffff';
      layout.plot_bgcolor = layout.plot_bgcolor || '#ffffff';
    }
    if (!has3d) {
      layout.margin = Object.assign({ l: 52, r: 24, t: layout.title ? 48 : 24, b: 44 }, layout.margin || {});
    }
    layout.autosize = true;
    var config = Object.assign({ responsive: true, displaylogo: false }, spec.config || {});
    Plotly.newPlot('plot', data, layout, config);
  } catch (err) {
    document.getElementById('plot').innerHTML =
      '<div style="padding:14px;font-size:12px;color:#e11d48">Plotly render error: ' + String(err.message || err) + '</div>';
  }
  ${HEIGHT_OBSERVER_JS}
  notifyHeight(frameId);
})();
</script>
</body>
</html>`;

  return { html, fromCache, engineLabel: 'Plotly 2.35' };
}

/**
 * Downloads cached Vega + Vega-Lite + Vega-Embed engines and renders spec as crisp SVG.
 */
export async function buildVegaFrameDoc(specData, darkCanvas, frameId) {
  const [vegaRes, vlRes, embedRes] = await Promise.all([
    fetchCachedCdnText(CDN_ASSETS.vega),
    fetchCachedCdnText(CDN_ASSETS.vegaLite),
    fetchCachedCdnText(CDN_ASSETS.vegaEmbed),
  ]);
  const fromCache = vegaRes.fromCache && vlRes.fromCache && embedRes.fromCache;
  const bg = darkCanvas ? '#131820' : '#ffffff';
  const payload = safeJsonPayload(specData);

  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<style>
  html, body { margin: 0; padding: 8px; background: #ffffff; color: #18181b; font-family: system-ui, sans-serif; overflow-x: auto; overflow-y: hidden; box-sizing: border-box; }
  body.dark-frame { background: ${bg}; }
  .vega-card { background: #ffffff; border-radius: 10px; padding: 10px; display: inline-block; min-width: 100%; box-sizing: border-box; }
</style>
</head>
<body class="${darkCanvas ? 'dark-frame' : ''}">
<div class="vega-card"><div id="vis"></div></div>
<script id="__spec__" type="application/json">${payload}</script>
<script>${escapeClosingScript(vegaRes.text)}</script>
<script>${escapeClosingScript(vlRes.text)}</script>
<script>${escapeClosingScript(embedRes.text)}</script>
<script>
(function () {
  var frameId = ${JSON.stringify(frameId)};
  try {
    var spec = JSON.parse(document.getElementById('__spec__').textContent || '{}');
    if (typeof spec === 'string') spec = JSON.parse(spec);
    vegaEmbed('#vis', spec, { renderer: 'svg', actions: false }).then(function () {
      ${HEIGHT_OBSERVER_JS}
      notifyHeight(frameId);
    });
  } catch (err) {
    document.getElementById('vis').textContent = 'Vega-Lite error: ' + String(err.message || err);
    ${HEIGHT_OBSERVER_JS}
    notifyHeight(frameId);
  }
})();
</script>
</body>
</html>`;

  return { html, fromCache, engineLabel: 'Vega-Lite 5' };
}

/**
 * Downloads cached BokehJS matching detected notebook version and renders Bokeh output.
 */
export async function buildBokehFrameDoc(rawHtml, extraJs, frameId) {
  const combined = `${rawHtml || ''}\n${extraJs || ''}`;
  const ver = detectBokehVersion(combined);
  const needsWidgets = /Slider|Select|Button|Div|Tabs/.test(combined);
  const needsTables = /DataTable/.test(combined);

  const urls = [`https://cdn.bokeh.org/bokeh/release/bokeh-${ver}.min.js`];
  if (needsWidgets) urls.push(`https://cdn.bokeh.org/bokeh/release/bokeh-widgets-${ver}.min.js`);
  if (needsTables) urls.push(`https://cdn.bokeh.org/bokeh/release/bokeh-tables-${ver}.min.js`);

  const fetched = await Promise.all(urls.map((u) => fetchCachedCdnText(u)));
  const fromCache = fetched.every((r) => r.fromCache);
  const scriptsBundle = fetched.map((r) => `<script>${escapeClosingScript(r.text)}</script>`).join('\n');

  const safeBodyHtml = String(rawHtml || '').replace(
    /<script\b[^>]*src=["']([^"']+)["'][^>]*>\s*<\/script>/gi,
    ''
  );
  const extraScriptTag =
    extraJs && String(extraJs).trim()
      ? `<script>${escapeClosingScript(extraJs)}</script>`
      : '';

  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<style>
  html, body { margin: 0; padding: 8px; background: #ffffff; color: #18181b; font-family: system-ui, sans-serif; overflow-x: auto; }
</style>
${scriptsBundle}
</head>
<body>
<div id="ipynb-content">
${safeBodyHtml}
</div>
${extraScriptTag}
<script>
(function () {
  var frameId = ${JSON.stringify(frameId)};
  ${CONTRAST_GUARD_JS}
  ${HEIGHT_OBSERVER_JS}
  notifyHeight(frameId);
})();
</script>
</body>
</html>`;

  return { html, fromCache, engineLabel: `Bokeh ${ver}` };
}

/**
 * Downloads cached Leaflet CSS/JS and renders GeoJSON interactively with Esri street tiles
 * and crisp inline SVG vector markers (zero external PNG icon dependencies).
 */
export async function buildGeoJsonFrameDoc(geoData, darkCanvas, frameId) {
  const [cssRes, jsRes] = await Promise.all([
    fetchCachedCdnText(CDN_ASSETS.leafletCss),
    fetchCachedCdnText(CDN_ASSETS.leafletJs),
  ]);
  const fromCache = cssRes.fromCache && jsRes.fromCache;
  const payload = safeJsonPayload(geoData);
  const bg = darkCanvas ? '#131820' : '#f4f4f5';
  const dot = darkCanvas ? '#27272a' : '#d4d4d8';

  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<style>${cssRes.text}</style>
<style>
  html, body { margin: 0; padding: 0; background: ${bg}; overflow: hidden; }
  #map {
    width: 100%;
    height: 340px;
    background-color: ${bg};
    background-image: radial-gradient(${dot} 1px, transparent 1px);
    background-size: 16px 16px;
  }
  .ipynb-pin { background: transparent; border: none; }
  .ipynb-map-note {
    position: absolute;
    top: 10px;
    left: 52px;
    z-index: 600;
    background: rgba(24,24,27,0.85);
    color: #fff;
    font: 600 11px/1.3 system-ui, sans-serif;
    padding: 5px 10px;
    border-radius: 999px;
    pointer-events: none;
  }
  ${darkCanvas ? '.leaflet-tile-pane { filter: invert(94%) hue-rotate(180deg) brightness(96%) contrast(92%); }' : ''}
</style>
</head>
<body>
<div id="map"></div>
<script id="__geo__" type="application/json">${payload}</script>
<script>${escapeClosingScript(jsRes.text)}</script>
<script>
(function () {
  var frameId = ${JSON.stringify(frameId)};
  function makeSvgPin(color) {
    var safe = String(color || '#2563eb').replace(/[^#a-zA-Z0-9(),.% ]/g, '');
    return L.divIcon({
      className: 'ipynb-pin',
      html: '<svg width="26" height="34" viewBox="0 0 26 34" xmlns="http://www.w3.org/2000/svg"><path d="M13 1C6.4 1 1 6.4 1 13c0 8.8 12 20 12 20s12-11.2 12-20C25 6.4 19.6 1 13 1z" fill="' + safe + '" stroke="#ffffff" stroke-width="2.2"/><circle cx="13" cy="13" r="4.3" fill="#ffffff"/></svg>',
      iconSize: [26, 34],
      iconAnchor: [13, 33],
      popupAnchor: [0, -30]
    });
  }
  try {
    // Prevent Leaflet default marker fallback from attempting relative icon-path PNG loads inside srcdoc
    L.Icon.Default.prototype.options.shadowUrl = '';
    L.Icon.Default.prototype.options.shadowSize = [0, 0];

    var parsed = JSON.parse(document.getElementById('__geo__').textContent || '{}');
    if (typeof parsed === 'string') parsed = JSON.parse(parsed);
    var map = L.map('map', { zoomControl: true });
    var tiles = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: 'Tiles &copy; Esri &mdash; OpenStreetMap contributors'
    });
    var loadedTiles = 0;
    var erroredTiles = 0;
    tiles.on('tileload', function () { loadedTiles++; });
    tiles.on('tileerror', function () {
      erroredTiles++;
      if (loadedTiles === 0 && erroredTiles >= 4) {
        try { map.removeLayer(tiles); } catch (e) {}
        if (!document.querySelector('.ipynb-map-note')) {
          var note = document.createElement('div');
          note.className = 'ipynb-map-note';
          note.textContent = 'Basemap tiles offline — vector geometry active';
          document.getElementById('map').appendChild(note);
        }
      }
    });
    tiles.addTo(map);

    var layer = L.geoJSON(parsed, {
      pointToLayer: function (feature, latlng) {
        var p = (feature && feature.properties) || {};
        var pinColor = p['marker-color'] || p.color || p.fill || '#2563eb';
        return L.marker(latlng, { icon: makeSvgPin(pinColor) });
      },
      style: function (f) {
        var p = (f && f.properties) || {};
        return {
          color: p.stroke || p.color || '#2563eb',
          weight: typeof p['stroke-width'] === 'number' ? p['stroke-width'] : 2.5,
          opacity: typeof p['stroke-opacity'] === 'number' ? p['stroke-opacity'] : 0.9,
          fillColor: p.fill || p['fill-color'] || p.color || '#2563eb',
          fillOpacity: typeof p['fill-opacity'] === 'number' ? p['fill-opacity'] : 0.22
        };
      },
      onEachFeature: function (feature, lyr) {
        var p = feature && feature.properties;
        if (!p || typeof p !== 'object') return;
        var keys = Object.keys(p).filter(function (k) {
          return k !== 'fill' && k !== 'stroke' && k !== 'fill-opacity' && k !== 'stroke-width' && k !== 'stroke-opacity' && k !== 'marker-color';
        });
        var rows = keys.slice(0, 8).map(function (k) {
          return '<div><strong>' + String(k).replace(/</g, '&lt;') + ':</strong> ' + String(p[k]).replace(/</g, '&lt;') + '</div>';
        });
        if (rows.length) lyr.bindPopup('<div style="font-size:12px">' + rows.join('') + '</div>');
      }
    }).addTo(map);
    var bounds = layer.getBounds();
    if (bounds && bounds.isValid()) {
      if (bounds.getNorthEast().equals(bounds.getSouthWest())) map.setView(bounds.getCenter(), 12);
      else map.fitBounds(bounds, { padding: [28, 28], maxZoom: 14 });
    } else {
      map.setView([20, 0], 2);
    }
    setTimeout(function () {
      try { map.invalidateSize(); } catch (e) {}
    }, 120);
  } catch (err) {
    document.getElementById('map').innerHTML = '<pre style="padding:12px;font-size:12px">GeoJSON error: ' + String(err.message || err) + '</pre>';
  }
  ${HEIGHT_OBSERVER_JS}
  notifyHeight(frameId);
})();
</script>
</body>
</html>`;

  return { html, fromCache, engineLabel: 'Leaflet Map' };
}

/**
 * Renders HTML cells that rely on inline <script> + allowed CDN libraries (e.g. Plotly.newPlot).
 */
export async function buildInteractiveHtmlFrameDoc(rawHtml, darkCanvas, frameId) {
  const str = String(rawHtml || '');
  const needsPlotly = /Plotly\.newPlot|plotly-graph-div/i.test(str);
  let extraHeadScripts = '';
  let fromCache = true;

  if (needsPlotly && !/plotly.*\.js/i.test(str)) {
    const plotlyRes = await fetchCachedCdnText(CDN_ASSETS.plotly);
    fromCache = plotlyRes.fromCache;
    extraHeadScripts += `<script>${escapeClosingScript(plotlyRes.text)}</script>`;
  }

  // Inline allowed jsDelivr/Bokeh <script src="..."> cleanly from browser Cache API
  const srcMatches = [...str.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>\s*<\/script>/gi)];
  let rewritten = str;
  for (const m of srcMatches) {
    const fullTag = m[0];
    const url = m[1].trim();
    if (ALLOWED_SCRIPT_RE.test(url)) {
      const res = await fetchCachedCdnText(url);
      if (!res.fromCache) fromCache = false;
      rewritten = rewritten.replace(fullTag, `<script>${escapeClosingScript(res.text)}</script>`);
    } else {
      rewritten = rewritten.replace(fullTag, '');
    }
  }

  const bg = darkCanvas && !needsPlotly ? '#131820' : '#ffffff';
  const fg = darkCanvas && !needsPlotly ? '#e4e4e7' : '#18181b';

  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<style>
  html, body { margin: 0; padding: 8px; background: ${bg}; color: ${fg}; font-family: system-ui, sans-serif; overflow-x: auto; }
</style>
${extraHeadScripts}
</head>
<body>
<div id="ipynb-content">
${rewritten}
</div>
<script>
(function () {
  var frameId = ${JSON.stringify(frameId)};
  ${CONTRAST_GUARD_JS}
  ${HEIGHT_OBSERVER_JS}
  notifyHeight(frameId);
})();
</script>
</body>
</html>`;

  return {
    html,
    fromCache,
    engineLabel: needsPlotly ? 'Plotly HTML' : 'Interactive HTML',
  };
}
