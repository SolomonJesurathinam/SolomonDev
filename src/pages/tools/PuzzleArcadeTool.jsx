import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  RotateCcw,
  Undo2,
  CheckCircle2,
  Sparkles,
  ArrowUpRight,
  Clock,
  Lightbulb,
  Shuffle,
  Trophy,
} from 'lucide-react';
import ToolShell from '../../components/ToolShell';
import { usePageMeta } from '../../hooks/usePageMeta';
import { withPlayUtm } from '../../config/site';
import { generateZipPuzzle, generateWendPuzzle } from '../../utils/puzzleGenerators';

const ZIP_PLAY_URL = 'https://play.google.com/store/apps/details?id=com.solomonj.zipgame';
const WEND_PLAY_URL = 'https://play.google.com/store/apps/details?id=com.solomonj.wend';

const WORD_RIBBON_COLORS = [
  { stroke: '#10b981', tile: 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100', dot: 'bg-emerald-500' },
  { stroke: '#3b82f6', tile: 'border-blue-400/60 bg-blue-500/20 text-blue-100', dot: 'bg-blue-500' },
  { stroke: '#f59e0b', tile: 'border-amber-400/60 bg-amber-500/20 text-amber-100', dot: 'bg-amber-500' },
  { stroke: '#a855f7', tile: 'border-purple-400/60 bg-purple-500/20 text-purple-100', dot: 'bg-purple-500' },
  { stroke: '#ec4899', tile: 'border-pink-400/60 bg-pink-500/20 text-pink-100', dot: 'bg-pink-500' },
  { stroke: '#06b6d4', tile: 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100', dot: 'bg-cyan-500' },
];

const SIZE_OPTIONS = [
  { id: 'any', label: 'Random (3–6)' },
  { id: '3', label: '3×3' },
  { id: '4', label: '4×4' },
  { id: '5', label: '5×5' },
  { id: '6', label: '6×6' },
];

const FAQS = [
  {
    q: 'Are the Zip and Wend puzzles freshly generated every load?',
    a: 'Yes! Each visit generates one fresh, solvable random puzzle (3×3, 4×4, 5×5, or 6×6) using Warnsdorff Hamiltonian paths for Zip and D4-transformed serpentine word partitions for Wend — click New Random anytime for another board.',
  },
  {
    q: 'How do you play Zip Path?',
    a: 'Start at checkpoint 1 and drag (or tap) adjacent horizontal/vertical tiles until every square on the grid is covered and you reach the final checkpoint in strictly ascending numerical order.',
  },
  {
    q: 'How do you play Wend Word Path?',
    a: 'Swipe across connected letters horizontally or vertically and release to lock a hidden word ribbon (or tap letters and press Check). Fill every open letter tile with its distinct word path.',
  },
  {
    q: 'Are more levels and themes available on Android?',
    a: 'Yes! Both Zip (150+ puzzles with edge walls and haptics) and Wend (100+ handcrafted themed levels, Daily Challenge & Speed Rush) are free offline on Google Play.',
  },
];

function isAdjacent(a, b) {
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
}

function sameCoord(a, b) {
  return a && b && a[0] === b[0] && a[1] === b[1];
}

function sameCoordSet(pathA, pathB) {
  if (pathA.length !== pathB.length) return false;
  return pathA.every((pt) => pathB.some((b) => sameCoord(pt, b)));
}

/** Shared continuous SVG ribbon overlay calibrated to exact cell centers (gap-0 + inner padding grid). */
function BoardPathSvg({ rows, cols, ribbons }) {
  if (!ribbons || ribbons.length === 0) return null;
  return (
    <svg
      viewBox={`0 0 ${cols * 100} ${rows * 100}`}
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      aria-hidden="true"
    >
      {ribbons.map((rb, idx) => {
        if (!rb.coords || rb.coords.length < 2) return null;
        const pts = rb.coords.map(([r, c]) => `${c * 100 + 50},${r * 100 + 50}`).join(' ');
        return (
          <g key={rb.key || idx}>
            <polyline
              points={pts}
              fill="none"
              stroke={rb.color}
              strokeWidth={rb.glowWidth || 26}
              strokeOpacity={rb.glowOpacity ?? 0.25}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points={pts}
              fill="none"
              stroke={rb.color}
              strokeWidth={rb.lineWidth || 10}
              strokeOpacity={rb.lineOpacity ?? 0.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );
      })}
    </svg>
  );
}

export default function PuzzleArcadeTool() {
  usePageMeta({
    title: 'Zip & Wend Random Puzzle Arcade (3×3 to 6×6) | Solomon J',
    description:
      'Play fresh procedurally generated solvable 3×3 to 6×6 puzzles for Zip (one-stroke path) and Wend (word path grid) with glowing vector paths and zero ads.',
    path: '/tools/puzzle-arcade',
  });

  const [gameMode, setGameMode] = useState('zip'); // zip | wend
  const [gridSize, setGridSize] = useState('any'); // any | 3 | 4 | 5 | 6

  // Deterministic SSR seed on initial render -> immediately swapped on client mount for true randomness
  const [zipLevel, setZipLevel] = useState(() => generateZipPuzzle({ size: 4, seed: 202601 }));
  const [zipPath, setZipPath] = useState(() => [[
    zipLevel.checkpoints[0].r,
    zipLevel.checkpoints[0].c,
  ]]);
  const zipPathRef = useRef(zipPath);
  const setZipPathSync = (updater) => {
    const next = typeof updater === 'function' ? updater(zipPathRef.current) : updater;
    zipPathRef.current = next;
    setZipPath(next);
  };
  const [zipDragging, setZipDragging] = useState(false);
  const zipDraggingRef = useRef(false);
  const [zipSolved, setZipSolved] = useState(false);
  const [zipHintCoord, setZipHintCoord] = useState(null);
  const [zipStreak, setZipStreak] = useState(0);

  const [wendLevel, setWendLevel] = useState(() => generateWendPuzzle({ size: 4, seed: 202602 }));
  const [wendPath, setWendPath] = useState([]);
  const wendPathRef = useRef([]);
  const setWendPathSync = (updater) => {
    const next = typeof updater === 'function' ? updater(wendPathRef.current) : updater;
    wendPathRef.current = next;
    setWendPath(next);
  };
  const [wendDragging, setWendDragging] = useState(false);
  const [solvedWords, setSolvedWords] = useState({}); // word -> { path, colorIdx }
  const [wendError, setWendError] = useState('');
  const [hintCell, setHintCell] = useState(null);
  const [wendStreak, setWendStreak] = useState(0);

  const [seconds, setSeconds] = useState(0);

  // Generate 1 fresh random solvable puzzle per visit immediately after client hydration
  useEffect(() => {
    const freshZip = generateZipPuzzle({ size: 'any' });
    setZipLevel(freshZip);
    setZipPathSync([[freshZip.checkpoints[0].r, freshZip.checkpoints[0].c]]);
    setZipSolved(false);
    setZipHintCoord(null);

    const freshWend = generateWendPuzzle({ size: 'any' });
    setWendLevel(freshWend);
    setWendPathSync([]);
    setSolvedWords({});
    setHintCell(null);
    setSeconds(0);
  }, []);

  const wendWon = Object.keys(solvedWords).length === wendLevel.words.length;

  useEffect(() => {
    if ((gameMode === 'zip' && zipSolved) || (gameMode === 'wend' && wendWon)) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [gameMode, zipSolved, wendWon]);

  // --- GENERATORS ---
  const spawnRandomZip = (nextSize = gridSize) => {
    const next = generateZipPuzzle({ size: nextSize, prevSignature: zipLevel.signature });
    setZipLevel(next);
    setZipPathSync([[next.checkpoints[0].r, next.checkpoints[0].c]]);
    setZipSolved(false);
    setZipHintCoord(null);
    setSeconds(0);
  };

  const resetCurrentZip = () => {
    setZipPathSync([[zipLevel.checkpoints[0].r, zipLevel.checkpoints[0].c]]);
    setZipSolved(false);
    setZipHintCoord(null);
    setSeconds(0);
  };

  const spawnRandomWend = (nextSize = gridSize) => {
    const next = generateWendPuzzle({ size: nextSize, prevSignature: wendLevel.signature });
    setWendLevel(next);
    setWendPathSync([]);
    setSolvedWords({});
    setWendError('');
    setHintCell(null);
    setSeconds(0);
  };

  const resetCurrentWend = () => {
    setWendPathSync([]);
    setSolvedWords({});
    setWendError('');
    setHintCell(null);
    setSeconds(0);
  };

  const handleSizeChange = (nextSize) => {
    setGridSize(nextSize);
    if (gameMode === 'zip') {
      spawnRandomZip(nextSize);
    } else {
      spawnRandomWend(nextSize);
    }
  };

  // --- ZIP LOGIC ---
  const openCellsCount = zipLevel.rows * zipLevel.cols;

  const getHighestNextCheckpoint = (currentPath) => {
    let nextNum = 1;
    for (const cp of zipLevel.checkpoints) {
      if (currentPath.some((p) => p[0] === cp.r && p[1] === cp.c)) {
        if (cp.num === nextNum) nextNum += 1;
      }
    }
    return nextNum;
  };

  const reachedCheckpointCount = getHighestNextCheckpoint(zipPath) - 1;

  const tryStepZip = (r, c, isInitialClick = false) => {
    if (zipSolved) return;
    const curPath = zipPathRef.current;

    const existingIdx = curPath.findIndex((p) => p[0] === r && p[1] === c);
    if (existingIdx !== -1) {
      if (isInitialClick || existingIdx === curPath.length - 2) {
        setZipPathSync(curPath.slice(0, existingIdx + 1));
        setZipHintCoord(null);
      }
      return;
    }

    const head = curPath[curPath.length - 1];
    if (!isAdjacent(head, [r, c])) return;

    const cpAtTile = zipLevel.checkpoints.find((cp) => cp.r === r && cp.c === c);
    const nextExpected = getHighestNextCheckpoint(curPath);
    if (cpAtTile && cpAtTile.num !== nextExpected) {
      return;
    }

    const nextPath = [...curPath, [r, c]];
    setZipPathSync(nextPath);
    setZipHintCoord(null);

    const finalNum = zipLevel.checkpoints[zipLevel.checkpoints.length - 1].num;
    if (nextPath.length === openCellsCount && cpAtTile && cpAtTile.num === finalNum) {
      setZipSolved(true);
      setZipStreak((s) => s + 1);
    }
  };

  const handleHintZip = () => {
    if (zipSolved || !zipLevel.solutionPath?.length) return;
    const curPath = zipPathRef.current;
    let matchLen = 0;
    while (
      matchLen < curPath.length &&
      matchLen < zipLevel.solutionPath.length &&
      sameCoord(curPath[matchLen], zipLevel.solutionPath[matchLen])
    ) {
      matchLen++;
    }
    if (matchLen < curPath.length) {
      setZipPathSync(zipLevel.solutionPath.slice(0, Math.max(1, matchLen)));
    }
    const targetNext = zipLevel.solutionPath[Math.max(1, matchLen)];
    if (targetNext) {
      setZipHintCoord(targetNext);
    }
  };

  // --- WEND LOGIC ---
  const wendSwipeMovedRef = useRef(false);
  const wendDraggingRef = useRef(false);

  const lockedCellInfo = useMemo(() => {
    const map = new Map();
    Object.values(solvedWords).forEach(({ path, colorIdx }) => {
      path.forEach(([r, c]) => map.set(`${r},${c}`, colorIdx));
    });
    return map;
  }, [solvedWords]);

  const tryStepWend = (r, c, isInitialClick = false) => {
    if (wendWon || wendLevel.grid[r][c] === '#' || lockedCellInfo.has(`${r},${c}`)) return;
    const curPath = wendPathRef.current;

    const idxInPath = curPath.findIndex((p) => p[0] === r && p[1] === c);
    if (idxInPath !== -1) {
      if (isInitialClick) {
        setWendPathSync(curPath.slice(0, idxInPath + 1));
      } else if (idxInPath === curPath.length - 2) {
        setWendPathSync(curPath.slice(0, -1));
      }
      return;
    }

    if (curPath.length === 0) {
      setWendPathSync([[r, c]]);
      setWendError('');
      return;
    }

    const head = curPath[curPath.length - 1];
    if (isAdjacent(head, [r, c])) {
      wendSwipeMovedRef.current = true;
      setWendPathSync([...curPath, [r, c]]);
      setWendError('');
    }
  };

  const activeWord = wendPath.map(([r, c]) => wendLevel.grid[r][c]).join('');

  const handleSubmitWend = (candidatePath = wendPathRef.current) => {
    if (candidatePath.length < 3 || wendWon) return;
    const traced = candidatePath.map(([r, c]) => wendLevel.grid[r][c]).join('');

    const exactMatch = wendLevel.words.find(
      (w) =>
        w.word === traced &&
        !solvedWords[w.word] &&
        sameCoordSet(w.path, candidatePath)
    );

    if (exactMatch) {
      const nextCount = Object.keys(solvedWords).length + 1;
      const colorIdx = Object.keys(solvedWords).length % WORD_RIBBON_COLORS.length;
      setSolvedWords((prev) => ({
        ...prev,
        [exactMatch.word]: { path: candidatePath, colorIdx },
      }));
      setWendPathSync([]);
      setHintCell(null);
      setWendError('');
      if (nextCount === wendLevel.words.length) {
        setWendStreak((s) => s + 1);
      }
      return;
    }

    const alternateMatch = wendLevel.words.find((w) => w.word === traced && !solvedWords[w.word]);
    setWendError(
      alternateMatch
        ? `Found "${traced}" — trace its exact corridor so other words stay unblocked.`
        : `"${traced}" is not one of the hidden board words.`
    );
    setWendPathSync([]);
  };

  // Latest ref so global pointerup auto-submits traced Wend swipes cleanly
  const pointerReleaseRef = useRef(null);
  pointerReleaseRef.current = () => {
    zipDraggingRef.current = false;
    setZipDragging(false);
    if (wendDraggingRef.current) {
      wendDraggingRef.current = false;
      setWendDragging(false);
      const latest = wendPathRef.current;
      if (wendSwipeMovedRef.current && latest.length >= 3) {
        handleSubmitWend(latest);
      }
    }
  };

  useEffect(() => {
    const onUp = () => pointerReleaseRef.current?.();
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, []);

  // Touch + mouse hit-test helper for drag across desktop & mobile tiles (uses sync refs)
  const handleGridPointerMove = (e, stepFn) => {
    if ((gameMode === 'zip' && !zipDraggingRef.current) || (gameMode === 'wend' && !wendDraggingRef.current)) return;
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-cell]');
    if (!target) return;
    const [r, c] = target.dataset.cell.split(',').map(Number);
    if (Number.isInteger(r) && Number.isInteger(c)) {
      stepFn(r, c, false);
    }
  };

  const handleHintWend = () => {
    const remaining = wendLevel.words.find((w) => !solvedWords[w.word]);
    if (remaining) {
      setHintCell(remaining.path[0]);
    }
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const zipRibbons = useMemo(
    () =>
      zipPath.length >= 2
        ? [{ key: 'zip-active', coords: zipPath, color: '#a78bfa', lineWidth: 11, glowWidth: 26 }]
        : [],
    [zipPath]
  );

  const wendRibbons = useMemo(() => {
    const list = Object.entries(solvedWords).map(([word, info]) => ({
      key: `solved-${word}`,
      coords: info.path,
      color: WORD_RIBBON_COLORS[info.colorIdx].stroke,
      lineWidth: 11,
      glowWidth: 24,
      lineOpacity: 0.85,
      glowOpacity: 0.22,
    }));
    if (wendPath.length >= 2) {
      list.push({
        key: 'wend-active',
        coords: wendPath,
        color: '#f97316',
        lineWidth: 12,
        glowWidth: 28,
        lineOpacity: 0.95,
        glowOpacity: 0.35,
      });
    }
    return list;
  }, [solvedWords, wendPath]);

  const activeStreak = gameMode === 'zip' ? zipStreak : wendStreak;

  return (
    <ToolShell
      slug="/tools/puzzle-arcade"
      title="Zip Path & Wend Word Randomizer"
      subtitle="Play a fresh procedurally generated solvable puzzle (3×3 up to 6×6) every load — trace one-stroke circuits in Zip or swipe multi-color word corridors in Wend with zero ads."
      badge="RANDOM 3×3–6×6 · SOLVABLE EVERY LOAD · ZERO ADS"
      appId={gameMode === 'zip' ? 'zip' : 'wend'}
      appName={gameMode === 'zip' ? 'Zip Puzzle' : 'Wend Word Path'}
      appTagline={
        gameMode === 'zip'
          ? '150+ One-Stroke Grid Puzzles · Edge Walls & Haptics'
          : '100+ Handcrafted Word Levels · Speed Rush · Daily'
      }
      appPlayUrl={gameMode === 'zip' ? ZIP_PLAY_URL : WEND_PLAY_URL}
      secondaryAppId={gameMode === 'zip' ? 'wend' : 'zip'}
      secondaryAppName={gameMode === 'zip' ? 'Wend' : 'Zip'}
      faqs={FAQS}
    >
      <div className="space-y-6">
        {/* Game Mode, Size Pills, Streak & Timer */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-full border border-zinc-200 bg-zinc-100 p-1">
              {[
                { id: 'zip', label: 'Zip · Path' },
                { id: 'wend', label: 'Wend · Words' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setGameMode(tab.id);
                    setSeconds(0);
                  }}
                  className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                    gameMode === tab.id
                      ? 'bg-zinc-950 text-white shadow-2xs'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 p-1">
              {SIZE_OPTIONS.map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => handleSizeChange(sz.id)}
                  className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                    gridSize === sz.id
                      ? 'bg-zinc-950 text-white'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {sz.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 font-mono text-xs font-semibold text-amber-800">
              <Trophy className="h-3.5 w-3.5 text-amber-600" />
              <span>{activeStreak} Solved</span>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 font-mono text-xs font-semibold text-zinc-700">
              <Clock className="h-3.5 w-3.5 text-zinc-500" />
              <span>{formatTimer(seconds)}</span>
            </div>
          </div>
        </div>

        {/* ZIP MODE */}
        {gameMode === 'zip' && (
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
            {/* Board Stage */}
            <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-5 text-white sm:p-8 lg:col-span-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-[10.5px] font-semibold tracking-wider text-violet-300 uppercase">
                    {zipLevel.difficulty} · {zipPath.length} / {openCellsCount} CELLS
                  </span>
                  <h2 className="mt-0.5 font-heading text-xl font-bold">{zipLevel.title}</h2>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={zipSolved}
                    onClick={handleHintZip}
                    className="inline-flex items-center gap-1 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:border-amber-400/50 disabled:opacity-40"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span>Next Step</span>
                  </button>
                  <button
                    type="button"
                    disabled={zipPath.length <= 1 || zipSolved}
                    onClick={() => {
                      const cur = zipPathRef.current;
                      if (cur.length > 1) setZipPathSync(cur.slice(0, -1));
                      setZipHintCoord(null);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-zinc-500 disabled:opacity-40"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                    <span>Undo</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetCurrentZip}
                    className="inline-flex items-center gap-1 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-zinc-500"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => spawnRandomZip(gridSize)}
                    className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    <span>New Puzzle</span>
                  </button>
                </div>
              </div>

              {/* Interactive Grid with Glowing SVG Path Overlay */}
              <div
                className={`relative mx-auto touch-none select-none ${
                  zipLevel.cols === 3
                    ? 'max-w-[290px]'
                    : zipLevel.cols === 4
                    ? 'max-w-[340px]'
                    : zipLevel.cols === 5
                    ? 'max-w-[375px]'
                    : 'max-w-[400px]'
                }`}
              >
                <BoardPathSvg rows={zipLevel.rows} cols={zipLevel.cols} ribbons={zipRibbons} />
                <div
                  className="grid gap-0"
                  style={{ gridTemplateColumns: `repeat(${zipLevel.cols}, minmax(0, 1fr))` }}
                  onPointerMove={(e) => handleGridPointerMove(e, tryStepZip)}
                >
                  {Array.from({ length: zipLevel.rows }).map((_, r) =>
                    Array.from({ length: zipLevel.cols }).map((__, c) => {
                      const pathIdx = zipPath.findIndex((p) => p[0] === r && p[1] === c);
                      const inPath = pathIdx !== -1;
                      const isHead = pathIdx === zipPath.length - 1;
                      const cp = zipLevel.checkpoints.find((x) => x.r === r && x.c === c);
                      const isHint = zipHintCoord && sameCoord(zipHintCoord, [r, c]);

                      return (
                        <div key={`${r}-${c}`} className="aspect-square p-1 sm:p-1.5">
                          <button
                            type="button"
                            data-cell={`${r},${c}`}
                            onPointerDown={(e) => {
                              e.preventDefault();
                              zipDraggingRef.current = true;
                              setZipDragging(true);
                              tryStepZip(r, c, true);
                            }}
                            onPointerEnter={() => {
                              if (zipDraggingRef.current) tryStepZip(r, c, false);
                            }}
                            className={`relative flex h-full w-full items-center justify-center rounded-2xl border font-mono text-sm font-bold transition-all ${
                              inPath
                                ? isHead
                                  ? 'border-amber-400 bg-violet-600/80 text-white shadow-md shadow-violet-500/35'
                                  : 'border-violet-500/50 bg-violet-500/20 text-white'
                                : isHint
                                ? 'animate-pulse border-amber-400 bg-amber-500/20 text-amber-200'
                                : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-600'
                            }`}
                          >
                            {cp ? (
                              <span
                                className={`relative z-20 flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold ${
                                  inPath
                                    ? 'bg-white text-zinc-950 shadow-sm'
                                    : 'border border-zinc-700 bg-zinc-800 text-zinc-100'
                                }`}
                              >
                                {cp.num}
                              </span>
                            ) : (
                              inPath && (
                                <span className="relative z-20 h-2.5 w-2.5 rounded-full bg-violet-200" />
                              )
                            )}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {zipSolved && (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/15 px-4 py-3 text-emerald-200">
                  <span className="flex items-center gap-2 text-xs font-bold">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    Circuit Solved in {formatTimer(seconds)}!
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => spawnRandomZip(gridSize)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
                    >
                      <Shuffle className="h-3.5 w-3.5" />
                      <span>Next Random Puzzle</span>
                    </button>
                    <a
                      href={withPlayUtm(ZIP_PLAY_URL, 'zip_demo_complete', 'puzzle_arcade')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:border-emerald-300"
                    >
                      <span>150+ Levels App</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Right Controls: Checkpoints Progress & Rules */}
            <div className="space-y-5 lg:col-span-5">
              <div className="rounded-3xl border border-zinc-200 bg-white p-6">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-heading text-lg font-bold text-zinc-950">
                    Checkpoint Sequence
                  </h3>
                  <span className="font-mono text-xs font-semibold text-zinc-500">
                    {reachedCheckpointCount} / {zipLevel.checkpoints.length}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {zipLevel.checkpoints.map((cp) => {
                    const reached = cp.num <= reachedCheckpointCount;
                    return (
                      <div
                        key={cp.num}
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-full border font-mono text-xs font-bold transition-colors ${
                          reached
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            : 'border-zinc-200 bg-zinc-50 text-zinc-500'
                        }`}
                      >
                        {cp.num}
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className="h-full rounded-full bg-violet-600 transition-all duration-300"
                    style={{ width: `${Math.round((zipPath.length / openCellsCount) * 100)}%` }}
                  />
                </div>
                <p className="mt-2 font-mono text-[11px] text-zinc-500">
                  Grid filled: {Math.round((zipPath.length / openCellsCount) * 100)}% (
                  {zipLevel.rows}×{zipLevel.cols} random board)
                </p>
              </div>

              <div className="rounded-3xl border border-zinc-200 bg-zinc-50/70 p-6">
                <h3 className="font-heading text-lg font-bold text-zinc-950">How Zip Path Works</h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-600">
                  <li>
                    1. Start at checkpoint <strong>1</strong> and drag or tap adjacent horizontal / vertical tiles.
                  </li>
                  <li>
                    2. Pass through checkpoints <strong>2 → 3 → 4...</strong> strictly in numeric order.
                  </li>
                  <li>
                    3. Cover <strong>100% of squares</strong> cleanly when landing on the final checkpoint.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* WEND MODE */}
        {gameMode === 'wend' && (
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
            {/* Board Stage */}
            <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-5 text-white sm:p-8 lg:col-span-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-[10.5px] font-semibold tracking-wider text-orange-300 uppercase">
                    {wendLevel.difficulty} · {Object.keys(solvedWords).length} /{' '}
                    {wendLevel.words.length} WORDS
                  </span>
                  <h2 className="mt-0.5 font-heading text-xl font-bold">{wendLevel.title}</h2>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={wendWon}
                    onClick={handleHintWend}
                    className="inline-flex items-center gap-1 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:border-amber-400/50 disabled:opacity-40"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span>Spark Hint</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetCurrentWend}
                    className="inline-flex items-center gap-1 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-zinc-500"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => spawnRandomWend(gridSize)}
                    className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    <span>New Puzzle</span>
                  </button>
                </div>
              </div>

              {/* Active Traced Word Bar */}
              <div className="mx-auto mb-4 flex max-w-[390px] items-center justify-between gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/90 px-4 py-2.5">
                <span className="font-mono text-sm font-bold tracking-widest text-amber-300">
                  {activeWord || 'SWIPE OR TAP LETTERS'}
                </span>
                <div className="flex items-center gap-1.5">
                  {wendPath.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setWendPathSync([])}
                      className="rounded-full border border-zinc-700 px-2.5 py-1 text-[11px] font-semibold text-zinc-300 hover:border-zinc-500"
                    >
                      Clear
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={wendPath.length < 3 || wendWon}
                    onClick={() => handleSubmitWend(wendPathRef.current)}
                    className="rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-40"
                  >
                    Check
                  </button>
                </div>
              </div>

              {wendError && (
                <p className="mx-auto mb-3 max-w-[390px] text-center font-mono text-xs text-rose-300">
                  {wendError}
                </p>
              )}

              {/* Letter Grid with Multi-Color Word Ribbons */}
              <div
                className={`relative mx-auto touch-none select-none ${
                  wendLevel.cols === 3
                    ? 'max-w-[290px]'
                    : wendLevel.cols === 4
                    ? 'max-w-[340px]'
                    : wendLevel.cols === 5
                    ? 'max-w-[375px]'
                    : 'max-w-[400px]'
                }`}
              >
                <BoardPathSvg rows={wendLevel.rows} cols={wendLevel.cols} ribbons={wendRibbons} />
                <div
                  className="grid gap-0"
                  style={{ gridTemplateColumns: `repeat(${wendLevel.cols}, minmax(0, 1fr))` }}
                  onPointerMove={(e) => handleGridPointerMove(e, tryStepWend)}
                >
                  {wendLevel.grid.map((row, r) =>
                    row.map((letter, c) => {
                      const colorIdx = lockedCellInfo.get(`${r},${c}`);
                      const isLocked = colorIdx !== undefined;
                      const isSelected = wendPath.some((p) => p[0] === r && p[1] === c);
                      const isHint = hintCell && hintCell[0] === r && hintCell[1] === c;

                      if (letter === '#') {
                        return (
                          <div key={`${r}-${c}`} className="aspect-square p-1 sm:p-1.5">
                            <div className="h-full w-full rounded-2xl border border-zinc-800/60 bg-zinc-900/40" />
                          </div>
                        );
                      }

                      const lockedStyle = isLocked
                        ? WORD_RIBBON_COLORS[colorIdx].tile
                        : isSelected
                        ? 'border-orange-400 bg-orange-500/80 text-white shadow-md shadow-orange-500/35'
                        : isHint
                        ? 'animate-pulse border-amber-400 bg-amber-500/20 text-amber-200'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-100 hover:border-zinc-600';

                      return (
                        <div key={`${r}-${c}`} className="aspect-square p-1 sm:p-1.5">
                          <button
                            type="button"
                            data-cell={`${r},${c}`}
                            onPointerDown={(e) => {
                              e.preventDefault();
                              wendDraggingRef.current = true;
                              wendSwipeMovedRef.current = false;
                              setWendDragging(true);
                              tryStepWend(r, c, true);
                            }}
                            onPointerEnter={() => {
                              if (wendDraggingRef.current) tryStepWend(r, c, false);
                            }}
                            className={`relative flex h-full w-full items-center justify-center rounded-2xl border font-heading font-extrabold transition-all ${
                              wendLevel.cols >= 6 ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
                            } ${lockedStyle}`}
                          >
                            <span className="relative z-20">{letter}</span>
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {wendWon && (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/15 px-4 py-3 text-emerald-200">
                  <span className="flex items-center gap-2 text-xs font-bold">
                    <Sparkles className="h-4 w-4 text-emerald-400" />
                    Board Decrypted in {formatTimer(seconds)}!
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => spawnRandomWend(gridSize)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
                    >
                      <Shuffle className="h-3.5 w-3.5" />
                      <span>Next Random Puzzle</span>
                    </button>
                    <a
                      href={withPlayUtm(WEND_PLAY_URL, 'wend_demo_complete', 'puzzle_arcade')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:border-emerald-300"
                    >
                      <span>100+ Levels App</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Right Word Checklist & Rules */}
            <div className="space-y-5 lg:col-span-5">
              <div className="rounded-3xl border border-zinc-200 bg-white p-6">
                <h3 className="mb-3 font-heading text-lg font-bold text-zinc-950">
                  Target Words ({Object.keys(solvedWords).length}/{wendLevel.words.length})
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {wendLevel.words.map((w) => {
                    const solved = solvedWords[w.word];
                    const dotCls = solved ? WORD_RIBBON_COLORS[solved.colorIdx].dot : '';
                    return (
                      <div
                        key={w.word}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 font-mono text-xs font-bold ${
                          solved
                            ? 'border-zinc-300 bg-zinc-50 text-zinc-950'
                            : 'border-zinc-200 bg-zinc-50 text-zinc-500'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          {solved && <span className={`h-2.5 w-2.5 rounded-full ${dotCls}`} />}
                          <span>{solved ? w.word : `${w.word.length} LETTERS`}</span>
                        </span>
                        {solved && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl border border-zinc-200 bg-zinc-50/70 p-6">
                <h3 className="font-heading text-lg font-bold text-zinc-950">How Wend Word Path Works</h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-600">
                  <li>
                    1. Swipe continuously across orthogonally connected letters and <strong>release</strong> to lock a word automatically.
                  </li>
                  <li>
                    2. Or tap tiles one by one and press <strong>Check</strong> when spelled.
                  </li>
                  <li>
                    3. Partition every open tile into its unique non-overlapping colored word corridor.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolShell>
  );
}
