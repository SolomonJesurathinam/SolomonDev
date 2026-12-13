import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Send,
  Loader2,
  CheckCircle2,
  Bug,
  Sparkles,
  ShieldCheck,
  Briefcase,
  ArrowRight,
  ArrowUpRight,
  Copy,
  Check,
  Clock,
} from 'lucide-react';
import { apps } from '../data/apps';
import { addContactMessage } from '../data/db';
import {
  GITHUB_URL,
  LINKEDIN_URL,
  PLAY_STORE_DEV_URL,
  SUPPORT_EMAIL,
} from '../config/site';
import { usePageMeta } from '../hooks/usePageMeta';
import CustomDropdown from '../components/CustomDropdown';

const INQUIRY_PRESETS = [
  {
    id: 'general',
    label: 'Consulting / General',
    placeholder: 'Share project scope, partnership idea, or general feedback...',
    defaultApp: 'general',
  },
  {
    id: 'support',
    label: 'App Support',
    placeholder: 'Share app name, Android version, device model, and steps to reproduce...',
    defaultApp: 'ipynb-viewer',
  },
  {
    id: 'billing',
    label: 'Pro / Play Billing',
    placeholder: 'Include your Google Play Order ID (GPA.xxxx-xxxx-xxxx-xxxxx) and app edition...',
    defaultApp: 'ipynb-viewer-pro',
  },
  {
    id: 'privacy',
    label: 'Privacy / Data',
    placeholder: 'Specify app name and your Data Safety or local deletion question...',
    defaultApp: 'general',
  },
];

const ROUTE_CARDS = [
  {
    to: '/bugs',
    title: 'Report a Bug',
    desc: 'Share Android version, device model, and reproduction steps for fast triage.',
    cta: 'Open Bug Tracker',
    icon: Bug,
    iconBox: 'border-rose-200 bg-rose-50 text-rose-600',
  },
  {
    to: '/features',
    title: 'Feature Voting',
    desc: 'Suggest improvements or upvote upcoming capabilities across all 11 apps.',
    cta: 'View Feature Board',
    icon: Sparkles,
    iconBox: 'border-blue-200 bg-blue-50 text-blue-600',
  },
  {
    to: '/privacy',
    title: 'Privacy & Data',
    desc: 'Review app privacy policies, permission disclosures, and local deletion steps.',
    cta: 'Open Privacy Hub',
    icon: ShieldCheck,
    iconBox: 'border-emerald-200 bg-emerald-50 text-emerald-600',
  },
];

