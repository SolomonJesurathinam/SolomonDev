import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Download,
  Smartphone,
  DollarSign,
  Eye,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowUpDown,
  Layers,
  Activity,
  Sparkles,
  Trophy,
  Zap,
  FileDown,
  RefreshCw,
} from 'lucide-react';
import { getAppMedia } from '../../data/appMedia';

const USD_TO_INR = 84.5;

const MIX_COLORS = [
  'bg-emerald-500',
  'bg-blue-500',
  'bg-violet-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-cyan-500',
  'bg-zinc-400',
];

function fmtMoney(val, currency = 'USD', decimals = 2) {
  const n = Number(val || 0);
  if (currency === 'INR') {
    const inr = n * USD_TO_INR;
    if (inr > 0 && inr < 1) return `₹${inr.toFixed(2)}`;
    return `₹${inr.toLocaleString('en-IN', {
      minimumFractionDigits: decimals === 3 ? 1 : 0,
      maximumFractionDigits: decimals === 3 ? 1 : 0,
    })}`;
  }
  if (n > 0 && n < 0.01 && decimals === 2) return `$${n.toFixed(4)}`;
  return `$${n.toFixed(decimals)}`;
}

function fmtInt(val) {
  return Math.round(Number(val || 0)).toLocaleString('en-US');
}

