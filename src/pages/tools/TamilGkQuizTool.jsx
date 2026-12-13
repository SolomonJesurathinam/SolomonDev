import React, { useState, useMemo } from 'react';
import ToolShell from '../../components/ToolShell';
import { QuizRunner, WhoAmIChallenge } from '../../components/QuizEngine';
import { usePageMeta } from '../../hooks/usePageMeta';
import { withPlayUtm } from '../../config/site';
import sampleData from '../../data/tamilQuizSample.json';

const TOPIC_FILTERS = [
  { id: 'ALL', label: 'அனைத்தும் (All)' },
  { id: 'அறிவியல்', label: 'அறிவியல்' },
  { id: 'தமிழ் இலக்கியம்', label: 'தமிழ் இலக்கியம்' },
  { id: 'வரலாறு', label: 'வரலாறு' },
  { id: 'புவியியல்', label: 'புவியியல்' },
  { id: 'இந்திய அரசியல்', label: 'இந்திய அரசியல்' },
  { id: 'பொது அறிவு', label: 'பொது அறிவு' },
];

const WHOAMI_FILTERS = [
  { id: 'ALL', label: 'அனைத்தும் (All)' },
  { id: 'தமிழ் இலக்கியம்', label: 'தமிழ் இலக்கியம்' },
  { id: 'வரலாறு', label: 'வரலாறு' },
  { id: 'அறிவியல்', label: 'அறிவியல்' },
  { id: 'தமிழ்நாடு', label: 'தமிழ்நாடு' },
];

const ROUND_OPTIONS = [
  { id: 'ALL', label: 'All' },
  { id: '50', label: '50 Qs' },
  { id: '25', label: '25 Qs' },
  { id: '10', label: '10 Qs' },
];

const FAQS = [
  {
    q: 'Are more Tamil Quiz questions available inside the Android app?',
    a: 'Yes — this web tool offers 100 Tamil GK MCQs across 6 TNPSC subjects plus 100 நான் யார்? clue rounds. The full Android app includes 44 progressive difficulty levels, 2,200+ GK questions, Thirukkural, Word Scramble, and offline arcade modes.',
  },
  {
    q: 'Can students prepare for TNPSC & competitive exams offline?',
    a: 'Yes. Tamil Quiz (GK) stores its entire question bank and study packs locally on your Android phone with zero mandatory login.',
  },
  {
    q: 'Does this browser practice quiz store or track my answers?',
    a: 'No. Scores and quiz progress run strictly inside your browser tab memory and reset automatically whenever you leave or refresh.',
  },
];

const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.solomonj.tamilquiz';

