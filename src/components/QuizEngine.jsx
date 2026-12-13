import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Shuffle,
  ArrowRight,
  Lightbulb,
  BookOpen,
  Trophy,
  ArrowUpRight,
} from 'lucide-react';

function deterministicShuffle(items, seed) {
  if (!items || items.length === 0) return [];
  const copy = [...items];
  // Deterministic Fisher-Yates shuffle on seed > 0, original order on initial SSR seed = 0
  if (seed > 0) {
    let s = seed * 9301 + 49297;
    for (let i = copy.length - 1; i > 0; i--) {
      s = (s * 16807) % 2147483647;
      const j = s % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
  }
  return copy;
}

export function QuizRunner({
  questions = [],
  batchSize = 10,
  title = 'Practice Round',
  emptyText = 'No questions found for this selection.',
  labels = {
    questionOf: 'Question',
    score: 'Score',
    next: 'Next Question',
    finish: 'View Scorecard',
    correct: 'Correct!',
    wrong: 'Not quite — right answer highlighted above.',
    refLabel: 'Reference',
    doneTitle: 'Round Complete!',
    replay: 'Play Another Round',
  },
  playUrl,
  playLabel = 'Unlock Full Offline App on Google Play',
}) {
  const [seed, setSeed] = useState(0);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const deck = useMemo(() => {
    const shuffled = deterministicShuffle(questions, seed);
    return shuffled.slice(0, Math.min(batchSize, shuffled.length));
  }, [questions, batchSize, seed]);

  const current = deck[index];

  const resetRound = (nextSeed = seed + 1) => {
    setSeed(nextSeed);
    setIndex(0);
    setSelected(null);
    setScore(0);
    setStreak(0);
    setFinished(false);
  };

  if (deck.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-zinc-300 bg-zinc-50/70 p-10 text-center text-sm text-zinc-600">
        {emptyText}
      </div>
    );
  }

  if (finished) {
    const pct = Math.round((score / deck.length) * 100);
    return (
      <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-7 text-white sm:p-10">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/15 text-amber-300">
            <Trophy className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-heading text-2xl font-bold sm:text-3xl">{labels.doneTitle}</h2>
          <p className="mt-2 font-mono text-sm text-zinc-400">
            {score} / {deck.length} ({pct}% accuracy)
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => resetRound(seed + 1)}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{labels.replay}</span>
            </button>
            {playUrl && (
              <a
                href={playUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-xs font-semibold text-zinc-100 transition-colors hover:border-zinc-500"
              >
                <span>{playLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  const handleChoose = (optIdx) => {
    if (selected !== null) return;
    setSelected(optIdx);
    if (optIdx === current.ansIdx) {
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (index + 1 >= deck.length) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
    }
  };

  const letters = ['A', 'B', 'C', 'D'];
  const progress = Math.round(((index + 1) / deck.length) * 100);

  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-2xs sm:p-7">
      {/* Progress & Live Score Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="rounded-full bg-zinc-950 px-3 py-1 font-mono text-[11px] font-semibold text-white">
            {labels.questionOf} {index + 1} / {deck.length}
          </span>
          {current.badge && (
            <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 font-mono text-[11px] font-medium text-zinc-700">
              {current.badge}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          {streak > 1 && (
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-700">
              {streak} streak
            </span>
          )}
          <span className="font-semibold text-zinc-950">
            {labels.score}: {score}
          </span>
          <button
            type="button"
            onClick={() => resetRound(seed + 1)}
            title={labels.replay}
            className="rounded-full border border-zinc-200 p-1.5 text-zinc-500 hover:border-zinc-400 hover:text-zinc-950"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Slim progress track */}
      <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
        <div
          className="h-full rounded-full bg-zinc-950 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="mb-5">
        <p className="font-mono text-[10.5px] font-semibold tracking-wider text-zinc-400 uppercase">
          {title}
        </p>
        <h2 className="mt-1.5 font-heading text-lg leading-snug font-bold text-zinc-950 sm:text-xl">
          {current.q}
        </h2>
      </div>

      {/* Options */}
      <div
        className={`grid grid-cols-1 gap-3 ${
          current.options.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
        }`}
      >
        {current.options.map((opt, idx) => {
          const isPicked = selected === idx;
          const isRight = idx === current.ansIdx;
          let style =
            'border-zinc-200 bg-zinc-50/70 text-zinc-900 hover:border-zinc-400 hover:bg-white';
          if (selected !== null) {
            if (isRight) {
              style = 'border-emerald-500 bg-emerald-50 text-emerald-950';
            } else if (isPicked) {
              style = 'border-rose-400 bg-rose-50 text-rose-950';
            } else {
              style = 'border-zinc-200/70 bg-white text-zinc-400 opacity-75';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={selected !== null}
              onClick={() => handleChoose(idx)}
              className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-left text-sm font-medium transition-all ${style}`}
            >
              <span className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-current/20 bg-white/80 font-mono text-xs font-bold">
                  {letters[idx]}
                </span>
                <span className="leading-relaxed">{opt}</span>
              </span>

              {selected !== null && isRight && (
                <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-600" />
              )}
              {selected !== null && isPicked && !isRight && (
                <XCircle className="h-4.5 w-4.5 shrink-0 text-rose-600" />
              )}
            </button>
          );
        })}
      </div>

      {/* Answer Feedback & Advance */}
      {selected !== null && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3.5">
          <div className="space-y-0.5">
            <p
              className={`text-xs font-bold ${
                selected === current.ansIdx ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {selected === current.ansIdx ? labels.correct : labels.wrong}
            </p>
            {current.ref && (
              <p className="flex items-center gap-1.5 font-mono text-[11px] text-zinc-600">
                <BookOpen className="h-3.5 w-3.5 text-zinc-500" />
                <span>
                  {labels.refLabel}: {current.ref}
                </span>
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
          >
            <span>{index + 1 >= deck.length ? labels.finish : labels.next}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export function WhoAmIChallenge({
  items = [],
  labels = {
    badge: 'WHO AM I?',
    revealClue: 'Reveal Next Clue',
    cluesShown: 'Clues Revealed',
    next: 'Next Character',
    refLabel: 'Reference',
    shuffle: 'Shuffle Deck',
  },
}) {
  const [seed, setSeed] = useState(0);
  const [idx, setIdx] = useState(0);
  const [cluesRevealed, setCluesRevealed] = useState(1);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);

  const deck = useMemo(() => deterministicShuffle(items, seed), [items, seed]);

  if (deck.length === 0) return null;
  const item = deck[idx % deck.length];
  const visibleClues = item.clues.slice(0, cluesRevealed);

  const handlePick = (optIdx) => {
    if (picked !== null) return;
    setPicked(optIdx);
    setCluesRevealed(item.clues.length);
    if (optIdx === item.ansIdx) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    setIdx((i) => (i + 1) % deck.length);
    setCluesRevealed(1);
    setPicked(null);
  };

  const handleShuffle = () => {
    setSeed((s) => s + 1);
    setIdx(0);
    setCluesRevealed(1);
    setPicked(null);
    setScore(0);
  };

  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-2xs sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-zinc-950 px-3 py-1 font-mono text-[11px] font-semibold text-white">
            {labels.badge} · {(idx % deck.length) + 1} / {deck.length}
          </span>
          {item.topic && (
            <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 font-mono text-[11px] text-zinc-600">
              {item.topic}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5 font-mono text-xs">
          <span className="font-semibold text-zinc-700">Score: {score}</span>
          <button
            type="button"
            onClick={handleShuffle}
            title={labels.shuffle || 'Shuffle Deck'}
            className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-2.5 py-1 text-[11px] font-semibold text-zinc-600 hover:border-zinc-400 hover:text-zinc-950"
          >
            <Shuffle className="h-3 w-3" />
            <span>{labels.shuffle || 'Shuffle'}</span>
          </button>
        </div>
      </div>

      {/* Progressive Clue Stack */}
      <div className="space-y-2.5 rounded-2xl border border-zinc-800 bg-zinc-950 p-5 text-white">
        <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] text-zinc-400 uppercase">
          <span className="flex items-center gap-1.5 text-amber-300">
            <Lightbulb className="h-3.5 w-3.5" />
            {labels.cluesShown}: {cluesRevealed} / {item.clues.length}
          </span>

          {picked === null && cluesRevealed < item.clues.length && (
            <button
              type="button"
              onClick={() => setCluesRevealed((c) => Math.min(item.clues.length, c + 1))}
              className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 text-[11px] font-semibold text-zinc-200 transition-colors hover:border-amber-400/50 hover:text-white"
            >
              + {labels.revealClue}
            </button>
          )}
        </div>

        <ol className="space-y-2 pt-1">
          {visibleClues.map((clue, cIdx) => (
            <li
              key={cIdx}
              className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm leading-relaxed text-zinc-100"
            >
              <span className="font-mono text-xs font-bold text-amber-400">0{cIdx + 1}</span>
              <span>{clue}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Answer Choices */}
      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {item.options.map((opt, optIdx) => {
          const isRight = optIdx === item.ansIdx;
          const isChosen = picked === optIdx;
          let cls = 'border-zinc-200 bg-zinc-50/70 text-zinc-900 hover:border-zinc-400 hover:bg-white';
          if (picked !== null) {
            if (isRight) cls = 'border-emerald-500 bg-emerald-50 text-emerald-950';
            else if (isChosen) cls = 'border-rose-400 bg-rose-50 text-rose-950';
            else cls = 'border-zinc-200/60 bg-white text-zinc-400';
          }
          return (
            <button
              key={opt}
              type="button"
              disabled={picked !== null}
              onClick={() => handlePick(optIdx)}
              className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition-all ${cls}`}
            >
              <span>{opt}</span>
              {picked !== null && isRight && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
              {picked !== null && isChosen && !isRight && <XCircle className="h-4 w-4 text-rose-600" />}
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3">
          <div className="text-xs font-semibold text-zinc-700">
            <span className="text-zinc-950">{item.answer}</span>
            {item.ref && (
              <span className="ml-2 font-mono text-zinc-500">
                ({labels.refLabel}: {item.ref})
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
          >
            <span>{labels.next}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
