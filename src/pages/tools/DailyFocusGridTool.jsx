import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  Trash2,
  Download,
  Copy,
  Check,
  CheckCircle2,
  Circle,
  Target,
  GripVertical,
  Pencil,
  Volume2,
  VolumeX,
  Eraser,
} from 'lucide-react';
import ToolShell from '../../components/ToolShell';
import { usePageMeta } from '../../hooks/usePageMeta';

const PAGE_TITLE = 'OneGrid Focus Sprint Timer & Priority Matrix (CSV / Markdown) | Solomon J';
const STORAGE_KEY = 'onegrid_web_matrix_v1';

const QUADRANTS = [
  {
    id: 'q1',
    code: 'Q1 · DO FIRST',
    title: 'Urgent & Important',
    badge: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  {
    id: 'q2',
    code: 'Q2 · SCHEDULE',
    title: 'Important · Deep Work',
    badge: 'border-blue-200 bg-blue-50 text-blue-700',
  },
  {
    id: 'q3',
    code: 'Q3 · QUICK WINS',
    title: 'Routine & Errands',
    badge: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  {
    id: 'q4',
    code: 'Q4 · NOTES',
    title: 'Ideas & Parking Lot',
    badge: 'border-zinc-200 bg-zinc-100 text-zinc-700',
  },
];

const DEFAULT_TASKS = [
  { id: 't1', quad: 'q1', text: 'Ship release notes & smoke test', done: false },
  { id: 't2', quad: 'q2', text: 'Plan Q4 roadmap milestones', done: false },
  { id: 't3', quad: 'q3', text: 'Reply to support emails', done: true },
  { id: 't4', quad: 'q4', text: 'Test dark mode readability on tablet', done: false },
];

const TIMER_PRESETS = [
  { id: 'break', label: '5m Break', secs: 5 * 60 },
  { id: 'quick', label: '15m Sprint', secs: 15 * 60 },
  { id: 'focus', label: '25m Focus', secs: 25 * 60 },
  { id: 'deep', label: '50m Deep', secs: 50 * 60 },
];

const FAQS = [
  {
    q: 'Can I import the exported CSV straight into Google Sheets?',
    a: 'Yes! Click Export Sheets CSV to download a clean RFC-4180 CSV containing Quadrant, Title, Task, and Status columns ready for File > Import in Google Sheets — matching OneGrid’s personal Sheets workflow.',
  },
  {
    q: 'Can I move tasks between quadrants or link one to the timer?',
    a: 'Yes! Drag any task card into another quadrant (or double-click / click the pencil icon to rename), and click the target icon to pin a task to your active Pomodoro sprint.',
  },
  {
    q: 'Does the timer stay accurate if I switch browser tabs?',
    a: 'Yes! The countdown tracks wall-clock target timestamps rather than raw interval ticks, so background tab throttling never slows down your sprint.',
  },
  {
    q: 'Where are my tasks stored?',
    a: 'Strictly inside your browser’s local storage with zero cloud accounts or telemetry.',
  },
  {
    q: 'How does OneGrid on Android differ from this browser matrix?',
    a: 'OneGrid adds full project hierarchies, rich styled notes, daily streak view, offline cache, and direct automated sync to your own personal Google Sheets inside Google Drive.',
  },
];

const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.solomonj.personal';

function playCompletionChime() {
  if (typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.18);
      gain.gain.setValueAtTime(0.001, now + i * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.18 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.18 + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.18);
      osc.stop(now + i * 0.18 + 0.6);
    });
    setTimeout(() => ctx.close?.(), 1200);
  } catch {
    // Ignore autoplay-blocked audio context cleanly
  }
}

