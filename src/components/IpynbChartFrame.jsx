import React, { useEffect, useId, useRef, useState } from 'react';
import { Loader2, Database, WifiOff, RefreshCw } from 'lucide-react';
import {
  buildBokehFrameDoc,
  buildGeoJsonFrameDoc,
  buildInteractiveHtmlFrameDoc,
  buildPlotlyFrameDoc,
  buildVegaFrameDoc,
} from '../utils/ipynbChartRuntime';

export default function IpynbChartFrame({
  kind,
  payload,
  extraJs,
  darkCanvas = false,
  fallbackText,
}) {
  const frameId = useId();
  const iframeRef = useRef(null);
  const [state, setState] = useState({
    loading: true,
    error: '',
    html: '',
    fromCache: false,
    engineLabel: 'Chart Engine',
  });
  const [frameHeight, setFrameHeight] = useState(kind === 'geojson' ? 350 : 410);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    const onMessage = (e) => {
      if (e.source !== iframeRef.current?.contentWindow) return;
      if (e.data?.type !== 'ipynb-frame-height' || e.data?.frameId !== frameId) return;
      const measured = Number(e.data.height);
      if (Number.isFinite(measured) && measured > 40) {
        setFrameHeight(Math.min(Math.max(Math.ceil(measured) + 4, 140), 960));
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [frameId]);

  useEffect(() => {
    let active = true;
    setState((prev) => ({ ...prev, loading: true, error: '' }));

    async function prepare() {
      try {
        let res;
        if (kind === 'plotly') {
          res = await buildPlotlyFrameDoc(payload, darkCanvas, frameId);
        } else if (kind === 'vega') {
          res = await buildVegaFrameDoc(payload, darkCanvas, frameId);
        } else if (kind === 'bokeh') {
          res = await buildBokehFrameDoc(payload, extraJs, frameId);
        } else if (kind === 'geojson') {
          res = await buildGeoJsonFrameDoc(payload, darkCanvas, frameId);
        } else {
          res = await buildInteractiveHtmlFrameDoc(payload, darkCanvas, frameId);
        }
        if (!active) return;
        setState({
          loading: false,
          error: '',
          html: res.html,
          fromCache: res.fromCache,
          engineLabel: res.engineLabel,
        });
      } catch (err) {
        if (!active) return;
        setState({
          loading: false,
          error: err?.message || 'Unable to download chart library from CDN.',
          html: '',
          fromCache: false,
          engineLabel: kind.toUpperCase(),
        });
      }
    }

    prepare();
    return () => {
      active = false;
    };
  }, [kind, payload, extraJs, darkCanvas, frameId, reloadNonce]);

  const cardBorder = darkCanvas ? 'border-zinc-800 bg-[#131820]' : 'border-zinc-200 bg-white';
  const barBorder = darkCanvas ? 'border-zinc-800 bg-[#181e27] text-zinc-400' : 'border-zinc-100 bg-zinc-50 text-zinc-600';

  if (state.loading) {
    return (
      <div className={`flex items-center gap-2.5 rounded-2xl border px-4 py-6 text-xs ${cardBorder}`}>
        <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
        <span>Loading {kind} runtime from CDN &amp; saving to browser cache...</span>
      </div>
    );
  }

  if (state.error) {
    return (
      <div className={`rounded-2xl border p-4 ${cardBorder}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium text-amber-600">
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>
              {state.error} Connect once to cache the chart runtime locally.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-800 hover:bg-zinc-50"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Retry</span>
          </button>
        </div>
        {fallbackText && (
          <pre
            className={`mt-3 max-h-48 overflow-auto rounded-xl p-3 font-mono text-[11px] ${
              darkCanvas ? 'bg-zinc-900 text-zinc-300' : 'bg-zinc-100 text-zinc-800'
            }`}
          >
            {fallbackText}
          </pre>
        )}
      </div>
    );
  }

  return (
    <div className={`overflow-hidden rounded-2xl border ${cardBorder}`}>
      <div className={`flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-1.5 font-mono text-[10.5px] ${barBorder}`}>
        <span className="font-semibold">{state.engineLabel} · Interactive Output</span>
        <span className="inline-flex items-center gap-1 text-emerald-600">
          <Database className="h-3 w-3" />
          <span>{state.fromCache ? 'Served from browser cache' : 'Downloaded & cached'}</span>
        </span>
      </div>
      <iframe
        ref={iframeRef}
        sandbox="allow-scripts"
        title={`${state.engineLabel} notebook chart`}
        srcDoc={state.html}
        style={{ height: `${frameHeight}px` }}
        className="block w-full border-0 bg-transparent"
      />
    </div>
  );
}