function fmtShortDay(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

function fmtRelativeTime(isoTimestamp) {
  if (!isoTimestamp) return 'Never';
  const diffMin = Math.max(0, Math.round((Date.now() - new Date(isoTimestamp).getTime()) / 60000));
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const hrs = Math.floor(diffMin / 60);
  if (hrs < 24) return `${hrs}h ${diffMin % 60}m ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function AdminLiveMetrics({
  metrics = [],
  syncRuns = [],
  apps = [],
  onRefresh,
  loading = false,
}) {
  const availableDates = useMemo(() => {
    const set = new Set();
    for (const row of metrics) {
      if (row.metric_date) set.add(row.metric_date);
    }
    return Array.from(set).sort();
  }, [metrics]);

  const latestDate = availableDates[availableDates.length - 1] || new Date().toISOString().slice(0, 10);
  const prevDateDefault = availableDates[availableDates.length - 2] || latestDate;

  const [viewMode, setViewMode] = useState('day'); // 'day' | '7d' | '14d' | '30d'
  const [selectedDate, setSelectedDate] = useState('');
  const [currency, setCurrency] = useState('USD'); // 'USD' | 'INR'
  const [sortKey, setSortKey] = useState('total_earnings');
  const [sortDir, setSortDir] = useState('desc');
  const [showSyncLog, setShowSyncLog] = useState(false);
  const [hoveredRevDay, setHoveredRevDay] = useState(null);
  const [hoveredDlDay, setHoveredDlDay] = useState(null);

  const activeDate = selectedDate && availableDates.includes(selectedDate) ? selectedDate : latestDate;

  // Group rows by date
  const dailySeries = useMemo(() => {
    const byDate = new Map();
    for (const r of metrics) {
      const d = r.metric_date;
      if (!byDate.has(d)) {
        byDate.set(d, {
          date: d,
          admob_earnings: 0,
          unity_earnings: 0,
          total_earnings: 0,
          admob_requests: 0,
          admob_matched: 0,
          admob_impressions: 0,
          admob_clicks: 0,
          unity_impressions: 0,
          ds5_new: 0,
          has_ds5_new: false,
          play_installs: 0,
          has_play_installs: false,
          play_active: 0,
          has_play_active: false,
          exact_total: 0,
          has_exact_total: false,
        });
      }
      const agg = byDate.get(d);
      const aEarn = Number(r.admob_earnings_usd || 0);
      const uEarn = Number(r.unity_earnings_usd || 0);
      agg.admob_earnings += aEarn;
      agg.unity_earnings += uEarn;
      agg.total_earnings += aEarn + uEarn;
      agg.admob_requests += Number(r.admob_requests || 0);
      agg.admob_matched += Number(r.admob_matched || 0);
      agg.admob_impressions += Number(r.admob_impressions || 0);
      agg.admob_clicks += Number(r.admob_clicks || 0);
      agg.unity_impressions += Number(r.unity_impressions || 0);

      if (r.daily_new_downloads !== null && r.daily_new_downloads !== undefined) {
        agg.ds5_new += Number(r.daily_new_downloads);
        agg.has_ds5_new = true;
      }
      if (r.play_daily_installs !== null && r.play_daily_installs !== undefined) {
        agg.play_installs += Number(r.play_daily_installs);
        agg.has_play_installs = true;
      }
      if (r.play_active_devices !== null && r.play_active_devices !== undefined) {
        agg.play_active += Number(r.play_active_devices);
        agg.has_play_active = true;
      }
      if (r.exact_total_downloads !== null && r.exact_total_downloads !== undefined) {
        agg.exact_total += Number(r.exact_total_downloads);
        agg.has_exact_total = true;
      }
    }
    return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [metrics]);

  // Month-to-Date (MTD) & 30-day Run-Rate
  const runRateStats = useMemo(() => {
    const currentMonthPrefix = latestDate.slice(0, 7); // YYYY-MM
    let mtdRevenue = 0;
    let mtdDays = 0;
    let mtdUnity = 0;
    for (const day of dailySeries) {
      if (day.date.startsWith(currentMonthPrefix)) {
        mtdRevenue += day.total_earnings;
        mtdUnity += day.unity_earnings;
        mtdDays += 1;
      }
    }
    const last7 = dailySeries.slice(-7);
    const avg7d = last7.length > 0 ? last7.reduce((s, d) => s + d.total_earnings, 0) / last7.length : 0;
    const projectedMonthly = avg7d * 30;
    return { currentMonthPrefix, mtdRevenue, mtdDays, mtdUnity, avg7d, projectedMonthly };
  }, [dailySeries, latestDate]);

  // Latest known Play Active Devices & ds:5 Exact Total per app
  const latestPerAppMeta = useMemo(() => {
    const map = new Map();
    for (const r of metrics) {
      const cur = map.get(r.package_name) || {
        active_devices: null,
        active_date: null,
        exact_downloads: null,
        exact_date: null,
        store_rating: null,
      };
      if (r.play_active_devices !== null && r.play_active_devices !== undefined) {
        if (!cur.active_date || r.metric_date >= cur.active_date) {
          cur.active_devices = Number(r.play_active_devices);
          cur.active_date = r.metric_date;
        }
      }
      if (r.exact_total_downloads !== null && r.exact_total_downloads !== undefined) {
        if (!cur.exact_date || r.metric_date >= cur.exact_date) {
          cur.exact_downloads = Number(r.exact_total_downloads);
          cur.exact_date = r.metric_date;
        }
      }
      if (r.store_rating !== null && r.store_rating !== undefined) {
        cur.store_rating = Number(r.store_rating);
      }
      map.set(r.package_name, cur);
    }
    return map;
  }, [metrics]);

  const portfolioActiveSummary = useMemo(() => {
    let totalActive = 0;
    let latestActiveDate = '';
    let totalExact = 0;
    for (const meta of latestPerAppMeta.values()) {
      if (meta.active_devices !== null) totalActive += meta.active_devices;
      if (meta.active_date && meta.active_date > latestActiveDate) latestActiveDate = meta.active_date;
      if (meta.exact_downloads !== null) totalExact += meta.exact_downloads;
    }
    return { totalActive, latestActiveDate, totalExact };
  }, [latestPerAppMeta]);

  // Active window vs previous window
  const { windowDates, prevWindowDates, periodLabel } = useMemo(() => {
    if (availableDates.length === 0) {
      return { windowDates: new Set(), prevWindowDates: new Set(), periodLabel: 'No data' };
    }
    if (viewMode === 'day') {
      const idx = availableDates.indexOf(activeDate);
      const prev = idx > 0 ? availableDates[idx - 1] : null;
      return {
        windowDates: new Set([activeDate]),
        prevWindowDates: prev ? new Set([prev]) : new Set(),
        periodLabel: activeDate === latestDate ? `Latest (${fmtShortDay(activeDate)} UTC)` : fmtShortDay(activeDate),
      };
    }
    const count = viewMode === '7d' ? 7 : viewMode === '14d' ? 14 : 30;
    const slice = availableDates.slice(-count);
    const prevSlice = availableDates.slice(
      Math.max(0, availableDates.length - count * 2),
      Math.max(0, availableDates.length - count)
    );
    return {
      windowDates: new Set(slice),
      prevWindowDates: new Set(prevSlice),
      periodLabel: `Last ${slice.length} Days`,
    };
  }, [availableDates, viewMode, activeDate, latestDate]);

  // KPIs
  const kpis = useMemo(() => {
    const sumDates = (dateSet) => {
      const res = {
        admob: 0,
        unity: 0,
        total: 0,
        req: 0,
        matched: 0,
        imp: 0,
        clicks: 0,
        uImp: 0,
        downloads: 0,
        downloadsSource: 'play_gcs',
        hasDownloads: false,
      };
      for (const day of dailySeries) {
        if (!dateSet.has(day.date)) continue;
        res.admob += day.admob_earnings;
        res.unity += day.unity_earnings;
        res.total += day.total_earnings;
        res.req += day.admob_requests;
        res.matched += day.admob_matched;
        res.imp += day.admob_impressions;
        res.clicks += day.admob_clicks;
        res.uImp += day.unity_impressions;
        if (day.has_play_installs) {
          res.downloads += day.play_installs;
          res.hasDownloads = true;
        } else if (day.has_ds5_new) {
          res.downloads += day.ds5_new;
          res.hasDownloads = true;
          res.downloadsSource = 'ds5';
        }
      }
      return res;
    };

    const cur = sumDates(windowDates);
    const prev = sumDates(prevWindowDates);
    const revDeltaPct = prev.total > 0 ? ((cur.total - prev.total) / prev.total) * 100 : null;
    const showRate = cur.matched > 0 ? (cur.imp / cur.matched) * 100 : 0;
    const matchRate = cur.req > 0 ? (cur.matched / cur.req) * 100 : 0;
    const totalImp = cur.imp + cur.uImp;
    const ecpm = totalImp > 0 ? (cur.total / totalImp) * 1000 : 0;
    const ctr = cur.imp > 0 ? (cur.clicks / cur.imp) * 100 : 0;

    return { cur, prev, revDeltaPct, showRate, matchRate, totalImp, ecpm, ctr };
  }, [dailySeries, windowDates, prevWindowDates]);

  // Per-app table
  const appRows = useMemo(() => {
    const appById = new Map(apps.map((a) => [a.id, a]));
    const map = new Map();

    for (const r of metrics) {
      if (!windowDates.has(r.metric_date)) continue;
      if (!map.has(r.package_name)) {
        const meta = latestPerAppMeta.get(r.package_name) || {};
        map.set(r.package_name, {
          package_name: r.package_name,
          app_id: r.app_id,
          app_name: r.app_name,
          appObj: appById.get(r.app_id) || { id: r.app_id, name: r.app_name },
          admob_requests: 0,
          admob_matched: 0,
          admob_impressions: 0,
          admob_clicks: 0,
          admob_earnings: 0,
          unity_impressions: 0,
          unity_earnings: 0,
          total_earnings: 0,
          downloads: 0,
          has_downloads: false,
          active_devices: meta.active_devices,
          exact_downloads: meta.exact_downloads,
        });
      }
      const item = map.get(r.package_name);
      const aEarn = Number(r.admob_earnings_usd || 0);
      const uEarn = Number(r.unity_earnings_usd || 0);
      item.admob_requests += Number(r.admob_requests || 0);
      item.admob_matched += Number(r.admob_matched || 0);
      item.admob_impressions += Number(r.admob_impressions || 0);
      item.admob_clicks += Number(r.admob_clicks || 0);
      item.admob_earnings += aEarn;
      item.unity_impressions += Number(r.unity_impressions || 0);
      item.unity_earnings += uEarn;
      item.total_earnings += aEarn + uEarn;

      if (r.play_daily_installs !== null && r.play_daily_installs !== undefined) {
        item.downloads += Number(r.play_daily_installs);
        item.has_downloads = true;
      } else if (r.daily_new_downloads !== null && r.daily_new_downloads !== undefined) {
        item.downloads += Number(r.daily_new_downloads);
        item.has_downloads = true;
      }
    }

    for (const [pkg, meta] of latestPerAppMeta.entries()) {
      if (!map.has(pkg)) {
        const sample = metrics.find((m) => m.package_name === pkg);
        if (!sample) continue;
        map.set(pkg, {
          package_name: pkg,
          app_id: sample.app_id,
          app_name: sample.app_name,
          appObj: appById.get(sample.app_id) || { id: sample.app_id, name: sample.app_name },
          admob_requests: 0,
          admob_matched: 0,
          admob_impressions: 0,
          admob_clicks: 0,
          admob_earnings: 0,
          unity_impressions: 0,
          unity_earnings: 0,
          total_earnings: 0,
          downloads: 0,
          has_downloads: false,
          active_devices: meta.active_devices,
          exact_downloads: meta.exact_downloads,
        });
      }
    }

    const totalRevAll = Array.from(map.values()).reduce((s, x) => s + x.total_earnings, 0);

    const list = Array.from(map.values()).map((x) => {
      const totImp = x.admob_impressions + x.unity_impressions;
      return {
        ...x,
        total_impressions: totImp,
        show_rate: x.admob_matched > 0 ? (x.admob_impressions / x.admob_matched) * 100 : 0,
        ecpm: totImp > 0 ? (x.total_earnings / totImp) * 1000 : 0,
        rev_share: totalRevAll > 0 ? (x.total_earnings / totalRevAll) * 100 : 0,
      };
    });

    list.sort((a, b) => {
      const av = Number(a[sortKey] ?? -1);
      const bv = Number(b[sortKey] ?? -1);
      return sortDir === 'desc' ? bv - av : av - bv;
    });
    return list;
  }, [metrics, windowDates, apps, latestPerAppMeta, sortKey, sortDir]);

  // Spotlight insights (Top Earner, Best eCPM, Health Alert)
  const spotlights = useMemo(() => {
    const byRev = [...appRows].sort((a, b) => b.total_earnings - a.total_earnings);
    const topEarner = byRev[0] && byRev[0].total_earnings > 0 ? byRev[0] : null;
    const withImp = appRows.filter((r) => r.total_impressions >= 10);
    const bestEcpm = withImp.sort((a, b) => b.ecpm - a.ecpm)[0] || null;
    const lowShow = appRows.find((r) => r.admob_matched >= 20 && r.show_rate < 65) || null;
    const revMix = byRev.filter((r) => r.total_earnings > 0).slice(0, 6);
    return { topEarner, bestEcpm, lowShow, revMix };
  }, [appRows]);

  const chartDays = useMemo(() => dailySeries.slice(-21), [dailySeries]);
  const maxRevenue = useMemo(
    () => Math.max(0.5, ...chartDays.map((d) => d.total_earnings)),
    [chartDays]
  );
  const avgChartRevenue = useMemo(
    () =>
      chartDays.length > 0
        ? chartDays.reduce((s, d) => s + d.total_earnings, 0) / chartDays.length
        : 0,
    [chartDays]
  );
  const maxDownloads = useMemo(
    () => Math.max(10, ...chartDays.map((d) => (d.has_play_installs ? d.play_installs : d.ds5_new))),
    [chartDays]
  );

  const stepDay = (delta) => {
    const idx = availableDates.indexOf(activeDate);
    if (idx < 0) return;
    const nextIdx = idx + delta;
    if (nextIdx >= 0 && nextIdx < availableDates.length) {
      setViewMode('day');
      setSelectedDate(availableDates[nextIdx]);
    }
  };

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'App',
      'Package',
      'Installs',
      'ExactTotal',
      'ActiveDevices',
      'Impressions',
      'ShowRatePct',
      'Clicks',
      'eCPM_USD',
      'AdMob_USD',
      'Unity_USD',
      'Total_USD',
    ];
    const lines = [
      headers.join(','),
      ...appRows.map((r) =>
        [
          `"${r.app_name}"`,
          r.package_name,
          r.has_downloads ? r.downloads : '',
          r.exact_downloads ?? '',
          r.active_devices ?? '',
          r.total_impressions,
          r.admob_matched > 0 ? r.show_rate.toFixed(1) : '',
          r.admob_clicks,
          r.ecpm.toFixed(2),
          r.admob_earnings.toFixed(4),
          r.unity_earnings.toFixed(4),
          r.total_earnings.toFixed(4),
        ].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solomonj-metrics-${viewMode === 'day' ? activeDate : viewMode}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const latestSync = syncRuns[0] || null;
  const activeIdx = availableDates.indexOf(activeDate);
  const avgLineBottomPct = Math.min(96, Math.max(4, Math.round((avgChartRevenue / maxRevenue) * 100)));

  if (!loading && metrics.length === 0) {
    return (
      <div className="rounded-3xl border border-zinc-200 bg-white p-10 text-center shadow-2xs">
        <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50 text-zinc-600">
          <Activity className="h-5 w-5" />
        </div>
        <h2 className="font-heading text-lg font-bold text-zinc-950">No Live Telemetry Synced Yet</h2>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-zinc-500">
          Run <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-zinc-800">scripts/sync_to_supabase.py --days 30</code> from your <span className="font-mono">PersonalDeveloper</span> repo to populate daily Play downloads, active devices, AdMob, and Unity revenue.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Executive Run-Rate & Spotlight Strip */}
      <div className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-gradient-to-br from-zinc-950 via-zinc-950 to-zinc-900 p-6 text-white shadow-xl">
        <div
          className="pointer-events-none absolute -top-24 right-1/4 h-56 w-56 rounded-full bg-emerald-500/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-52 w-52 rounded-full bg-violet-500/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-6 sm:gap-10">
            <div>
              <div className="font-mono text-[10.5px] font-semibold tracking-wider text-zinc-400 uppercase">
                {runRateStats.currentMonthPrefix} Month-to-Date ({runRateStats.mtdDays}d)
              </div>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="font-heading text-3xl font-bold tracking-tight text-white">
                  {fmtMoney(runRateStats.mtdRevenue, currency, 2)}
                </span>
                <span className="font-mono text-xs text-emerald-400">
                  +{fmtMoney(runRateStats.mtdUnity, currency, 3)} Unity
                </span>
              </div>
            </div>

            <div className="h-10 w-px bg-zinc-800 hidden sm:block" />

            <div>
              <div className="font-mono text-[10.5px] font-semibold tracking-wider text-zinc-400 uppercase">
                Projected Monthly Run-Rate
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-heading text-2xl font-bold tracking-tight text-emerald-400">
                  {fmtMoney(runRateStats.projectedMonthly, currency, 2)}
                </span>
                <span className="font-mono text-[11px] text-zinc-400">
                  ({fmtMoney(runRateStats.avg7d, currency, 2)}/day 7d avg)
                </span>
              </div>
            </div>
          </div>

          {/* Live Spotlight Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {spotlights.topEarner && (
              <div className="inline-flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/90 px-3.5 py-2 text-xs">
                <Trophy className="h-3.5 w-3.5 text-amber-400" />
                <span className="text-zinc-400">Top:</span>
                <strong className="font-semibold text-white">{spotlights.topEarner.app_name}</strong>
                <span className="font-mono text-emerald-400">
                  {fmtMoney(spotlights.topEarner.total_earnings, currency, 2)}
                </span>
              </div>
            )}
            {spotlights.bestEcpm && (
              <div className="inline-flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/90 px-3.5 py-2 text-xs">
                <Zap className="h-3.5 w-3.5 text-violet-400" />
                <span className="text-zinc-400">Best eCPM:</span>
                <strong className="font-semibold text-white">{spotlights.bestEcpm.app_name}</strong>
                <span className="font-mono text-violet-300">
                  {fmtMoney(spotlights.bestEcpm.ecpm, currency, 2)}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Control Bar: Date / Range + Currency Toggle + Sync Health */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-zinc-200 bg-white p-4 shadow-2xs sm:p-5 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'day', label: 'Single Day' },
            { id: '7d', label: '7 Days' },
            { id: '14d', label: '14 Days' },
            { id: '30d', label: '30 Days' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setViewMode(m.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === m.id
                  ? 'bg-zinc-950 text-white'
                  : 'border border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-400 hover:text-zinc-950'
              }`}
            >
              {m.label}
            </button>
          ))}

          {viewMode === 'day' && (
            <div className="flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-1.5 py-1 sm:ml-1">
              <button
                type="button"
                onClick={() => stepDay(-1)}
                disabled={activeIdx <= 0}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-zinc-600 transition-colors hover:bg-white hover:text-zinc-950 disabled:opacity-30"
                title="Previous day"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <div className="inline-flex items-center gap-1.5 px-2 font-mono text-xs font-semibold text-zinc-900">
                <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                <select
                  value={activeDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="cursor-pointer bg-transparent text-xs font-semibold text-zinc-900 outline-none"
                  aria-label="Select telemetry date"
                >
                  {[...availableDates].reverse().map((d) => (
                    <option key={d} value={d}>
                      {d} {d === latestDate ? '(Latest)' : d === prevDateDefault ? '(Prev)' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => stepDay(1)}
                disabled={activeIdx < 0 || activeIdx >= availableDates.length - 1}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-zinc-600 transition-colors hover:bg-white hover:text-zinc-950 disabled:opacity-30"
                title="Next day"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Currency Toggle */}
          <div className="inline-flex rounded-full border border-zinc-200 bg-zinc-50 p-0.5 font-mono text-[11px] font-semibold">
            {['USD', 'INR'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`rounded-full px-2.5 py-1 transition-colors ${
                  currency === c ? 'bg-zinc-950 text-white' : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                {c === 'USD' ? '$ USD' : '₹ INR'}
              </button>
            ))}
          </div>

          {latestSync && (
            <button
              type="button"
              onClick={() => setShowSyncLog((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-mono text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>Synced {fmtRelativeTime(latestSync.ran_at)}</span>
            </button>
          )}
        </div>
      </div>

      {/* Sync Audit Log Drawer */}
      {showSyncLog && syncRuns.length > 0 && (
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-2xs">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-heading text-xs font-bold tracking-wider text-zinc-900 uppercase">
              Recent Telemetry Sync Runs
            </h3>
            <span className="font-mono text-[11px] text-zinc-500">Latest {syncRuns.length} jobs</span>
          </div>
          <div className="space-y-2">
            {syncRuns.map((run) => (
              <div
                key={run.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-100 bg-zinc-50/70 px-3.5 py-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  {run.status === 'success' ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                  )}
                  <span className="font-mono font-semibold text-zinc-900">{run.source}</span>
                  <span className="text-zinc-500">{run.details || `${run.rows_upserted} rows`}</span>
                </div>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-500">
                  <Clock className="h-3 w-3" />
                  {new Date(run.ran_at).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top 4 Period KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Period Revenue */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10.5px] font-semibold tracking-wider text-zinc-500 uppercase">
              Revenue · {periodLabel}
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600">
              <DollarSign className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-heading text-3xl font-bold tracking-tight text-zinc-950">
              {fmtMoney(kpis.cur.total, currency, 2)}
            </span>
            {kpis.revDeltaPct !== null && (
              <span
                className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${
                  kpis.revDeltaPct >= 0
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                {kpis.revDeltaPct >= 0 ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {kpis.revDeltaPct >= 0 ? '+' : ''}
                {kpis.revDeltaPct.toFixed(0)}%
              </span>
            )}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-3 font-mono text-[11px] text-zinc-500">
            <span>AdMob {fmtMoney(kpis.cur.admob, currency, 2)}</span>
            <span className="font-semibold text-violet-700">
              Unity {fmtMoney(kpis.cur.unity, currency, 3)}
            </span>
          </div>
        </div>

        {/* Card 2: Downloads */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10.5px] font-semibold tracking-wider text-zinc-500 uppercase">
              Downloads · {periodLabel}
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
              <Download className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-heading text-3xl font-bold tracking-tight text-zinc-950">
              {kpis.cur.hasDownloads ? `+${fmtInt(kpis.cur.downloads)}` : 'Baseline'}
            </span>
            <span className="font-mono text-[11px] text-zinc-500">
              {kpis.cur.hasDownloads
                ? kpis.cur.downloadsSource === 'ds5'
                  ? 'ds:5 delta'
                  : 'Play GCS'
                : 'starts next run'}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-3 font-mono text-[11px] text-zinc-500">
            <span>Play Store ds:5 exact</span>
            <strong className="text-zinc-900">{fmtInt(portfolioActiveSummary.totalExact)}</strong>
          </div>
        </div>

        {/* Card 3: Active Devices */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10.5px] font-semibold tracking-wider text-zinc-500 uppercase">
              Active Android Devices
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-orange-200 bg-orange-50 text-orange-600">
              <Smartphone className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-heading text-3xl font-bold tracking-tight text-zinc-950">
              {fmtInt(portfolioActiveSummary.totalActive)}
            </span>
            <span className="font-mono text-[11px] text-zinc-500">across 11 apps</span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-3 font-mono text-[11px] text-zinc-500">
            <span>Play GCS snapshot</span>
            <strong className="text-zinc-900">{portfolioActiveSummary.latestActiveDate || '—'}</strong>
          </div>
        </div>

        {/* Card 4: Ad Health */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10.5px] font-semibold tracking-wider text-zinc-500 uppercase">
              eCPM &amp; Ad Efficiency
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-violet-200 bg-violet-50 text-violet-600">
              <Eye className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-heading text-3xl font-bold tracking-tight text-zinc-950">
              {fmtMoney(kpis.ecpm, currency, 2)}
            </span>
            <span className="font-mono text-xs text-zinc-500">
              · {kpis.ctr.toFixed(2)}% CTR
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-1 border-t border-zinc-100 pt-3 font-mono text-[11px] text-zinc-500">
            <span>{fmtInt(kpis.totalImp)} imp</span>
            <span>
              Show <strong className="text-emerald-700">{kpis.showRate.toFixed(1)}%</strong>
            </span>
            <span>Match {kpis.matchRate.toFixed(0)}%</span>
          </div>
        </div>
      </div>

      {/* Revenue Mix Breakdown Bar */}
      {spotlights.revMix.length > 0 && (
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-2xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="font-heading text-xs font-bold tracking-wider text-zinc-900 uppercase">
              Revenue Mix — {periodLabel}
            </span>
            {spotlights.lowShow ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-amber-800">
                <AlertTriangle className="h-3 w-3" />
                Watch: {spotlights.lowShow.app_name} show rate {spotlights.lowShow.show_rate.toFixed(0)}%
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3 w-3" />
                All active apps healthy show rate
              </span>
            )}
          </div>

          <div className="flex h-3 w-full overflow-hidden rounded-full bg-zinc-100">
            {spotlights.revMix.map((item, idx) => (
              <div
                key={item.package_name}
                style={{ width: `${Math.max(2, item.rev_share)}%` }}
                className={`${MIX_COLORS[idx % MIX_COLORS.length]} transition-all`}
                title={`${item.app_name}: ${fmtMoney(item.total_earnings, currency, 3)} (${item.rev_share.toFixed(1)}%)`}
              />
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[11px] text-zinc-600">
            {spotlights.revMix.map((item, idx) => (
              <span key={item.package_name} className="inline-flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${MIX_COLORS[idx % MIX_COLORS.length]}`} />
                <span className="font-semibold text-zinc-900">{item.app_name}</span>
                <span className="text-zinc-500">{item.rev_share.toFixed(0)}%</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Dual Interactive Trend Charts with Floating Obsidian Hover Tooltip + Avg Line */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Chart 1: Daily Revenue */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xs">
          <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-heading text-sm font-bold text-zinc-950">
                Daily Revenue ({chartDays.length}d Trend)
              </h2>
              <p className="text-[11px] text-zinc-500">
                Hover for details · Click any bar to jump to that day
              </p>
            </div>
            <div className="flex items-center gap-3 font-mono text-[10.5px] text-zinc-500">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-xs bg-emerald-500" /> AdMob
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-xs bg-violet-500" /> Unity
              </span>
            </div>
          </div>

          {/* Live Hover Readout Strip (zero layout shift!) */}
          <div className="mb-3 flex min-h-[34px] items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/90 px-3 py-1.5 font-mono text-[11px]">
            {hoveredRevDay ? (
              <>
                <span className="font-semibold text-zinc-900">
                  {fmtShortDay(hoveredRevDay.date)} ({hoveredRevDay.date})
                </span>
                <span className="text-zinc-600">
                  Total <strong className="text-emerald-700">{fmtMoney(hoveredRevDay.total_earnings, currency, 3)}</strong>
                  {' · '}Unity <strong className="text-violet-700">{fmtMoney(hoveredRevDay.unity_earnings, currency, 3)}</strong>
                  {' · '}{fmtInt(hoveredRevDay.admob_impressions + hoveredRevDay.unity_impressions)} imp
                </span>
              </>
            ) : (
              <>
                <span className="text-zinc-500">21-Day Average</span>
                <span className="font-semibold text-zinc-900">
                  {fmtMoney(avgChartRevenue, currency, 2)} / day · Peak {fmtMoney(maxRevenue, currency, 2)}
                </span>
              </>
            )}
          </div>

          <div className="relative h-48 pt-2">
            {/* Dashed 21d Average Line */}
            <div
              style={{ bottom: `calc(${avgLineBottomPct}% + 18px)` }}
              className="pointer-events-none absolute right-0 left-0 z-10 border-t border-dashed border-zinc-400/70"
            >
              <span className="absolute -top-4 right-0 rounded bg-white/90 px-1 font-mono text-[9.5px] text-zinc-500">
                avg {fmtMoney(avgChartRevenue, currency, 2)}
              </span>
            </div>

            <div className="flex h-full items-end gap-1.5">
              {chartDays.map((day) => {
                const totalH = Math.max(4, Math.round((day.total_earnings / maxRevenue) * 100));
                const unityShare =
                  day.total_earnings > 0 ? (day.unity_earnings / day.total_earnings) * 100 : 0;
                const isSelected = viewMode === 'day' && day.date === activeDate;
                return (
                  <button
                    key={day.date}
                    type="button"
                    onMouseEnter={() => setHoveredRevDay(day)}
                    onMouseLeave={() => setHoveredRevDay(null)}
                    onClick={() => {
                      setViewMode('day');
                      setSelectedDate(day.date);
                    }}
                    className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5 focus:outline-none"
                  >
                    <div className="relative flex h-full w-full items-end justify-center">
                      <div
                        style={{ height: `${totalH}%` }}
                        className={`flex w-full max-w-[22px] flex-col overflow-hidden rounded-t-md transition-all ${
                          isSelected
                            ? 'ring-2 ring-zinc-950 ring-offset-1'
                            : 'opacity-85 group-hover:opacity-100'
                        }`}
                      >
                        {unityShare > 0 && (
                          <div
                            style={{ height: `${Math.max(10, unityShare)}%` }}
                            className="w-full bg-violet-500"
                          />
                        )}
                        <div className="w-full flex-1 bg-emerald-500" />
                      </div>
                    </div>
                    <span
                      className={`font-mono text-[9.5px] ${
                        isSelected ? 'font-bold text-zinc-950' : 'text-zinc-400'
                      }`}
                    >
                      {day.date.slice(8)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Chart 2: Daily Installs */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xs">
          <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-heading text-sm font-bold text-zinc-950">
                Daily Installs ({chartDays.length}d Trend)
              </h2>
              <p className="text-[11px] text-zinc-500">
                Official Play GCS installs + live <span className="font-mono">ds:5</span> delta
              </p>
            </div>
            <div className="flex items-center gap-3 font-mono text-[10.5px] text-zinc-500">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-xs bg-blue-500" /> Play GCS
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-xs bg-amber-400" /> ds:5 Live
              </span>
            </div>
          </div>

          <div className="mb-3 flex min-h-[34px] items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/90 px-3 py-1.5 font-mono text-[11px]">
            {hoveredDlDay ? (
              <>
                <span className="font-semibold text-zinc-900">
                  {fmtShortDay(hoveredDlDay.date)} ({hoveredDlDay.date})
                </span>
                <span className="text-zinc-600">
                  {hoveredDlDay.has_play_installs ? (
                    <>
                      <strong className="text-blue-700">+{fmtInt(hoveredDlDay.play_installs)}</strong> installs (Play GCS)
                    </>
                  ) : hoveredDlDay.has_ds5_new ? (
                    <>
                      <strong className="text-amber-700">+{fmtInt(hoveredDlDay.ds5_new)}</strong> installs (ds:5 live)
                    </>
                  ) : (
                    'Awaiting GCS / next ds:5 run'
                  )}
                </span>
              </>
            ) : (
              <>
                <span className="text-zinc-500">Peak Daily Installs</span>
                <span className="font-semibold text-zinc-900">
                  +{fmtInt(maxDownloads)} / day · Active {fmtInt(portfolioActiveSummary.totalActive)}
                </span>
              </>
            )}
          </div>

          <div className="flex h-48 items-end gap-1.5 pt-2">
            {chartDays.map((day) => {
              const val = day.has_play_installs
                ? day.play_installs
                : day.has_ds5_new
                ? day.ds5_new
                : 0;
              const isDs5 = !day.has_play_installs && day.has_ds5_new;
              const barH = val > 0 ? Math.max(6, Math.round((val / maxDownloads) * 100)) : 3;
              const isSelected = viewMode === 'day' && day.date === activeDate;
              return (
                <button
                  key={day.date}
                  type="button"
                  onMouseEnter={() => setHoveredDlDay(day)}
                  onMouseLeave={() => setHoveredDlDay(null)}
                  onClick={() => {
                    setViewMode('day');
                    setSelectedDate(day.date);
                  }}
                  className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5 focus:outline-none"
                >
                  <div className="relative flex h-full w-full items-end justify-center">
                    <div
                      style={{ height: `${barH}%` }}
                      className={`w-full max-w-[22px] rounded-t-md transition-all ${
                        val === 0
                          ? 'bg-zinc-200'
                          : isDs5
                          ? 'bg-amber-400'
                          : 'bg-blue-500'
                      } ${
                        isSelected
                          ? 'ring-2 ring-zinc-950 ring-offset-1'
                          : 'opacity-85 group-hover:opacity-100'
                      }`}
                    />
                  </div>
                  <span
                    className={`font-mono text-[9.5px] ${
                      isSelected ? 'font-bold text-zinc-950' : 'text-zinc-400'
                    }`}
                  >
                    {day.date.slice(8)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sortable 11-App Performance Table with Inline Share Bars & CSV Export */}
      <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 px-6 py-4">
          <div>
            <h2 className="font-heading text-sm font-bold text-zinc-950">
              Per-App Performance — {periodLabel}
            </h2>
            <p className="text-[11px] text-zinc-500">
              Click any column header to sort · Revenue share bar shown inline
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 font-mono text-[11px] text-zinc-600">
              <Layers className="h-3 w-3 text-zinc-400" />
              {appRows.length} Apps
            </span>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 font-mono text-[11px] font-semibold text-zinc-800 transition-colors hover:border-zinc-950 hover:bg-zinc-950 hover:text-white"
            >
              <FileDown className="h-3 w-3" />
              Export CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50/70 font-mono text-[10.5px] text-zinc-500 uppercase">
                <th className="px-6 py-3 font-semibold">App</th>
                <th className="px-3 py-3 text-right font-semibold">
                  <button
                    type="button"
                    onClick={() => toggleSort('downloads')}
                    className="inline-flex items-center gap-1 hover:text-zinc-950"
                  >
                    <span>Installs</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3 text-right font-semibold">
                  <button
                    type="button"
                    onClick={() => toggleSort('active_devices')}
                    className="inline-flex items-center gap-1 hover:text-zinc-950"
                  >
                    <span>Active</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3 text-right font-semibold">
                  <button
                    type="button"
                    onClick={() => toggleSort('total_impressions')}
                    className="inline-flex items-center gap-1 hover:text-zinc-950"
                  >
                    <span>Imp</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3 text-right font-semibold">Show%</th>
                <th className="px-3 py-3 text-right font-semibold">Clk</th>
                <th className="px-3 py-3 text-right font-semibold">
                  <button
                    type="button"
                    onClick={() => toggleSort('ecpm')}
                    className="inline-flex items-center gap-1 hover:text-zinc-950"
                  >
                    <span>eCPM</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3 text-right font-semibold">AdMob</th>
                <th className="px-3 py-3 text-right font-semibold">Unity</th>
                <th className="px-6 py-3 text-right font-semibold">
                  <button
                    type="button"
                    onClick={() => toggleSort('total_earnings')}
                    className="inline-flex items-center gap-1 text-zinc-900 hover:text-zinc-950"
                  >
                    <span>Total ({currency === 'USD' ? '$' : '₹'})</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {appRows.map((row) => {
                const media = getAppMedia(row.appObj);
                return (
                  <tr key={row.package_name} className="transition-colors hover:bg-zinc-50/80">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={media.icon}
                          alt={row.app_name}
                          width="32"
                          height="32"
                          className="h-8 w-8 shrink-0 rounded-xl border border-zinc-200 object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-heading font-bold text-zinc-950">
                            {row.app_name}
                          </div>
                          <div className="mt-0.5 flex items-center gap-2">
                            <span className="font-mono text-[10px] text-zinc-400">
                              {row.exact_downloads !== null
                                ? `${fmtInt(row.exact_downloads)} exact`
                                : row.package_name}
                            </span>
                            {row.rev_share > 0 && (
                              <span className="h-1.5 w-14 overflow-hidden rounded-full bg-zinc-100">
                                <span
                                  style={{ width: `${Math.min(100, Math.max(4, row.rev_share))}%` }}
                                  className="block h-full rounded-full bg-emerald-500"
                                />
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono">
                      {row.has_downloads ? (
                        <span className="rounded-full bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                          +{fmtInt(row.downloads)}
                        </span>
                      ) : (
                        <span className="text-zinc-400">—</span>
                      )}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono text-zinc-700">
                      {row.active_devices !== null ? fmtInt(row.active_devices) : '—'}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono text-zinc-700">
                      {fmtInt(row.total_impressions)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono">
                      {row.admob_matched > 0 ? (
                        <span
                          className={`rounded-full px-2 py-0.5 font-semibold ${
                            row.show_rate >= 75
                              ? 'bg-emerald-50 text-emerald-700'
                              : row.show_rate >= 55
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {row.show_rate.toFixed(0)}%
                        </span>
                      ) : (
                        <span className="text-zinc-400">—</span>
                      )}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono text-zinc-600">
                      {fmtInt(row.admob_clicks)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono text-zinc-700">
                      {row.total_impressions > 0 ? fmtMoney(row.ecpm, currency, 2) : '—'}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono text-zinc-700">
                      {row.admob_earnings > 0 ? fmtMoney(row.admob_earnings, currency, 3) : '—'}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono text-violet-700">
                      {row.unity_earnings > 0 ? fmtMoney(row.unity_earnings, currency, 3) : '—'}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono font-bold text-zinc-950">
                      {row.total_earnings > 0
                        ? fmtMoney(row.total_earnings, currency, 3)
                        : currency === 'USD'
                        ? '$0.000'
                        : '₹0'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer Sync Info */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white px-5 py-3.5 text-xs text-zinc-500">
        <div className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
          <span>
            <strong className="text-zinc-700">Hybrid Zero-Cloud-Keys Pipeline:</strong> GitHub Actions updates <span className="font-mono">ds:5</span> downloads daily; your local PC task syncs AdMob, Unity &amp; Play GCS privately.
          </span>
        </div>
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-zinc-900 hover:underline"
          >
            <RefreshCw className="h-3 w-3" />
            Reload Supabase
          </button>
        )}
      </div>
    </div>
  );
}
