import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Calendar, Download, RotateCcw, Scale, Sparkles, TrendingUp } from 'lucide-react';
import ToolShell from '../../components/ToolShell';
import { usePageMeta } from '../../hooks/usePageMeta';

const CURRENCIES = {
  INR: {
    symbol: '₹',
    locale: 'en-IN',
    defaultLoan: 2500000,
    step: 50000,
    max: 20000000,
    monthlyPresets: [2000, 5000, 10000, 25000],
    bonusPresets: [50000, 100000, 200000],
  },
  USD: {
    symbol: '$',
    locale: 'en-US',
    defaultLoan: 50000,
    step: 1000,
    max: 1000000,
    monthlyPresets: [100, 250, 500, 1000],
    bonusPresets: [1000, 2500, 5000],
  },
  EUR: {
    symbol: '€',
    locale: 'de-DE',
    defaultLoan: 50000,
    step: 1000,
    max: 1000000,
    monthlyPresets: [100, 250, 500, 1000],
    bonusPresets: [1000, 2500, 5000],
  },
  GBP: {
    symbol: '£',
    locale: 'en-GB',
    defaultLoan: 50000,
    step: 1000,
    max: 1000000,
    monthlyPresets: [100, 250, 500, 1000],
    bonusPresets: [1000, 2500, 5000],
  },
};

function formatCompactMoney(val, cur) {
  if (cur.locale === 'en-IN') {
    if (val >= 10000000) return `${cur.symbol}${(val / 10000000).toFixed(val % 10000000 === 0 ? 0 : 1)}Cr`;
    if (val >= 100000) return `${cur.symbol}${(val / 100000).toFixed(val % 100000 === 0 ? 0 : 1)}L`;
    if (val >= 1000) return `${cur.symbol}${Math.round(val / 1000)}k`;
  }
  if (val >= 1000) return `${cur.symbol}${Math.round(val / 1000)}k`;
  return `${cur.symbol}${val}`;
}

function formatTenure(totalMonths) {
  const m = Math.max(0, Math.round(totalMonths));
  const y = Math.floor(m / 12);
  const rem = m % 12;
  if (y === 0) return `${rem}m`;
  if (rem === 0) return `${y}y`;
  return `${y}y ${rem}m`;
}

function computeLoan(principal, annualRate, months, options = {}) {
  const { extraMonthly = 0, stepUpPct = 0, annualBonus = 0 } =
    typeof options === 'number' ? { extraMonthly: options } : options;

  if (principal <= 0) {
    return {
      baseEmi: 0,
      firstMonthOutflow: 0,
      peakMonthlyEmi: 0,
      actualMonths: 0,
      totalInterest: 0,
      totalPayment: 0,
      rows: [],
    };
  }

  const r = annualRate / 12 / 100;
  const n = Math.max(1, Math.round(months));
  const baseEmi =
    r === 0
      ? principal / n
      : (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);

  const safeExtra = Math.max(0, extraMonthly);
  const safeStep = Math.max(0, stepUpPct);
  const safeBonus = Math.max(0, annualBonus);

  let balance = principal;
  let totalInterest = 0;
  let peakMonthlyEmi = baseEmi + safeExtra;
  const rows = [];
  let m = 0;

  while (balance > 0.01 && m < 600) {
    m += 1;
    const yearIndex = Math.floor((m - 1) / 12);
    const stepFactor = safeStep > 0 ? Math.pow(1 + safeStep / 100, yearIndex) : 1;
    const targetEmi = baseEmi * stepFactor;
    const plannedMonthlyOutflow = targetEmi + safeExtra;
    if (plannedMonthlyOutflow > peakMonthlyEmi) {
      peakMonthlyEmi = plannedMonthlyOutflow;
    }

    const interest = balance * r;
    const bonusScheduled = safeBonus > 0 && m % 12 === 0 ? safeBonus : 0;
    const regularPrincipal = Math.max(0, plannedMonthlyOutflow - interest);
    const principalPaid = Math.min(balance, regularPrincipal + bonusScheduled);
    const bonusApplied = Math.max(0, Math.min(bonusScheduled, principalPaid - regularPrincipal));

    balance = Math.max(0, balance - principalPaid);
    totalInterest += interest;

    rows.push({
      month: m,
      year: yearIndex + 1,
      emi: principalPaid + interest,
      plannedMonthlyOutflow,
      principal: principalPaid,
      interest,
      bonusApplied,
      balance,
    });
  }

  return {
    baseEmi,
    firstMonthOutflow: baseEmi + safeExtra,
    peakMonthlyEmi,
    actualMonths: rows.length,
    totalInterest,
    totalPayment: principal + totalInterest,
    rows,
  };
}

