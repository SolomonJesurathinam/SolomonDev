// Crisp vector brand emblems & compact UI artwork for every browser tool.

export default function ToolVisualArt({ type, compact = false }) {
  const heightCls = compact ? 'h-24' : 'h-36';
  const iconSize = compact ? 'h-11 w-11' : 'h-14 w-14';
  const gapCls = compact ? 'gap-3' : 'gap-3.5';

  if (type === 'ipynb') {
    return (
      <div className={`relative flex ${heightCls} w-full items-center justify-between overflow-hidden border-b border-zinc-800 bg-[#0d1017] px-5`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -left-8 h-32 w-32 rounded-full bg-[#F37626]/25 blur-2xl"
        />
        <div className={`relative z-10 flex items-center ${gapCls}`}>
          <svg viewBox="0 0 64 64" className={`${iconSize} shrink-0 drop-shadow-md`} aria-hidden="true">
            <circle cx="32" cy="32" r="28" fill="#18181b" stroke="#27272a" strokeWidth="1.5" />
            <ellipse cx="32" cy="32" rx="22" ry="8.5" transform="rotate(-22 32 32)" fill="none" stroke="#F37626" strokeWidth="4" />
            <ellipse cx="32" cy="32" rx="22" ry="8.5" transform="rotate(24 32 32)" fill="none" stroke="#F37626" strokeWidth="3.5" opacity="0.88" />
            <circle cx="32" cy="32" r="9.5" fill="#F37626" />
            <circle cx="49" cy="14" r="3.4" fill="#94a3b8" />
            <circle cx="15" cy="16" r="2.8" fill="#64748b" />
            <circle cx="17" cy="50" r="3.8" fill="#cbd5e1" />
          </svg>
          <div>
            <div className="font-mono text-[9.5px] font-semibold tracking-wider text-orange-400 uppercase">
              .IPYNB → .PY / .MD
            </div>
            <div className="font-heading text-sm font-bold text-white">Jupyter Notebook</div>
            {!compact && (
              <div className="mt-1 flex gap-1">
                <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[9px] text-zinc-300">LaTeX</span>
                <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[9px] text-orange-300">Strip</span>
              </div>
            )}
          </div>
        </div>

        <div className={`relative z-10 hidden ${compact ? 'h-14 w-18 p-1.5' : 'h-20 w-24 p-2'} shrink-0 flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/90 sm:flex`}>
          <div className="font-mono text-[7.5px] text-zinc-400">In [1]: plot()</div>
          <div className="flex items-end gap-1 pt-0.5">
            <span className="h-3.5 w-2.5 rounded-t bg-blue-500" />
            <span className="h-7 w-2.5 rounded-t bg-orange-500" />
            <span className="h-5 w-2.5 rounded-t bg-emerald-500" />
            <span className="h-8 w-2.5 rounded-t bg-violet-500" />
            <span className="h-4.5 w-2.5 rounded-t bg-amber-400" />
          </div>
        </div>
      </div>
    );
  }

  if (type === 'emi') {
    return (
      <div className={`relative flex ${heightCls} w-full items-center justify-between overflow-hidden border-b border-zinc-800 bg-[#0b1312] px-5`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -left-8 h-32 w-32 rounded-full bg-emerald-500/25 blur-2xl"
        />
        <div className={`relative z-10 flex items-center ${gapCls}`}>
          <svg viewBox="0 0 64 64" className={`${iconSize} shrink-0`} aria-hidden="true">
            <circle cx="32" cy="32" r="28" fill="#111c1a" stroke="#1f2937" strokeWidth="1.5" />
            <circle cx="32" cy="32" r="17" fill="none" stroke="#f97316" strokeWidth="7" />
            <circle cx="32" cy="32" r="17" fill="none" stroke="#10b981" strokeWidth="7" strokeDasharray="64 107" transform="rotate(-90 32 32)" />
            <text x="32" y="36" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700" fontFamily="monospace">
              %
            </text>
          </svg>
          <div>
            <div className="whitespace-nowrap font-mono text-[9.5px] font-semibold tracking-wider text-emerald-400 uppercase">
              INR · USD · EUR · GBP
            </div>
            <div className="font-heading text-sm font-bold text-white">Loan &amp; Amortization</div>
            {!compact && (
              <div className="mt-1 flex gap-1">
                <span className="rounded bg-emerald-950/90 px-1.5 py-0.5 font-mono text-[9px] text-emerald-300">Compare</span>
                <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[9px] text-zinc-300">CSV</span>
              </div>
            )}
          </div>
        </div>

        <div className={`relative z-10 hidden ${compact ? 'h-14 w-20 p-1.5' : 'h-20 w-24 p-2'} shrink-0 flex-col justify-center gap-1 rounded-xl border border-emerald-900/50 bg-zinc-900/90 sm:flex`}>
          <div className="h-1.5 w-12 rounded-full bg-emerald-500" />
          <div className="h-1.5 w-8 rounded-full bg-orange-500" />
          <div className="h-1.5 w-14 rounded-full bg-sky-500" />
          <div className="font-mono text-[7.5px] text-emerald-300">Prepay -34m</div>
        </div>
      </div>
    );
  }

  if (type === 'pdf') {
    return (
      <div className={`relative flex ${heightCls} w-full items-center justify-between overflow-hidden border-b border-zinc-800 bg-[#140c0f] px-5`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -left-8 h-32 w-32 rounded-full bg-rose-500/25 blur-2xl"
        />
        <div className={`relative z-10 flex items-center ${gapCls}`}>
          <svg viewBox="0 0 64 64" className={`${iconSize} shrink-0 drop-shadow-md`} aria-hidden="true">
            <rect x="10" y="6" width="36" height="46" rx="6" fill="#27272a" stroke="#3f3f46" strokeWidth="1.5" />
            <rect x="16" y="10" width="38" height="48" rx="6" fill="#ffffff" />
            <path d="M40 10 L54 24 H44 C41.8 24 40 22.2 40 20 Z" fill="#e4e4e7" />
            <rect x="12" y="28" width="36" height="15" rx="4" fill="#dc2626" />
            <text x="30" y="39" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800" fontFamily="sans-serif">
              PDF
            </text>
            <rect x="22" y="18" width="14" height="2.5" rx="1.2" fill="#cbd5e1" />
            <rect x="22" y="48" width="24" height="2.5" rx="1.2" fill="#cbd5e1" />
          </svg>
          <div>
            <div className="font-mono text-[9.5px] font-semibold tracking-wider text-rose-400 uppercase">
              MERGE · SPLIT · IMG→PDF
            </div>
            <div className="font-heading text-sm font-bold text-white">Local PDF Engine</div>
            {!compact && (
              <div className="mt-1 flex gap-1">
                <span className="rounded bg-rose-950/90 px-1.5 py-0.5 font-mono text-[9px] text-rose-300">A4</span>
                <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[9px] text-zinc-300">0 Upload</span>
              </div>
            )}
          </div>
        </div>

        <div className={`relative z-10 hidden ${compact ? 'h-14 w-20 p-1.5' : 'h-20 w-24 p-2'} shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-rose-900/40 bg-zinc-900/90 sm:flex`}>
          <div className="flex items-center gap-1">
            <span className="h-5 w-3.5 rounded bg-white/90" />
            <span className="font-mono text-[9px] font-bold text-rose-400">+</span>
            <span className="h-5 w-3.5 rounded bg-rose-500/80" />
          </div>
          <div className="font-mono text-[7.5px] text-zinc-300">Merge 100%</div>
        </div>
      </div>
    );
  }

  if (type === 'grid') {
    return (
      <div className={`relative flex ${heightCls} w-full items-center justify-between overflow-hidden border-b border-zinc-800 bg-[#0b111c] px-5`}>
        <div aria-hidden="true" className="pointer-events-none absolute -top-10 -left-8 h-32 w-32 rounded-full bg-indigo-500/25 blur-2xl" />
        <div className={`relative z-10 flex items-center ${gapCls}`}>
          <svg viewBox="0 0 64 64" className={`${iconSize} shrink-0 drop-shadow-md`} aria-hidden="true">
            <rect x="6" y="6" width="52" height="52" rx="12" fill="#172033" stroke="#334155" strokeWidth="1.5" />
            <rect x="13" y="13" width="17" height="17" rx="4" fill="#6366f1" />
            <rect x="34" y="13" width="17" height="17" rx="4" fill="#3b82f6" opacity="0.85" />
            <rect x="13" y="34" width="17" height="17" rx="4" fill="#10b981" opacity="0.85" />
            <rect x="34" y="34" width="17" height="17" rx="4" fill="#334155" />
          </svg>
          <div>
            <div className="font-mono text-[9.5px] font-semibold tracking-wider text-indigo-300 uppercase">
              FOCUS · MATRIX · CSV
            </div>
            <div className="font-heading text-sm font-bold text-white">OneGrid Workspace</div>
          </div>
        </div>

        <div className="relative z-10 hidden h-14 w-20 shrink-0 flex-col justify-center gap-1 rounded-xl border border-indigo-900/40 bg-zinc-900/90 p-1.5 font-mono text-[8px] sm:flex">
          <div className="flex items-center justify-between text-indigo-300">
            <span>Q1</span>
            <span>25:00</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
            <div className="h-full w-2/3 bg-indigo-500" />
          </div>
          <div className="text-[7px] text-emerald-400">Sheets Ready</div>
        </div>
      </div>
    );
  }

  if (type === 'tamil-quiz') {
    return (
      <div className={`relative flex ${heightCls} w-full items-center justify-between overflow-hidden border-b border-zinc-800 bg-[#0c1614] px-5`}>
        <div aria-hidden="true" className="pointer-events-none absolute -top-10 -left-8 h-32 w-32 rounded-full bg-teal-500/25 blur-2xl" />
        <div className={`relative z-10 flex items-center ${gapCls}`}>
          <svg viewBox="0 0 64 64" className={`${iconSize} shrink-0 drop-shadow-md`} aria-hidden="true">
            <rect x="6" y="6" width="52" height="52" rx="14" fill="#122723" stroke="#1f4940" strokeWidth="1.5" />
            <text x="32" y="40" textAnchor="middle" fill="#34d399" fontSize="24" fontWeight="800">
              த
            </text>
          </svg>
          <div>
            <div className="font-mono text-[9.5px] font-semibold tracking-wider text-emerald-400 uppercase">
              TNPSC GK · நான் யார்?
            </div>
            <div className="font-heading text-sm font-bold text-white">Tamil GK Practice</div>
          </div>
        </div>

        <div className="relative z-10 hidden h-14 w-24 shrink-0 flex-col justify-center gap-1 rounded-xl border border-emerald-900/50 bg-zinc-900/90 p-1.5 font-mono text-[7.5px] sm:flex">
          <div className="text-emerald-300">✓ விடை சரி</div>
          <div className="text-zinc-400">100 GK + 100 Clues</div>
        </div>
      </div>
    );
  }

  if (type === 'bible-quiz') {
    return (
      <div className={`relative flex ${heightCls} w-full items-center justify-between overflow-hidden border-b border-zinc-800 bg-[#171209] px-5`}>
        <div aria-hidden="true" className="pointer-events-none absolute -top-10 -left-8 h-32 w-32 rounded-full bg-amber-500/25 blur-2xl" />
        <div className={`relative z-10 flex items-center ${gapCls}`}>
          <svg viewBox="0 0 64 64" className={`${iconSize} shrink-0 drop-shadow-md`} aria-hidden="true">
            <rect x="8" y="8" width="48" height="48" rx="12" fill="#292011" stroke="#45361d" strokeWidth="1.5" />
            <path d="M20 20 H44 V46 L32 39 L20 46 Z" fill="#f59e0b" />
            <circle cx="32" cy="29" r="4" fill="#171209" />
          </svg>
          <div>
            <div className="font-mono text-[9.5px] font-semibold tracking-wider text-amber-400 uppercase">
              GENESIS – MALACHI · EN/TA
            </div>
            <div className="font-heading text-sm font-bold text-white">Old Testament Quiz</div>
          </div>
        </div>

        <div className="relative z-10 hidden h-14 w-24 shrink-0 flex-col justify-center gap-1 rounded-xl border border-amber-900/50 bg-zinc-900/90 p-1.5 font-mono text-[7.5px] sm:flex">
          <div className="text-amber-300">100 + 100 Qs</div>
          <div className="text-zinc-400">Who Am I? + Refs</div>
        </div>
      </div>
    );
  }

  if (type === 'tanglish') {
    return (
      <div className={`relative flex ${heightCls} w-full items-center justify-between overflow-hidden border-b border-zinc-800 bg-[#14130b] px-5`}>
        <div aria-hidden="true" className="pointer-events-none absolute -top-10 -left-8 h-32 w-32 rounded-full bg-yellow-500/20 blur-2xl" />
        <div className={`relative z-10 flex items-center ${gapCls}`}>
          <svg viewBox="0 0 64 64" className={`${iconSize} shrink-0 drop-shadow-md`} aria-hidden="true">
            <rect x="8" y="8" width="48" height="48" rx="12" fill="#262312" stroke="#433e20" strokeWidth="1.5" />
            <rect x="16" y="18" width="32" height="5" rx="2.5" fill="#facc15" />
            <rect x="16" y="29" width="26" height="4" rx="2" fill="#e4e4e7" />
            <rect x="16" y="39" width="20" height="4" rx="2" fill="#94a3b8" />
          </svg>
          <div>
            <div className="font-mono text-[9.5px] font-semibold tracking-wider text-yellow-300 uppercase">
              TANGLISH · தமிழ் · EN
            </div>
            <div className="font-heading text-sm font-bold text-white">Tanglish Verse Card</div>
          </div>
        </div>

        <div className="relative z-10 hidden h-14 w-24 shrink-0 flex-col justify-center gap-1 rounded-xl border border-yellow-900/50 bg-zinc-900/90 p-1.5 font-mono text-[7.5px] sm:flex">
          <div className="text-yellow-300">All 66 Books</div>
          <div className="text-zinc-400">31,100 Verses</div>
        </div>
      </div>
    );
  }

  if (type === 'puzzle') {
    return (
      <div className={`relative flex ${heightCls} w-full items-center justify-between overflow-hidden border-b border-zinc-800 bg-[#130e1c] px-5`}>
        <div aria-hidden="true" className="pointer-events-none absolute -top-10 -left-8 h-32 w-32 rounded-full bg-violet-500/25 blur-2xl" />
        <div className={`relative z-10 flex items-center ${gapCls}`}>
          <svg viewBox="0 0 64 64" className={`${iconSize} shrink-0 drop-shadow-md`} aria-hidden="true">
            <rect x="6" y="6" width="52" height="52" rx="12" fill="#1e162c" stroke="#3b2c59" strokeWidth="1.5" />
            <path d="M18 44 L18 20 L34 20 L34 34 L46 34 L46 18" fill="none" stroke="#a78bfa" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="18" cy="44" r="5" fill="#f97316" />
            <circle cx="34" cy="20" r="4" fill="#22d3ee" />
            <circle cx="46" cy="18" r="5" fill="#10b981" />
          </svg>
          <div>
            <div className="font-mono text-[9.5px] font-semibold tracking-wider text-violet-300 uppercase">
              ZIP PATH · WEND WORDS
            </div>
            <div className="font-heading text-sm font-bold text-white">Brain Puzzle Arcade</div>
          </div>
        </div>

        <div className="relative z-10 hidden h-14 w-24 shrink-0 flex-col justify-center gap-1 rounded-xl border border-violet-900/50 bg-zinc-900/90 p-1.5 font-mono text-[7.5px] sm:flex">
          <div className="text-violet-300">3×3 – 6×6</div>
          <div className="text-orange-300">Random Grids</div>
        </div>
      </div>
    );
  }

  // Default: JSON / CSV / Markdown
  return (
    <div className={`relative flex ${heightCls} w-full items-center justify-between overflow-hidden border-b border-zinc-800 bg-[#0b101b] px-5`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -left-8 h-32 w-32 rounded-full bg-blue-500/25 blur-2xl"
      />
      <div className={`relative z-10 flex items-center ${gapCls}`}>
        <svg viewBox="0 0 64 64" className={`${iconSize} shrink-0 drop-shadow-md`} aria-hidden="true">
          <rect x="6" y="8" width="52" height="48" rx="12" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
          <text x="32" y="38" textAnchor="middle" fill="#60a5fa" fontSize="21" fontWeight="700" fontFamily="monospace">
            {'{ }'}
          </text>
          <rect x="16" y="45" width="12" height="3" rx="1.5" fill="#10b981" />
          <rect x="31" y="45" width="17" height="3" rx="1.5" fill="#a78bfa" />
        </svg>
        <div>
          <div className="whitespace-nowrap font-mono text-[9.5px] font-semibold tracking-wider text-blue-400 uppercase">
            JSON · CSV · MARKDOWN
          </div>
          <div className="font-heading text-sm font-bold text-white">Structured Inspector</div>
          {!compact && (
            <div className="mt-1 flex gap-1">
              <span className="rounded bg-blue-950/90 px-1.5 py-0.5 font-mono text-[9px] text-blue-300">Lint</span>
              <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[9px] text-emerald-300">CSV→JSON</span>
            </div>
          )}
        </div>
      </div>

      <div className={`relative z-10 hidden ${compact ? 'h-14 w-20 p-1.5' : 'h-20 w-24 p-2'} shrink-0 flex-col justify-center gap-0.5 rounded-xl border border-blue-900/40 bg-zinc-900/90 font-mono text-[7.5px] sm:flex`}>
        <div className="text-violet-400">{'"ok": true'}</div>
        <div className="text-cyan-300">{'"rows": 42'}</div>
        <div className="text-emerald-400">{'✓ Validated'}</div>
      </div>
    </div>
  );
}