function formatClock(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export default function DailyFocusGridTool() {
  usePageMeta({
    title: PAGE_TITLE,
    description:
      'Organize daily tasks in a distraction-free 4-quadrant Eisenhower matrix with a drift-free Pomodoro focus timer, drag-between-quadrants, and Google Sheets CSV or Markdown export.',
    path: '/tools/daily-focus-grid',
  });

  const [tasks, setTasks] = useState(DEFAULT_TASKS);
  const [drafts, setDrafts] = useState({ q1: '', q2: '', q3: '', q4: '' });
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [focusedTaskId, setFocusedTaskId] = useState('t1');

  const [dragTaskId, setDragTaskId] = useState(null);
  const [overQuadId, setOverQuadId] = useState(null);

  const [presetSecs, setPresetSecs] = useState(25 * 60);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [customMins, setCustomMins] = useState('25');
  const [running, setRunning] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [sprintDoneNotice, setSprintDoneNotice] = useState('');
  const [copiedMd, setCopiedMd] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const endTimestampRef = useRef(0);
  const soundOnRef = useRef(soundOn);
  soundOnRef.current = soundOn;

  // Hydrate persisted matrix tasks cleanly on mount (never overwrite saved storage on initial render)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setTasks(parsed);
          if (parsed.length > 0) {
            setFocusedTaskId((prev) =>
              parsed.some((t) => t.id === prev) ? prev : parsed.find((t) => !t.done)?.id || parsed[0].id
            );
          }
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const updateTasks = (updater) => {
    setTasks((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Drift-free wall-clock countdown + live document title
  useEffect(() => {
    if (!running) {
      document.title = PAGE_TITLE;
      return undefined;
    }
    endTimestampRef.current = Date.now() + timeLeft * 1000;
    const syncClock = () => {
      const remaining = Math.max(0, Math.ceil((endTimestampRef.current - Date.now()) / 1000));
      setTimeLeft(remaining);
      document.title = `${formatClock(remaining)} · Focus Sprint — Solomon J`;
      if (remaining <= 0) {
        setRunning(false);
        setSprintDoneNotice('Sprint complete! Mark your focus task done or take a 5m break.');
        if (soundOnRef.current) playCompletionChime();
        document.title = PAGE_TITLE;
      }
    };
    syncClock();
    const id = setInterval(syncClock, 250);
    return () => {
      clearInterval(id);
      document.title = PAGE_TITLE;
    };
    // Intentionally depend only on `running` so ticks do not recreate deadline
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const addTask = (quadId) => {
    const txt = (drafts[quadId] || '').trim();
    if (!txt) return;
    const newId = `${Date.now()}_${Math.random()}`;
    updateTasks((prev) => [...prev, { id: newId, quad: quadId, text: txt, done: false }]);
    setDrafts((prev) => ({ ...prev, [quadId]: '' }));
    if (!focusedTaskId) setFocusedTaskId(newId);
  };

  const toggleTask = (id) => {
    updateTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const removeTask = (id) => {
    updateTasks((prev) => prev.filter((t) => t.id !== id));
    if (focusedTaskId === id) setFocusedTaskId('');
  };

  const moveTaskToQuad = (taskId, targetQuad) => {
    if (!taskId || !targetQuad) return;
    updateTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, quad: targetQuad } : t))
    );
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditingText(item.text);
  };

  const commitEdit = () => {
    if (!editingId) return;
    const clean = editingText.trim();
    if (clean) {
      updateTasks((prev) => prev.map((t) => (t.id === editingId ? { ...t, text: clean } : t)));
    }
    setEditingId(null);
    setEditingText('');
  };

  const clearCompletedTasks = () => {
    updateTasks((prev) => prev.filter((t) => !t.done));
  };

  const resetSampleTasks = () => {
    updateTasks(DEFAULT_TASKS);
    setFocusedTaskId('t1');
    setStatusMsg('Restored starter sample tasks.');
    setTimeout(() => setStatusMsg(''), 2000);
  };

  const applyDurationMinutes = (minsValue) => {
    const num = Number(minsValue);
    if (!Number.isFinite(num)) return;
    const clampedMins = Math.min(180, Math.max(1, Math.round(num)));
    const secs = clampedMins * 60;
    setRunning(false);
    setSprintDoneNotice('');
    setPresetSecs(secs);
    setTimeLeft(secs);
    setCustomMins(String(clampedMins));
  };

  const selectPreset = (secs) => {
    applyDurationMinutes(secs / 60);
  };

  const nudgeMinutes = (deltaMins) => {
    if (running) {
      const nextRemaining = Math.min(180 * 60, Math.max(60, timeLeft + deltaMins * 60));
      const nextTotal = Math.min(180 * 60, Math.max(60, presetSecs + deltaMins * 60));
      endTimestampRef.current = Date.now() + nextRemaining * 1000;
      setPresetSecs(nextTotal);
      setTimeLeft(nextRemaining);
      setCustomMins(String(Math.round(nextTotal / 60)));
      return;
    }
    const baseMins = Math.max(1, Math.round(presetSecs / 60));
    applyDurationMinutes(baseMins + deltaMins);
  };

  const handleApplyCustomTime = (e) => {
    e.preventDefault();
    applyDurationMinutes(customMins);
  };

  const handleToggleRun = () => {
    setSprintDoneNotice('');
    if (!running && timeLeft === 0) {
      setTimeLeft(presetSecs);
    }
    setRunning((r) => !r);
  };

  const handleResetTimer = () => {
    setRunning(false);
    setSprintDoneNotice('');
    setTimeLeft(presetSecs);
  };

  const handleExportCsv = () => {
    if (typeof document === 'undefined') return;
    const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = [
      ['Quadrant', 'Title', 'Task', 'Status'],
      ...tasks.map((t) => {
        const q = QUADRANTS.find((x) => x.id === t.quad);
        return [q?.code || t.quad, q?.title || '', t.text, t.done ? 'Done' : 'Open'];
      }),
    ];
    const csv = rows.map((r) => r.map(esc).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'onegrid-daily-matrix.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
    setStatusMsg(`Exported ${tasks.length} tasks to onegrid-daily-matrix.csv`);
    setTimeout(() => setStatusMsg(''), 2400);
  };

  const handleCopyMarkdown = () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    const md = QUADRANTS.map((q) => {
      const items = tasks.filter((t) => t.quad === q.id);
      if (items.length === 0) return '';
      return `## ${q.code} — ${q.title}\n${items
        .map((t) => `- [${t.done ? 'x' : ' '}] ${t.text}`)
        .join('\n')}`;
    })
      .filter(Boolean)
      .join('\n\n');
    navigator.clipboard.writeText(md || '# Daily Focus Grid').then(() => {
      setCopiedMd(true);
      setTimeout(() => setCopiedMd(false), 1800);
    });
  };

  const pct = Math.min(100, Math.max(0, Math.round(((presetSecs - timeLeft) / Math.max(1, presetSecs)) * 100)));
  const completedCount = tasks.filter((t) => t.done).length;
  const focusedTask = tasks.find((t) => t.id === focusedTaskId) || null;

  return (
    <ToolShell
      slug="/tools/daily-focus-grid"
      title="OneGrid Focus Timer & Priority Matrix"
      subtitle="Stay locked on what matters today with a clean 4-quadrant Eisenhower workspace, drift-free sprint timer, task drag-and-drop, and 1-click Google Sheets CSV export."
      badge="POMODORO · 4-QUAD MATRIX · SHEETS CSV"
      appId="onegrid"
      appName="OneGrid"
      appTagline="Personal Magazine Dashboard · Projects · Google Sheets Sync"
      appPlayUrl={PLAY_URL}
      faqs={FAQS}
    >
      <div className="space-y-5">
        {/* Top Hero Focus Clock + Custom Duration + Export Dock */}
        <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 text-white">
          <div className="grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-12 lg:items-center">
            {/* Left: Oversized Tabular Clock + Core Controls */}
            <div className="flex flex-col gap-3.5 lg:col-span-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-[10.5px] font-semibold tracking-wider text-emerald-400 uppercase">
                  Focus Sprint Timer
                </span>
                <span className="rounded-full border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-300">
                  {Math.round(presetSecs / 60)}m sprint
                </span>
                <button
                  type="button"
                  onClick={() => setSoundOn((s) => !s)}
                  title={soundOn ? 'Mute completion chime' : 'Enable completion chime'}
                  aria-label={soundOn ? 'Mute completion chime' : 'Enable completion chime'}
                  className="rounded-md p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                >
                  {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                </button>
              </div>

              <div className="font-mono text-5xl font-bold leading-none tracking-tight text-white tabular-nums sm:text-6xl lg:text-[64px]">
                {formatClock(timeLeft)}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleRun}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
                >
                  {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{running ? 'Pause' : timeLeft === 0 ? 'Restart' : 'Start'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetTimer}
                  className="inline-flex items-center gap-1 rounded-full border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-300 hover:border-zinc-500"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
                <div className="inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900 p-0.5 font-mono text-[11px]">
                  <button
                    type="button"
                    onClick={() => nudgeMinutes(-5)}
                    aria-label="Subtract 5 minutes"
                    className="rounded-full px-2.5 py-1.5 font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-white"
                  >
                    -5m
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeMinutes(5)}
                    aria-label="Add 5 minutes"
                    className="rounded-full px-2.5 py-1.5 font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-white"
                  >
                    +5m
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Presets + Custom Minutes Input + Export Dock */}
            <div className="flex flex-col gap-3.5 lg:col-span-7 lg:items-end">
              <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                <div className="inline-flex flex-wrap rounded-2xl border border-zinc-800 bg-zinc-900 p-1">
                  {TIMER_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => selectPreset(p.secs)}
                      className={`rounded-xl px-3 py-1.5 text-[11.5px] font-semibold transition-colors ${
                        presetSecs === p.secs
                          ? 'bg-white text-zinc-950'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={handleApplyCustomTime}
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-zinc-800 bg-zinc-900 px-2.5 py-1"
                >
                  <label htmlFor="custom-sprint-mins" className="font-mono text-[10.5px] text-zinc-400">
                    Custom
                  </label>
                  <input
                    id="custom-sprint-mins"
                    type="number"
                    min={1}
                    max={180}
                    value={customMins}
                    onChange={(e) => setCustomMins(e.target.value)}
                    className="w-14 rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1 text-center font-mono text-xs font-semibold text-white outline-none focus:border-emerald-500"
                  />
                  <span className="font-mono text-[10.5px] text-zinc-400">min</span>
                  <button
                    type="submit"
                    className="rounded-lg bg-zinc-800 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-zinc-700"
                  >
                    Set
                  </button>
                </form>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
                {completedCount > 0 && (
                  <button
                    type="button"
                    onClick={clearCompletedTasks}
                    className="inline-flex items-center gap-1 rounded-full border border-zinc-800 bg-zinc-900 px-3.5 py-2 font-mono text-[11px] font-semibold text-zinc-300 hover:border-zinc-600 hover:text-white"
                  >
                    <Eraser className="h-3.5 w-3.5" />
                    <span>Clear Done ({completedCount})</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-zinc-500"
                >
                  {copiedMd ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedMd ? 'Copied MD' : 'Copy Markdown'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export Sheets CSV</span>
                </button>
              </div>
            </div>
          </div>

          {/* Active Focus Strip + Sprint Progress Bar */}
          <div className="border-t border-zinc-800/90 bg-zinc-900/70 px-5 py-2.5 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex min-w-0 items-center gap-2 text-zinc-300">
                <Target className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span className="font-mono text-[11px] text-zinc-400">ACTIVE FOCUS:</span>
                <span className="truncate font-semibold text-white">
                  {focusedTask ? focusedTask.text : 'Click the target icon on any task below'}
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[11px] text-zinc-400">
                <span>
                  {completedCount}/{tasks.length} tasks done
                </span>
                <span>{pct}% elapsed</span>
              </div>
            </div>
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        {(sprintDoneNotice || statusMsg) && (
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              {sprintDoneNotice || statusMsg}
            </span>
            <button
              type="button"
              onClick={() => {
                setSprintDoneNotice('');
                setStatusMsg('');
              }}
              className="font-mono text-[11px] underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 2x2 Eisenhower Grid (Supports Cross-Quadrant Drag & Drop) */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {QUADRANTS.map((q) => {
            const qTasks = tasks.filter((t) => t.quad === q.id);
            const isDropTarget = overQuadId === q.id;
            return (
              <section
                key={q.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (overQuadId !== q.id) setOverQuadId(q.id);
                }}
                onDragLeave={() => setOverQuadId((prev) => (prev === q.id ? null : prev))}
                onDrop={(e) => {
                  e.preventDefault();
                  const droppedId = dragTaskId || e.dataTransfer.getData('text/plain');
                  moveTaskToQuad(droppedId, q.id);
                  setDragTaskId(null);
                  setOverQuadId(null);
                }}
                className={`flex flex-col justify-between rounded-3xl border bg-white p-5 shadow-2xs transition-all sm:p-6 ${
                  isDropTarget
                    ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                    : 'border-zinc-200'
                }`}
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2 border-b border-zinc-100 pb-3">
                    <div>
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${q.badge}`}
                      >
                        {q.code}
                      </span>
                      <h2 className="mt-1.5 font-heading text-lg font-bold text-zinc-950">
                        {q.title}
                      </h2>
                    </div>
                    <span className="font-mono text-xs text-zinc-400">{qTasks.length}</span>
                  </div>

                  <div className="space-y-2">
                    {qTasks.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50/70 px-3.5 py-4 text-center text-xs text-zinc-400">
                        Drag a task here or add a new one below.
                      </p>
                    ) : (
                      qTasks.map((item) => {
                        const isFocused = focusedTaskId === item.id;
                        const isEditing = editingId === item.id;
                        return (
                          <div
                            key={item.id}
                            draggable={!isEditing}
                            onDragStart={(e) => {
                              setDragTaskId(item.id);
                              e.dataTransfer.setData('text/plain', item.id);
                              e.dataTransfer.effectAllowed = 'move';
                            }}
                            onDragEnd={() => {
                              setDragTaskId(null);
                              setOverQuadId(null);
                            }}
                            className={`group flex items-start justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors ${
                              isFocused
                                ? 'border-emerald-300 bg-emerald-50/50'
                                : 'border-zinc-200/80 bg-zinc-50/60 hover:border-zinc-300 hover:bg-white'
                            } ${dragTaskId === item.id ? 'opacity-50' : ''}`}
                          >
                            <div className="flex min-w-0 flex-1 items-start gap-2">
                              <span
                                title="Drag to another quadrant"
                                className="mt-0.5 hidden cursor-grab text-zinc-300 group-hover:text-zinc-500 sm:inline-flex"
                              >
                                <GripVertical className="h-4 w-4" />
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleTask(item.id)}
                                aria-label={item.done ? 'Mark incomplete' : 'Mark complete'}
                                className="mt-0.5 shrink-0"
                              >
                                {item.done ? (
                                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                ) : (
                                  <Circle className="h-4 w-4 text-zinc-400 hover:text-zinc-700" />
                                )}
                              </button>

                              {isEditing ? (
                                <input
                                  type="text"
                                  autoFocus
                                  value={editingText}
                                  onChange={(e) => setEditingText(e.target.value)}
                                  onBlur={commitEdit}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') commitEdit();
                                    if (e.key === 'Escape') setEditingId(null);
                                  }}
                                  className="min-w-0 flex-1 rounded-lg border border-zinc-400 bg-white px-2 py-0.5 text-sm text-zinc-950 outline-none"
                                />
                              ) : (
                                <span
                                  onDoubleClick={() => startEdit(item)}
                                  title="Double-click to edit"
                                  className={`min-w-0 flex-1 text-sm leading-snug break-words ${
                                    item.done ? 'text-zinc-400 line-through' : 'text-zinc-800'
                                  }`}
                                >
                                  {item.text}
                                </span>
                              )}
                            </div>

                            <div className="flex shrink-0 items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => setFocusedTaskId(isFocused ? '' : item.id)}
                                title={isFocused ? 'Unpin active focus' : 'Pin to focus sprint'}
                                aria-label={`Pin "${item.text}" to focus sprint`}
                                className={`rounded-lg p-1 transition-colors ${
                                  isFocused
                                    ? 'bg-emerald-600 text-white'
                                    : 'text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-950'
                                }`}
                              >
                                <Target className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => startEdit(item)}
                                title="Edit task"
                                aria-label={`Edit "${item.text}"`}
                                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-950"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeTask(item.id)}
                                title="Delete task"
                                aria-label={`Remove "${item.text}"`}
                                className="rounded-lg p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addTask(q.id);
                  }}
                  className="mt-4 flex gap-2 border-t border-zinc-100 pt-3.5"
                >
                  <input
                    type="text"
                    value={drafts[q.id] || ''}
                    onChange={(e) =>
                      setDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    placeholder="Add task..."
                    className="flex-1 rounded-full border border-zinc-200 bg-zinc-50/60 px-3.5 py-2 text-xs text-zinc-950 outline-none focus:border-zinc-950 focus:bg-white"
                  />
                  <button
                    type="submit"
                    aria-label={`Add to ${q.title}`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-white hover:bg-zinc-800"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </form>
              </section>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 px-1 text-xs text-zinc-500">
          <span>Tasks auto-save locally in your browser.</span>
          <button
            type="button"
            onClick={resetSampleTasks}
            className="font-mono text-[11px] font-semibold text-zinc-600 underline hover:text-zinc-950"
          >
            Reset sample tasks
          </button>
        </div>
      </div>
    </ToolShell>
  );
}