/** Controlled numeric input that preserves in-progress typing & clamps only on commit/blur. */
function NumericField({ value, onCommit, min = 0, max, step, className, placeholder, ...props }) {
  const [draft, setDraft] = useState(String(value));
  const isFocusedRef = useRef(false);

  useEffect(() => {
    if (!isFocusedRef.current) {
      setDraft(String(value));
    }
  }, [value]);

  const clampValue = (num) => {
    let v = Number.isFinite(num) ? num : min;
    if (min !== undefined) v = Math.max(min, v);
    if (max !== undefined) v = Math.min(max, v);
    return v;
  };

  return (
    <input
      {...props}
      type="number"
      min={min}
      max={max}
      step={step}
      placeholder={placeholder}
      value={draft}
      className={className}
      onFocus={(e) => {
        isFocusedRef.current = true;
        setDraft(String(value));
        props.onFocus?.(e);
      }}
      onChange={(e) => {
        const raw = e.target.value;
        setDraft(raw);
        if (raw.trim() === '' || raw === '-' || raw === '.' || raw.endsWith('.')) return;
        const parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed >= min) {
          onCommit(max !== undefined ? Math.min(max, parsed) : parsed);
        }
      }}
      onBlur={() => {
        isFocusedRef.current = false;
        const parsed = draft.trim() === '' ? min : Number(draft);
        const finalVal = clampValue(parsed);
        setDraft(String(finalVal));
        onCommit(finalVal);
      }}
    />
  );
}

const FAQS = [
  {
    q: 'How is loan EMI calculated?',
    a: 'Standard reducing-balance formula: EMI = P × r × (1+r)^n / ((1+r)^n − 1), where P is principal, r is monthly interest rate (annual rate / 12 / 100), and n is total tenure in months.',
  },
  {
    q: 'How do extra payments, step-up EMI, and annual bonuses save interest?',
    a: 'Monthly extra prepayments, annual EMI step-ups (+5–10% yearly as income rises), and yearly lump-sum bonuses go straight toward principal reduction — cutting future compounding and shaving years off your loan.',
  },
  {
    q: 'Is my financial data saved or sent anywhere?',
    a: 'Never. All EMI calculations, What-If simulations, loan comparisons, and CSV schedule exports run strictly inside your browser.',
  },
  {
    q: 'Can I track ongoing EMIs and friendly peer loans on Android?',
    a: 'Yes — EMI Buddy gives you a multi-loan dashboard, peer lent/borrowed ledger, calendar alerts, debt-to-income insights, and offline PDF/Excel exports.',
  },
];

