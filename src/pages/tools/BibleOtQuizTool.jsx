import React, { useState, useMemo } from 'react';
import ToolShell from '../../components/ToolShell';
import { QuizRunner, WhoAmIChallenge } from '../../components/QuizEngine';
import { usePageMeta } from '../../hooks/usePageMeta';
import { withPlayUtm } from '../../config/site';
import sampleData from '../../data/bibleOtQuizSample.json';

const BOOK_GROUPS = [
  { id: 'ALL', labelEn: 'All OT Books', labelTa: 'அனைத்தும்' },
  { id: 'Genesis', labelEn: 'Genesis', labelTa: 'ஆதியாகமம்' },
  { id: 'Exodus', labelEn: 'Exodus', labelTa: 'யாத்திராகமம்' },
  { id: 'Samuel', labelEn: 'Samuel', labelTa: 'சாமுவேல்' },
  { id: 'Kings', labelEn: 'Kings', labelTa: 'இராஜாக்கள்' },
  { id: 'Psalm', labelEn: 'Psalms', labelTa: 'சங்கீதம்' },
  { id: 'Daniel', labelEn: 'Daniel & Jonah', labelTa: 'தானியேல் / யோனா' },
];

const WHOAMI_FILTERS = [
  { id: 'ALL', labelEn: 'All (100)', labelTa: 'அனைத்தும் (100)' },
  { id: 'person', labelEn: 'People (85)', labelTa: 'நபர்கள் (85)' },
  { id: 'other', labelEn: 'Places & Items (15)', labelTa: 'இடங்கள் & பொருட்கள் (15)' },
];

const KIND_LABELS = {
  person: { en: 'Person', ta: 'நபர்' },
  place: { en: 'Place', ta: 'இடம்' },
  object: { en: 'Object', ta: 'பொருள்' },
  event: { en: 'Event', ta: 'நிகழ்வு' },
};

const ROUND_OPTIONS = ['ALL', '50', '25', '10'];

const FAQS = [
  {
    q: 'Are scripture verse references included with every question?',
    a: 'Yes — every Old Testament question displays the exact Bible verse citation (e.g. Genesis 1:21) immediately after you pick an answer so Sunday schools and youth groups can verify together.',
  },
  {
    q: 'Can I switch between English and தமிழ் seamlessly?',
    a: 'Yes. Tap English or தமிழ் above to toggle all 100 quiz questions, 100 Who Am I clue rounds, answer choices, and verse citations live.',
  },
  {
    q: 'How many total questions are inside Bible OT Quiz on Android?',
    a: 'This web demo curates 100 bilingual OT trivia questions and 100 Who Am I character clues. The full Android app packs 1,300+ Old Testament questions plus Word Scramble and Connections mini-games.',
  },
];

const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.solomonj.biblequiz';