export default function Contact() {
  const [activePreset, setActivePreset] = useState(INQUIRY_PRESETS[0].id);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    app: 'general',
    message: '',
  });
  const [status, setStatus] = useState('idle');
  const [copiedEmail, setCopiedEmail] = useState(false);

  usePageMeta({
    title: 'Contact, App Support & Bug/Feature Routing | Solomon J',
    description:
      'Contact Solomon J for Android app support, privacy/data deletion inquiries, bug reports, feature requests, or custom app inquiries.',
    path: '/contact',
  });

  const currentPreset =
    INQUIRY_PRESETS.find((p) => p.id === activePreset) || INQUIRY_PRESETS[0];

  const handlePresetSelect = (preset) => {
    setActivePreset(preset.id);
    if (status === 'error') setStatus('idle');
    setFormData((prev) => ({
      ...prev,
      app: preset.defaultApp,
    }));
  };

  const handleChange = (e) => {
    if (status === 'error') setStatus('idle');
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.message) return;
    setStatus('loading');

    const { error } = await addContactMessage({
      name: formData.name.trim(),
      email: formData.email.trim() || null,
      app_id: formData.app === 'general' ? null : formData.app,
      message: formData.message.trim(),
    });

    if (!error) {
      setStatus('success');
      setFormData({ name: '', email: '', app: 'general', message: '' });
    } else {
      console.error('Error saving support message:', error);
      setStatus('error');
    }
  };

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
        {/* Editorial Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200 pb-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-widest text-zinc-500 uppercase">
              Support &middot; Feedback &middot; Inquiries
            </p>
            <h1 className="mt-2 font-heading text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl">
              Contact &amp; Support Routing
            </h1>
            <p className="mt-3 text-base text-zinc-600">
              Choose the fastest channel for what you need &mdash; direct bug reports, feature voting, privacy compliance, or business inquiries.
            </p>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-2 font-mono text-xs font-semibold text-zinc-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>Typical reply in 24&ndash;48h</span>
          </span>
        </div>

        {/* 4 Intent Routing Cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ROUTE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.to}
                to={card.to}
                className="group flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-zinc-400 hover:shadow-lg"
              >
                <div>
                  <div
                    className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border ${card.iconBox}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="font-heading text-base font-bold text-zinc-950">{card.title}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">{card.desc}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-zinc-950">
                  <span>{card.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}

          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=Solomon%20J%20Studio%20Inquiry`}
            className="group flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-zinc-400 hover:shadow-lg"
          >
            <div>
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-600">
                <Briefcase className="h-5 w-5" />
              </div>
              <h2 className="font-heading text-base font-bold text-zinc-950">Direct Email / Biz</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
                Consulting, app partnerships, Pro licensing questions, or urgent support.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-zinc-950">
              <span>Email Directly</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </a>
        </div>

        {/* Obsidian Direct Channels + Light Form Split Stage */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Dark Obsidian Direct Channels Panel */}
          <aside className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 p-7 text-white shadow-xl sm:p-8 lg:col-span-5">
            <div
              className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 font-mono text-[10.5px] font-semibold tracking-wider text-emerald-300 uppercase">
                <Clock className="h-3 w-3" />
                Direct Channels
              </span>

              <h2 className="mt-4 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Reach the Developer Inbox
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                Messages submitted through the form go directly to my console inbox. Prefer your own mail client? Email or copy the address below.
              </p>

              {/* Support Email Box with 1-click Copy */}
              <div className="mt-7 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4">
                <div className="font-mono text-[10.5px] font-semibold tracking-wider text-zinc-400 uppercase">
                  Support &amp; Inquiries
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="inline-flex items-center gap-2 font-mono text-sm font-semibold text-white hover:text-emerald-300"
                  >
                    <Mail className="h-4 w-4 text-emerald-400" />
                    <span>{SUPPORT_EMAIL}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy support email"
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-800 px-3 py-1 font-mono text-[11px] font-semibold text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Profiles Row */}
              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                <a
                  href={PLAY_STORE_DEV_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900/60 px-3.5 py-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-zinc-600 hover:text-white"
                >
                  <span>Google Play</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
                </a>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900/60 px-3.5 py-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-zinc-600 hover:text-white"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
                </a>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900/60 px-3.5 py-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-zinc-600 hover:text-white"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
                </a>
              </div>
            </div>

            <div className="relative mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 text-xs leading-relaxed text-zinc-300">
              <strong className="font-semibold text-white">Refund or Play Billing help?</strong>{' '}
              Include your Google Play order ID (
              <code className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[11px] text-emerald-300">
                GPA.xxxx-...
              </code>
              ) when writing about Pro or Remove Ads purchases.
            </div>
          </aside>

          {/* Crisp Interactive Form Card */}
          <div className="rounded-3xl border border-zinc-200 bg-white p-7 shadow-xs sm:p-8 lg:col-span-7">
            {status === 'success' ? (
              <div className="flex min-h-[360px] flex-col items-center justify-center text-center">
                <CheckCircle2 className="mb-4 h-12 w-12 text-emerald-600" />
                <h2 className="font-heading text-2xl font-bold text-zinc-950">Message Sent!</h2>
                <p className="mt-2 max-w-md text-sm text-zinc-600">
                  Thank you for reaching out. Your message is logged and I&apos;ll reply to your email as soon as possible.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="mt-6 rounded-full border border-zinc-300 bg-zinc-50 px-5 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-100"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-heading text-2xl font-bold text-zinc-950">
                      Send a Message
                    </h2>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      Pick a topic preset below or select your app manually.
                    </p>
                  </div>
                </div>

                {/* Topic Presets */}
                <div className="mb-5 flex flex-wrap gap-2">
                  {INQUIRY_PRESETS.map((preset) => {
                    const active = activePreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handlePresetSelect(preset)}
                        className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold transition-colors ${
                          active
                            ? 'bg-zinc-950 text-white'
                            : 'border border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-400 hover:bg-white'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="name"
                      className="mb-1.5 block font-mono text-[11px] font-semibold tracking-wider text-zinc-600 uppercase"
                    >
                      Full Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Alex Developer"
                      required
                      disabled={status === 'loading'}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-950 transition-colors outline-none focus:border-zinc-950 focus:bg-white focus:ring-2 focus:ring-zinc-950/10"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="mb-1.5 block font-mono text-[11px] font-semibold tracking-wider text-zinc-600 uppercase"
                    >
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@domain.com"
                      required
                      disabled={status === 'loading'}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-950 transition-colors outline-none focus:border-zinc-950 focus:bg-white focus:ring-2 focus:ring-zinc-950/10"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="mb-1.5 block font-mono text-[11px] font-semibold tracking-wider text-zinc-600 uppercase">
                    Related App or Inquiry Type
                  </label>
                  <CustomDropdown
                    value={formData.app}
                    onChange={(val) => setFormData((prev) => ({ ...prev, app: val }))}
                    options={[
                      { value: 'general', label: 'General Inquiry / Business / Consulting' },
                      ...apps.map((app) => ({
                        value: app.id,
                        label: `${app.name} (${app.packageId})`,
                      })),
                    ]}
                  />
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="message"
                    className="mb-1.5 block font-mono text-[11px] font-semibold tracking-wider text-zinc-600 uppercase"
                  >
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder={currentPreset.placeholder}
                    required
                    disabled={status === 'loading'}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-950 transition-colors outline-none focus:border-zinc-950 focus:bg-white focus:ring-2 focus:ring-zinc-950/10"
                  />
                </div>

                {status === 'error' && (
                  <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                    Could not submit via database form right now &mdash; please email {SUPPORT_EMAIL} directly.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-60"
                >
                  {status === 'loading' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