export default function TamilGkQuizTool() {
  usePageMeta({
    title: 'Free Tamil GK Practice Quiz & நான் யார்? (200 Questions) | Solomon J',
    description:
      'Practice 100 Tamil General Knowledge (பொது அறிவு) MCQs across TNPSC Science, History, Polity & Tamil Literature plus 100 interactive நான் யார்? (Who Am I) clues online.',
    path: '/tools/tamil-gk-quiz',
  });

  const [mode, setMode] = useState('gk'); // gk | whoami
  const [topic, setTopic] = useState('ALL');
  const [roundLimit, setRoundLimit] = useState('ALL');
  const [whoTopic, setWhoTopic] = useState('ALL');

  const filteredQuestions = useMemo(() => {
    const raw =
      topic === 'ALL'
        ? sampleData.questions
        : sampleData.questions.filter((q) => q.topicTa === topic);
    return raw.map((q) => ({
      id: q.id,
      badge: q.topicTa,
      q: q.q,
      options: q.options,
      ansIdx: q.ansIdx,
    }));
  }, [topic]);

  const effectiveBatchSize =
    roundLimit === 'ALL'
      ? filteredQuestions.length
      : Math.min(Number(roundLimit), filteredQuestions.length);

  const filteredWhoAmI = useMemo(() => {
    if (whoTopic === 'ALL') return sampleData.whoami;
    return sampleData.whoami.filter((item) => item.topic === whoTopic);
  }, [whoTopic]);

  return (
    <ToolShell
      slug="/tools/tamil-gk-quiz"
      title="Tamil GK Practice Quiz & நான் யார்?"
      subtitle="Practice 100 curated Tamil general knowledge questions across 6 TNPSC subjects or solve 100 நான் யார்? (Who Am I) clue rounds right in your browser."
      badge="TAMIL GK · 100 + 100 QUESTIONS · ZERO LOGIN"
      appId="tamil-quiz"
      appName="Tamil Quiz (GK)"
      appTagline="44 Levels · 2,200+ GK Qs · 1,330 Thirukkural Offline"
      appPlayUrl={PLAY_URL}
      faqs={FAQS}
    >
      <div className="space-y-6">
        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-full border border-zinc-200 bg-zinc-100 p-1">
            <button
              type="button"
              onClick={() => setMode('gk')}
              className={`whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition-all sm:px-4 sm:text-sm ${
                mode === 'gk'
                  ? 'bg-zinc-950 text-white shadow-2xs'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              பொது அறிவு <span className="hidden sm:inline">(GK)</span> · {sampleData.questions.length}
            </button>
            <button
              type="button"
              onClick={() => setMode('whoami')}
              className={`whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition-all sm:px-4 sm:text-sm ${
                mode === 'whoami'
                  ? 'bg-zinc-950 text-white shadow-2xs'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              நான் யார்? <span className="hidden sm:inline">(Who Am I)</span> · {sampleData.whoami.length}
            </button>
          </div>

          <span className="font-mono text-xs text-zinc-500">
            100 GK + 100 Who Am I · Full 44 levels in Android app
          </span>
        </div>

        {/* Mode 1: GK Quiz */}
        {mode === 'gk' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {TOPIC_FILTERS.map((t) => {
                  const active = topic === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTopic(t.id)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-zinc-950 bg-zinc-950 text-white'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 p-1">
                {ROUND_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRoundLimit(opt.id)}
                    className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                      roundLimit === opt.id
                        ? 'bg-zinc-950 text-white'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    {opt.id === 'ALL' ? `All (${filteredQuestions.length})` : opt.label}
                  </button>
                ))}
              </div>
            </div>

            <QuizRunner
              key={`${topic}-${roundLimit}`}
              questions={filteredQuestions}
              batchSize={effectiveBatchSize}
              title={
                TOPIC_FILTERS.find((t) => t.id === topic)?.label || 'தமிழ் பொது அறிவு'
              }
              labels={{
                questionOf: 'கேள்வி',
                score: 'மதிப்பெண்',
                next: 'அடுத்த கேள்வி',
                finish: 'முடிவைப் பார்',
                correct: 'மிகச் சரி! சரியான விடை.',
                wrong: 'தவறு — சரியான விடை பச்சையில் காட்டப்பட்டுள்ளது.',
                refLabel: 'குறிப்பு',
                doneTitle: 'பயிற்சி சுற்று நிறைவு!',
                replay: 'புதிய வரிசை / மீண்டும்',
              }}
              playUrl={withPlayUtm(PLAY_URL, 'tamil_quiz_finish', 'web_tool')}
              playLabel="Unlock All 44 Levels in Tamil Quiz App"
            />
          </div>
        )}

        {/* Mode 2: Who Am I Tamil */}
        {mode === 'whoami' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-1.5">
              {WHOAMI_FILTERS.map((t) => {
                const active = whoTopic === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setWhoTopic(t.id)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-zinc-950 bg-zinc-950 text-white'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <WhoAmIChallenge
              key={whoTopic}
              items={filteredWhoAmI}
              labels={{
                badge: 'நான் யார்?',
                revealClue: 'அடுத்த குறிப்பு',
                cluesShown: 'காட்டப்பட்ட குறிப்புகள்',
                next: 'அடுத்த நபர் / பொருள்',
                refLabel: 'பிரிவு',
                shuffle: 'வரிசை மாற்று',
              }}
            />
          </div>
        )}
      </div>
    </ToolShell>
  );
}
