import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  PlusCircle,
  CheckCircle2,
  HelpCircle,
  ShieldAlert,
  Send,
  X,
  ArrowRight,
} from 'lucide-react';
import { getBugReports, getApps, addBugReport } from '../data/db';
import { getAppMedia } from '../data/appMedia';
import { formatShortDate } from '../config/site';
import { usePageMeta } from '../hooks/usePageMeta';
import CustomDropdown from '../components/CustomDropdown';

const STATUS_STYLE = {
  Fixed: {
    pill: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />,
  },
  Investigating: {
    pill: 'border-violet-200 bg-violet-50 text-violet-700',
    icon: <HelpCircle className="h-3.5 w-3.5 text-violet-600" />,
  },
  Closed: {
    pill: 'border-zinc-200 bg-zinc-100 text-zinc-600',
    icon: <CheckCircle2 className="h-3.5 w-3.5 text-zinc-500" />,
  },
};

export default function BugReports() {
  const [apps, setApps] = useState([]);
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState('All');

  const [showForm, setShowForm] = useState(false);
  const [appId, setAppId] = useState('');
  const [appVersion, setAppVersion] = useState('');
  const [androidVersion, setAndroidVersion] = useState('');
  const [device, setDevice] = useState('');
  const [description, setDescription] = useState('');
  const [logs, setLogs] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  usePageMeta({
    title: 'Submit Bug Report | Solomon J',
    description:
      'Report application issues or reproduction steps directly across Solomon J Android applications.',
    path: '/bugs',
  });

  useEffect(() => {
    async function loadApps() {
      const appData = await getApps();
      setApps(appData);
      if (appData.length > 0) {
        setAppId(appData[0].id);
      }
    }
    loadApps();
  }, []);

  const loadBugs = async () => {
    setLoading(true);
    const data = await getBugReports(selectedApp === 'All' ? '' : selectedApp);
    setBugs(data);
    setLoading(false);
  };

  useEffect(() => {
    loadBugs();
  }, [selectedApp]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!appId || !appVersion.trim() || !androidVersion.trim() || !device.trim() || !description.trim()) {
      return;
    }

    setSubmitting(true);
    const { error } = await addBugReport({
      app_id: appId,
      app_version: appVersion.trim(),
      android_version: androidVersion.trim(),
      device: device.trim(),
      description: description.trim(),
      logs: logs.trim() || null,
      status: 'Open',
    });

    if (!error) {
      setSubmitSuccess(true);
      setAppVersion('');
      setAndroidVersion('');
      setDevice('');
      setDescription('');
      setLogs('');
      setTimeout(() => {
        setSubmitSuccess(false);
        setShowForm(false);
      }, 2200);
      loadBugs();
    }
    setSubmitting(false);
  };

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 border-b border-zinc-200 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-widest text-zinc-500 uppercase">
              Issue Tracker · Direct Support
            </p>
            <h1 className="mt-2 font-heading text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl">
              Bug Reporting Portal
            </h1>
            <p className="mt-3 text-base text-zinc-600">
              Spotted a crash, layout issue, or file rendering problem? Share your Android version and device model so it gets patched quickly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs font-semibold text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-white"
            >
              <span>Direct Contact</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700"
            >
              {showForm ? <X className="h-4 w-4" /> : <PlusCircle className="h-4 w-4" />}
              <span>{showForm ? 'Close Form' : 'Report a Bug'}</span>
            </button>
          </div>
        </div>

        {/* Submission Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mt-8 max-w-2xl rounded-3xl border border-zinc-200 bg-zinc-50/70 p-6 sm:p-8"
          >
            <h2 className="mb-5 flex items-center gap-2 font-heading text-xl font-bold text-zinc-950">
              <ShieldAlert className="h-5 w-5 text-rose-600" />
              <span>Report an App Issue</span>
            </h2>

            {submitSuccess && (
              <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-xs font-semibold text-emerald-700">
                Thank you! Your bug report has been logged for review.
              </div>
            )}

            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                    Target App
                  </label>
                  <CustomDropdown
                    options={apps.map((app) => ({ value: app.id, label: app.name }))}
                    value={appId}
                    onChange={setAppId}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                    App Version
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. v3.0.1"
                    value={appVersion}
                    onChange={(e) => setAppVersion(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-950 outline-none focus:border-zinc-950"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                    Android OS
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Android 15"
                    value={androidVersion}
                    onChange={(e) => setAndroidVersion(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-950 outline-none focus:border-zinc-950"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                    Device Model
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Pixel 8 Pro / Galaxy S24"
                    value={device}
                    onChange={(e) => setDevice(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-950 outline-none focus:border-zinc-950"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                  Steps to Reproduce
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Describe step-by-step what triggered the issue..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full resize-y rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-950 outline-none focus:border-zinc-950"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                  Logs / Stacktrace (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Paste optional stacktrace or error details..."
                  value={logs}
                  onChange={(e) => setLogs(e.target.value)}
                  className="w-full resize-y rounded-xl border border-zinc-200 bg-white px-4 py-2.5 font-mono text-xs text-zinc-950 outline-none focus:border-zinc-950"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-full border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:border-zinc-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{submitting ? 'Submitting...' : 'Submit Bug Report'}</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Filter Bar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] font-semibold text-zinc-500 uppercase">
              Filter Bugs
            </span>
            <CustomDropdown
              options={[
                { value: 'All', label: 'All Applications' },
                ...apps.map((app) => ({ value: app.id, label: app.name })),
              ]}
              value={selectedApp}
              onChange={setSelectedApp}
              style={{ width: '210px' }}
            />
          </div>

          <span className="font-mono text-xs text-zinc-500">
            {bugs.length} ticket{bugs.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* Tickets Feed */}
        <div className="mt-8">
          {loading ? (
            <div className="py-20 text-center">
              <div className="loading-spinner" />
            </div>
          ) : bugs.length === 0 ? (
            <div className="rounded-3xl border border-zinc-200 bg-zinc-50/70 p-12 text-center">
              <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-emerald-600" />
              <h2 className="font-heading text-lg font-bold text-zinc-950">No Active Bug Tickets</h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-zinc-600">
                All reported issues for this selection have been resolved. Hit an unexpected bug on your device?
              </p>
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                <span>Report an Issue</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {bugs.map((bug) => {
                const statusInfo = STATUS_STYLE[bug.status] || {
                  pill: 'border-rose-200 bg-rose-50 text-rose-700',
                  icon: <AlertCircle className="h-3.5 w-3.5 text-rose-600" />,
                };
                const media = getAppMedia({ id: bug.app_id });
                return (
                  <div
                    key={bug.id}
                    className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-zinc-800">
                          <img
                            src={media.icon}
                            alt={`${bug.apps?.name || 'App'} icon`}
                            width="16"
                            height="16"
                            className="h-4 w-4 rounded object-cover"
                          />
                          {bug.apps?.name || 'General'}
                        </span>
                        <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] text-zinc-600">
                          v{bug.app_version} · {bug.device} · {bug.android_version}
                        </span>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase ${statusInfo.pill}`}
                      >
                        {statusInfo.icon}
                        <span>{bug.status}</span>
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed whitespace-pre-wrap text-zinc-800">
                      {bug.description}
                    </p>

                    {bug.logs && (
                      <details className="mt-3">
                        <summary className="cursor-pointer font-mono text-xs font-semibold text-blue-600 select-none">
                          View Stacktrace
                        </summary>
                        <pre className="mt-2 overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-950 p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap text-emerald-400">
                          {bug.logs}
                        </pre>
                      </details>
                    )}

                    <div className="mt-4 text-right font-mono text-[11px] text-zinc-400">
                      {formatShortDate(bug.created_at)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
