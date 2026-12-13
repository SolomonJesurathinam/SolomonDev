import React, { useState, useEffect } from 'react';
import { getChangelogs, getApps } from '../data/db';
import { apps as staticApps } from '../data/apps';
import { STUDIO_CHANGELOGS } from '../data/studioChangelogs';
import { usePageMeta } from '../hooks/usePageMeta';
import CustomDropdown from '../components/CustomDropdown';
import ReleaseTimeline from '../components/ReleaseTimeline';

export default function Changelog() {
  const [apps, setApps] = useState(staticApps);
  const [changelogs, setChangelogs] = useState(STUDIO_CHANGELOGS);
  const [selectedApp, setSelectedApp] = useState('All');
  const [loading, setLoading] = useState(false);

  usePageMeta({
    title: 'Application Release Changelogs | Solomon J',
    description:
      'Version updates, bug fixes, and feature additions across all Solomon J Android applications.',
    path: '/changelogs',
  });

  useEffect(() => {
    async function loadApps() {
      const appData = await getApps();
      setApps(appData);
    }
    loadApps();
  }, []);

  useEffect(() => {
    async function loadLogs() {
      setLoading(true);
      const data = await getChangelogs(selectedApp === 'All' ? '' : selectedApp);
      setChangelogs(data);
      setLoading(false);
    }
    loadLogs();
  }, [selectedApp]);

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-widest text-zinc-500 uppercase">
              Release Logs · All Applications
            </p>
            <h1 className="mt-2 font-heading text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl">
              App Changelog Feed
            </h1>
            <p className="mt-3 text-base text-zinc-600">
              Track version releases, new features, speed improvements, and bug fixes across every Android app.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-50/70 px-4 py-2.5">
            <span className="font-mono text-[11px] font-semibold text-zinc-500 uppercase">Filter App</span>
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
        </div>

        <div className="mt-2">
          {loading ? (
            <div className="border-t border-zinc-200 py-20 text-center">
              <div className="loading-spinner" />
              <p className="mt-3 text-sm text-zinc-500">Loading release logs...</p>
            </div>
          ) : (
            <ReleaseTimeline
              changelogs={changelogs}
              showAppIdentity
              emptyTitle="No Release Logs Found"
              emptyDescription="No changelogs have been posted yet for the selected application."
            />
          )}
        </div>
      </div>
    </div>
  );
}