export default function BibleOtQuizTool() {
  usePageMeta({
    title: 'Old Testament Bible Quiz & Who Am I? (200 Bilingual Qs) | Solomon J',
    description:
      'Play 100 bilingual English & தமிழ் Old Testament Bible trivia questions and 100 Who Am I character clues with verse references across Genesis, Exodus, Samuel, Kings, Psalms & Prophets.',
    path: '/tools/bible-ot-quiz',
  });

  const [lang, setLang] = useState('en'); // en | ta
  const [mode, setMode] = useState('trivia'); // trivia | whoami
  const [bookFilter, setBookFilter] = useState('ALL');
  const [roundLimit, setRoundLimit] = useState('ALL');
  const [whoKind, setWhoKind] = useState('ALL');

  const quizQuestions = useMemo(() => {
    const filtered = sampleData.questions.filter((q) => {
      if (bookFilter === 'ALL') return true;
      if (bookFilter === 'Daniel') return q.bookGroup === 'Daniel' || q.bookGroup === 'Jonah';
      return q.bookGroup === bookFilter;
    });
    return filtered.map((q) => {
      const pack = lang === 'ta' ? q.ta : q.en;
      return {
        id: q.id,
        badge: q.bookGroup,
        q: pack.q,
        options: pack.options,
        ansIdx: q.ansIdx,
        ref: pack.ref,
      };
    });
  }, [lang, bookFilter]);

  const effectiveBatchSize =
    roundLimit === 'ALL'
      ? quizQuestions.length
      : Math.min(Number(roundLimit), quizQuestions.length);

  const whoAmIItems = useMemo(() => {
    const filtered = sampleData.whoami.filter((item) => {
      if (whoKind === 'ALL') return true;
      if (whoKind === 'person') return item.kind === 'person';
      return item.kind !== 'person';
    });
    return filtered.map((item) => {
      const pack = lang === 'ta' ? item.ta : item.en;
      const kindInfo = KIND_LABELS[item.kind] || KIND_LABELS.person;
      return {
        id: item.id,
        topic: lang === 'ta' ? kindInfo.ta : kindInfo.en,
        clues: pack.clues,
        options: pack.options,
        ansIdx: item.ansIdx,
        answer: pack.answer,
        ref: pack.ref,
      };
    });
  }, [lang, whoKind]);

  return (
    <ToolShell
      slug="/tools/bible-ot-quiz"
      title="Old Testament Trivia & Who Am I?"
      subtitle="Test your Old Testament knowledge with 100 verified verse-referenced trivia questions or solve 100 Biblical Who Am I clues — available live in English and தமிழ்."
      badge="ENGLISH & தமிழ் · 100 + 100 QUESTIONS · VERIFIED REFS"
      appId="bible-ot-quiz"
      appName="Bible OT Quiz"
      appTagline="1,300+ Bilingual OT Questions · Scramble · Offline"
      appPlayUrl={PLAY_URL}
      faqs={FAQS}
    >
      <div className="space-y-6">
        {/* Top Mode & Language Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-full border border-zinc-200 bg-zinc-100 p-1">
            <button
              type="button"
              onClick={() => setMode('trivia')}
              className={`whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition-all sm:px-4 sm:text-sm ${
                mode === 'trivia'
                  ? 'bg-zinc-950 text-white shadow-2xs'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              {lang === 'ta' ? (
                <>
                  வேதாகம வினாடி <span className="hidden sm:inline">(OT)</span> · {sampleData.questions.length}
                </>
              ) : (
                <>
                  OT Trivia <span className="hidden sm:inline">Challenge</span> · {sampleData.questions.length}
                </>
              )}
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
              {lang === 'ta' ? (
                <>
                  நான் யார்? · {sampleData.whoami.length}
                </>
              ) : (
                <>
                  Who Am I? <span className="hidden sm:inline">Clues</span> · {sampleData.whoami.length}
                </>
              )}
            </button>
          </div>

          <div className="inline-flex items-center rounded-full border border-zinc-200 bg-white p-1">
            {[
              { id: 'en', label: 'English' },
              { id: 'ta', label: 'தமிழ்' },
            ].map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLang(l.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  lang === l.id
                    ? 'bg-zinc-950 text-white'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {mode === 'trivia' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {BOOK_GROUPS.map((bg) => {
                  const active = bookFilter === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => setBookFilter(bg.id)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-zinc-950 bg-zinc-950 text-white'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                      }`}
                    >
                      {lang === 'ta' ? bg.labelTa : bg.labelEn}
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 p-1">
                {ROUND_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setRoundLimit(opt)}
                    className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                      roundLimit === opt
                        ? 'bg-zinc-950 text-white'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    {opt === 'ALL'
                      ? `${lang === 'ta' ? 'அனைத்தும்' : 'All'} (${quizQuestions.length})`
                      : `${opt} Qs`}
                  </button>
                ))}
              </div>
            </div>

            <QuizRunner
              key={`${lang}-${bookFilter}-${roundLimit}`}
              questions={quizQuestions}
              batchSize={effectiveBatchSize}
              title={
                lang === 'ta' ? 'பழைய ஏற்பாடு வினாடி வினா' : 'Old Testament Practice'
              }
              labels={
                lang === 'ta'
                  ? {
                      questionOf: 'கேள்வி',
                      score: 'மதிப்பெண்',
                      next: 'அடுத்த கேள்வி',
                      finish: 'முடிவைப் பார்',
                      correct: 'சரியான பதில்!',
                      wrong: 'தவறான பதில் — சரியான விடை மேலே உள்ளது.',
                      refLabel: 'வேத ஆதாரம்',
                      doneTitle: 'சுற்று முடிந்தது!',
                      replay: 'புதிய வரிசை / மீண்டும்',
                    }
                  : {
                      questionOf: 'Question',
                      score: 'Score',
                      next: 'Next Question',
                      finish: 'View Scorecard',
                      correct: 'Correct answer!',
                      wrong: 'Not quite — correct answer highlighted above.',
                      refLabel: 'Scripture Reference',
                      doneTitle: 'Round Complete!',
                      replay: 'Shuffle & Replay',
                    }
              }
              playUrl={withPlayUtm(PLAY_URL, 'bible_quiz_finish', 'web_tool')}
              playLabel={
                lang === 'ta'
                  ? 'முழு செயலியை Google Play-இல் பதிவிறக்கவும்'
                  : 'Play All 1,300+ OT Questions on Android'
              }
            />
          </div>
        )}

        {mode === 'whoami' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-1.5">
              {WHOAMI_FILTERS.map((f) => {
                const active = whoKind === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setWhoKind(f.id)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-zinc-950 bg-zinc-950 text-white'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                    }`}
                  >
                    {lang === 'ta' ? f.labelTa : f.labelEn}
                  </button>
                );
              })}
            </div>

            <WhoAmIChallenge
              key={`whoami-${lang}-${whoKind}`}
              items={whoAmIItems}
              labels={
                lang === 'ta'
                  ? {
                      badge: 'நான் யார்?',
                      revealClue: 'அடுத்த குறிப்பு',
                      cluesShown: 'குறிப்புகள்',
                      next: 'அடுத்த நபர் / குறிப்பு',
                      refLabel: 'ஆதாரம்',
                      shuffle: 'வரிசை மாற்று',
                    }
                  : {
                      badge: 'WHO AM I?',
                      revealClue: 'Reveal Next Clue',
                      cluesShown: 'Clues Revealed',
                      next: 'Next Challenge',
                      refLabel: 'Scripture',
                      shuffle: 'Shuffle',
                    }
              }
            />
          </div>
        )}
      </div>
    </ToolShell>
  );
}