export default function EmiCalculatorTool() {
  usePageMeta({
    title: 'Smart EMI Calculator, Amortization Table & Loan Comparator | Solomon J',
    description:
      'Calculate monthly loan EMI, simulate annual step-up EMIs & lump-sum bonuses, compare Loan A vs Loan B side by side, and export full amortization schedules for free.',
    path: '/tools/emi-calculator',
  });

  const [currency, setCurrency] = useState('INR');
  const [principal, setPrincipal] = useState(2500000);
  const [rate, setRate] = useState(8.75);
  const [years, setYears] = useState(15);

  // What-If accelerators
  const [extraMonthly, setExtraMonthly] = useState(0);
  const [stepUpPct, setStepUpPct] = useState(0);
  const [annualBonus, setAnnualBonus] = useState(0);

  // Loan Compare & Schedule controls
  const [showCompare, setShowCompare] = useState(false);
  const [rateB, setRateB] = useState(9.4);
  const [yearsB, setYearsB] = useState(15);
  const [viewMode, setViewMode] = useState('yearly'); // yearly | monthly
  const [yearFilter, setYearFilter] = useState('all');

  const cur = CURRENCIES[currency];
  const fmt = (val) => `${cur.symbol}${Math.round(val).toLocaleString(cur.locale)}`;

  const switchCurrency = (code) => {
    setCurrency(code);
    setPrincipal(CURRENCIES[code].defaultLoan);
    setExtraMonthly(0);
    setAnnualBonus(0);
  };

  const resetWhatIfs = () => {
    setExtraMonthly(0);
    setStepUpPct(0);
    setAnnualBonus(0);
  };

  const hasBoost = extraMonthly > 0 || stepUpPct > 0 || annualBonus > 0;

  const baseline = useMemo(
    () => computeLoan(principal, rate, years * 12),
    [principal, rate, years]
  );

  const activeCalc = useMemo(
    () => computeLoan(principal, rate, years * 12, { extraMonthly, stepUpPct, annualBonus }),
    [principal, rate, years, extraMonthly, stepUpPct, annualBonus]
  );

  const loanB = useMemo(
    () => computeLoan(principal, rateB, yearsB * 12),
    [principal, rateB, yearsB]
  );

  const interestSaved = Math.max(0, baseline.totalInterest - activeCalc.totalInterest);
  const monthsSaved = Math.max(0, baseline.actualMonths - activeCalc.actualMonths);

  const principalPct =
    activeCalc.totalPayment > 0 ? (principal / activeCalc.totalPayment) * 100 : 50;

  const yearlyRows = useMemo(() => {
    const out = [];
    for (let i = 0; i < activeCalc.rows.length; i += 12) {
      const slice = activeCalc.rows.slice(i, i + 12);
      const last = slice[slice.length - 1];
      out.push({
        year: Math.floor(i / 12) + 1,
        emiMonthly: last?.plannedMonthlyOutflow ?? activeCalc.firstMonthOutflow,
        principal: slice.reduce((s, x) => s + x.principal, 0),
        interest: slice.reduce((s, x) => s + x.interest, 0),
        bonusApplied: slice.reduce((s, x) => s + x.bonusApplied, 0),
        balance: last?.balance ?? 0,
      });
    }
    return out;
  }, [activeCalc.rows, activeCalc.firstMonthOutflow]);

  const effectiveYearFilter =
    yearFilter !== 'all' && Number(yearFilter) <= yearlyRows.length ? yearFilter : 'all';

  const visibleRows = useMemo(() => {
    if (viewMode === 'yearly') {
      return effectiveYearFilter === 'all'
        ? yearlyRows
        : yearlyRows.filter((r) => String(r.year) === String(effectiveYearFilter));
    }
    return effectiveYearFilter === 'all'
      ? activeCalc.rows
      : activeCalc.rows.filter((r) => String(r.year) === String(effectiveYearFilter));
  }, [viewMode, effectiveYearFilter, yearlyRows, activeCalc.rows]);

  const exportCsv = () => {
    const header =
      'Month,Year,Total Paid,Principal Component,Interest Component,Bonus Lump-Sum,Remaining Balance\n';
    const body = activeCalc.rows
      .map(
        (r) =>
          `${r.month},${r.year},${r.emi.toFixed(2)},${r.principal.toFixed(2)},${r.interest.toFixed(2)},${r.bonusApplied.toFixed(2)},${r.balance.toFixed(2)}`
      )
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `emi_schedule_${currency}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Pure SVG donut geometry
  const radius = 56;
  const circ = 2 * Math.PI * radius;
  const principalLen = (principalPct / 100) * circ;

  return (
    <ToolShell
      slug="/tools/emi-calculator"
      title="Smart EMI Calculator & Loan Comparator"
      subtitle="Calculate monthly installments, simulate step-up EMIs & annual bonus prepayments, compare two loan offers side by side, and export full schedules — zero sign-in."
      appId="emi-buddy"
      appName="EMI Buddy"
      appTagline="Track active loans, peer debt ledger & monthly reminders offline on Android"
      appPlayUrl="https://play.google.com/store/apps/details?id=com.solomonj.emitracker"
      faqs={FAQS}
    >
      {/* Top Controls + Summary Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-bold text-zinc-950">Loan Parameters</h2>
            <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-1">
              {Object.keys(CURRENCIES).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => switchCurrency(code)}
                  className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold ${
                    currency === code
                      ? 'bg-zinc-950 text-white'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {CURRENCIES[code].symbol} {code}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-5">
            {/* Principal */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-zinc-700">
                <label htmlFor="emi-principal">Loan Amount</label>
                <span className="font-mono text-sm font-bold text-zinc-950">{fmt(principal)}</span>
              </div>
              <input
                id="emi-principal"
                type="range"
                min={cur.step}
                max={cur.max}
                step={cur.step}
                value={Math.min(principal, cur.max)}
                onChange={(e) => setPrincipal(Number(e.target.value))}
                className="w-full accent-zinc-950"
              />
              <NumericField
                aria-label="Loan Amount Value"
                value={principal}
                min={1000}
                onCommit={setPrincipal}
                className="mt-2 w-full rounded-xl border border-zinc-300 px-3 py-2 font-mono text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
              />
            </div>

            {/* Rate & Tenure */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-zinc-700">
                  <label htmlFor="emi-rate">Interest Rate (% p.a.)</label>
                  <span className="font-mono text-sm font-bold text-zinc-950">{rate}%</span>
                </div>
                <input
                  id="emi-rate"
                  type="range"
                  min="1"
                  max="24"
                  step="0.05"
                  value={Math.min(rate, 24)}
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="w-full accent-zinc-950"
                />
                <NumericField
                  aria-label="Interest Rate Value"
                  step="0.05"
                  min={0.1}
                  max={36}
                  value={rate}
                  onCommit={setRate}
                  className="mt-2 w-full rounded-xl border border-zinc-300 px-3 py-2 font-mono text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-zinc-700">
                  <label htmlFor="emi-years">Loan Tenure (Years)</label>
                  <span className="font-mono text-sm font-bold text-zinc-950">{years} yrs</span>
                </div>
                <input
                  id="emi-years"
                  type="range"
                  min="1"
                  max="35"
                  step="1"
                  value={Math.min(years, 35)}
                  onChange={(e) => setYears(Number(e.target.value))}
                  className="w-full accent-zinc-950"
                />
                <NumericField
                  aria-label="Loan Tenure Value"
                  min={1}
                  max={40}
                  value={years}
                  onCommit={setYears}
                  className="mt-2 w-full rounded-xl border border-zinc-300 px-3 py-2 font-mono text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
                />
              </div>
            </div>

            {/* What-If Prepayment Accelerators */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-emerald-950 uppercase">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                  What-If Payoff Accelerators
                </span>
                {hasBoost && (
                  <button
                    type="button"
                    onClick={resetWhatIfs}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 font-mono text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset Boosts
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                {/* Extra Monthly */}
                <div>
                  <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-emerald-900">
                    <span>Extra Monthly</span>
                    <span className="font-mono font-bold">+{fmt(extraMonthly)}/mo</span>
                  </div>
                  <NumericField
                    aria-label="Extra Monthly Prepayment"
                    min={0}
                    step={Math.round(cur.step / 10)}
                    value={extraMonthly}
                    onCommit={setExtraMonthly}
                    placeholder="0"
                    className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-1.5 font-mono text-sm text-zinc-950 focus:border-emerald-500 focus:outline-none"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {cur.monthlyPresets.slice(0, 3).map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setExtraMonthly(amt)}
                        className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                          extraMonthly === amt
                            ? 'bg-emerald-700 text-white'
                            : 'bg-white text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        +{formatCompactMoney(amt, cur)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Annual Step-Up % */}
                <div>
                  <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-emerald-900">
                    <span className="inline-flex items-center gap-1">
                      <TrendingUp className="h-3 w-3 text-emerald-600" />
                      Step-Up EMI
                    </span>
                    <span className="font-mono font-bold">+{stepUpPct}%/yr</span>
                  </div>
                  <NumericField
                    aria-label="Annual Step-Up Percentage"
                    min={0}
                    max={30}
                    step="1"
                    value={stepUpPct}
                    onCommit={setStepUpPct}
                    placeholder="0"
                    className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-1.5 font-mono text-sm text-zinc-950 focus:border-emerald-500 focus:outline-none"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {[5, 8, 10].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setStepUpPct(pct)}
                        className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                          stepUpPct === pct
                            ? 'bg-emerald-700 text-white'
                            : 'bg-white text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        +{pct}%
                      </button>
                    ))}
                  </div>
                </div>

                {/* Annual Lump-Sum Bonus */}
                <div>
                  <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-emerald-900">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-emerald-600" />
                      Annual Bonus
                    </span>
                    <span className="font-mono font-bold">+{fmt(annualBonus)}/yr</span>
                  </div>
                  <NumericField
                    aria-label="Annual Lump-Sum Bonus"
                    min={0}
                    step={cur.bonusPresets[0]}
                    value={annualBonus}
                    onCommit={setAnnualBonus}
                    placeholder="0"
                    className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-1.5 font-mono text-sm text-zinc-950 focus:border-emerald-500 focus:outline-none"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {cur.bonusPresets.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setAnnualBonus(amt)}
                        className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                          annualBonus === amt
                            ? 'bg-emerald-700 text-white'
                            : 'bg-white text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        +{formatCompactMoney(amt, cur)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {hasBoost && (
                <div className="mt-3 rounded-xl border border-emerald-200 bg-white/90 px-3 py-2 font-mono text-xs font-semibold text-emerald-800">
                  Saves {fmt(interestSaved)} in interest and finishes {monthsSaved} months early (
                  {formatTenure(activeCalc.actualMonths)} vs {formatTenure(baseline.actualMonths)})!
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Summary Card + Donut Chart */}
        <div className="flex flex-col justify-between rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-white lg:col-span-5">
          <div>
            <span className="font-mono text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              {stepUpPct > 0 ? 'Year 1 Base EMI' : 'Monthly EMI'}
            </span>
            <div className="mt-1 font-heading text-4xl font-bold tracking-tight text-white">
              {fmt(activeCalc.baseEmi)}
              <span className="ml-1.5 font-mono text-xs font-normal text-zinc-400">/ month</span>
            </div>

            {/* Effective Monthly Outflow & Payoff Timeline Strip */}
            <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-3">
              <div>
                <div className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
                  Effective Outflow
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold text-white">
                  {fmt(activeCalc.firstMonthOutflow)}
                  <span className="text-[11px] font-normal text-zinc-400">/mo</span>
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-zinc-400">
                  {stepUpPct > 0
                    ? `Peaks at ${fmt(activeCalc.peakMonthlyEmi)}/mo`
                    : extraMonthly > 0
                      ? `Incl. +${fmt(extraMonthly)} prepay`
                      : annualBonus > 0
                        ? `+${fmt(annualBonus)}/yr bonus`
                        : 'No extra prepay'}
                </div>
              </div>
              <div className="border-l border-zinc-800 pl-3">
                <div className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
                  Payoff Time
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-sm font-bold text-white">
                  <span>{formatTenure(activeCalc.actualMonths)}</span>
                  {monthsSaved > 0 && (
                    <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                      -{formatTenure(monthsSaved)}
                    </span>
                  )}
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-zinc-400">
                  {monthsSaved > 0
                    ? `vs ${formatTenure(baseline.actualMonths)} original`
                    : `${activeCalc.actualMonths} total EMIs`}
                </div>
              </div>
            </div>

            <div className="my-5 flex items-center gap-6">
              <svg width="132" height="132" viewBox="0 0 136 136" className="shrink-0 -rotate-90">
                <circle cx="68" cy="68" r={radius} fill="none" stroke="#ea580c" strokeWidth="14" />
                <circle
                  cx="68"
                  cy="68"
                  r={radius}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="14"
                  strokeDasharray={`${principalLen} ${circ}`}
                />
              </svg>

              <div className="flex flex-col gap-2.5 text-xs">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-zinc-400">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    Principal ({principalPct.toFixed(0)}%)
                  </span>
                  <div className="font-mono text-sm font-bold text-white">{fmt(principal)}</div>
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 text-zinc-400">
                    <span className="h-2.5 w-2.5 rounded-full bg-orange-600" />
                    Total Interest ({(100 - principalPct).toFixed(0)}%)
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-sm font-bold text-white">
                    <span>{fmt(activeCalc.totalInterest)}</span>
                    {interestSaved > 0 && (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                        -{fmt(interestSaved)} saved
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <span className="text-zinc-400">Total Payable</span>
                  <div className="font-mono text-sm font-bold text-emerald-300">
                    {fmt(activeCalc.totalPayment)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-zinc-800 pt-4">
            <button
              type="button"
              onClick={() => setShowCompare((v) => !v)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
            >
              <Scale className="h-3.5 w-3.5" />
              <span>{showCompare ? 'Hide Loan Compare' : 'Compare Loan B'}</span>
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Optional Loan A vs Loan B Comparison */}
      {showCompare && (
        <div className="mt-6 rounded-3xl border border-zinc-200 bg-zinc-50 p-6">
          <h3 className="font-heading text-lg font-bold text-zinc-950">
            Loan A vs Loan B Comparison ({fmt(principal)})
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-600">
                Offer B Rate (% p.a.)
              </label>
              <NumericField
                step="0.05"
                min={0.1}
                max={36}
                value={rateB}
                onCommit={setRateB}
                className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-600">
                Offer B Tenure (Years)
              </label>
              <NumericField
                min={1}
                max={40}
                value={yearsB}
                onCommit={setYearsB}
                className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 font-mono text-sm"
              />
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-3.5">
              <div className="font-mono text-[11px] text-zinc-500 uppercase">Offer B EMI</div>
              <div className="font-heading text-xl font-bold text-zinc-950">
                {fmt(loanB.baseEmi)}
              </div>
              <div className="font-mono text-xs text-zinc-600">
                vs A: {loanB.baseEmi >= baseline.baseEmi ? '+' : '−'}
                {fmt(Math.abs(loanB.baseEmi - baseline.baseEmi))}/mo
              </div>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-3.5">
              <div className="font-mono text-[11px] text-zinc-500 uppercase">
                Interest Difference
              </div>
              <div className="font-heading text-xl font-bold text-orange-600">
                {loanB.totalInterest >= baseline.totalInterest ? '+' : '−'}
                {fmt(Math.abs(loanB.totalInterest - baseline.totalInterest))}
              </div>
              <div className="font-mono text-xs text-zinc-600">
                {loanB.totalInterest > baseline.totalInterest
                  ? 'Offer A saves more'
                  : 'Offer B saves more'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Amortization Schedule */}
      <div className="mt-6 rounded-3xl border border-zinc-200 bg-white p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-heading text-lg font-bold text-zinc-950">Amortization Schedule</h3>
            <p className="font-mono text-[11px] text-zinc-500">
              {viewMode === 'yearly'
                ? `${visibleRows.length} of ${yearlyRows.length} years shown`
                : `${visibleRows.length} of ${activeCalc.rows.length} months shown`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Year Filter */}
            <label htmlFor="emi-year-filter" className="sr-only">
              Filter schedule by year
            </label>
            <select
              id="emi-year-filter"
              value={effectiveYearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 font-mono text-xs font-semibold text-zinc-700 focus:border-zinc-950 focus:outline-none"
            >
              <option value="all">All Years (1–{yearlyRows.length})</option>
              {yearlyRows.map((yr) => (
                <option key={yr.year} value={String(yr.year)}>
                  Year {yr.year}
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-1">
              <button
                type="button"
                onClick={() => setViewMode('yearly')}
                className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                  viewMode === 'yearly' ? 'bg-zinc-950 text-white' : 'text-zinc-600'
                }`}
              >
                Yearly ({yearlyRows.length})
              </button>
              <button
                type="button"
                onClick={() => setViewMode('monthly')}
                className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                  viewMode === 'monthly' ? 'bg-zinc-950 text-white' : 'text-zinc-600'
                }`}
              >
                Monthly ({activeCalc.rows.length})
              </button>
            </div>
          </div>
        </div>

        <div className="max-h-96 overflow-auto rounded-2xl border border-zinc-200">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead className="sticky top-0 z-10 bg-zinc-50 font-mono text-[11px] text-zinc-500 uppercase">
              <tr>
                <th className="border-b border-zinc-200 px-4 py-3">
                  {viewMode === 'yearly' ? 'Year' : 'Month'}
                </th>
                <th className="border-b border-zinc-200 px-4 py-3">Principal Paid</th>
                <th className="border-b border-zinc-200 px-4 py-3">Interest Paid</th>
                <th className="border-b border-zinc-200 px-4 py-3">Remaining Balance</th>
                <th className="min-w-[140px] border-b border-zinc-200 px-4 py-3">Paid Off</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 font-mono text-xs">
              {visibleRows.map((row) => {
                const paidPct =
                  principal > 0
                    ? Math.min(100, Math.max(0, ((principal - row.balance) / principal) * 100))
                    : 0;
                return (
                  <tr key={row.year && viewMode === 'yearly' ? row.year : row.month} className="hover:bg-zinc-50/70">
                    <td className="px-4 py-2.5 font-semibold text-zinc-900">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span>{viewMode === 'yearly' ? `Year ${row.year}` : `Month ${row.month}`}</span>
                        {row.bonusApplied > 0 && (
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                            +{formatCompactMoney(row.bonusApplied, cur)} bonus
                          </span>
                        )}
                        {stepUpPct > 0 && viewMode === 'yearly' && (
                          <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-normal text-zinc-600">
                            {fmt(row.emiMonthly)}/mo
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-emerald-700">{fmt(row.principal)}</td>
                    <td className="px-4 py-2.5 text-orange-600">{fmt(row.interest)}</td>
                    <td className="px-4 py-2.5 text-zinc-700">{fmt(row.balance)}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-zinc-200">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all"
                            style={{ width: `${paidPct.toFixed(1)}%` }}
                          />
                        </div>
                        <span className="w-9 text-right text-[11px] font-semibold text-zinc-600">
                          {paidPct.toFixed(0)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </ToolShell>
  );
}
