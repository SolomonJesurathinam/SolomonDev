import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apps } from '../data/apps';
import { getAppMedia } from '../data/appMedia';
import { SITE_URL, SUPPORT_EMAIL } from '../config/site';
import { usePageMeta } from '../hooks/usePageMeta';
import {
  ShieldCheck,
  ChevronRight,
  EyeOff,
  Key,
  Globe,
  CheckCircle2,
  Copy,
  Check,
  Mail,
  ArrowUpRight,
} from 'lucide-react';

export default function Privacy() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [copiedUrl, setCopiedUrl] = useState(false);
  const appIdParam = searchParams.get('app');

  // Find app based on parameter, default to first app if not found
  const selectedApp = apps.find((a) => a.id === appIdParam) || apps[0];

  usePageMeta({
    title: selectedApp ? `Privacy Policy - ${selectedApp.name} | Solomon J` : 'Privacy Hub | Solomon J',
    description: `Official Play Store Privacy Policy and Data Safety disclosure for ${selectedApp.name} (${selectedApp.packageId}) built by Solomon J.`,
    path: '/privacy',
  });

  useEffect(() => {
    if (!appIdParam) {
      setSearchParams({ app: selectedApp.id }, { replace: true });
    }
  }, [appIdParam, selectedApp, setSearchParams]);

  const handleAppSelect = (id) => {
    setCopiedUrl(false);
    setSearchParams({ app: id });
  };

  const getAppSafetyFacts = (appId) => {
    switch (appId) {
      case 'wend':
      case 'zip':
        return [
          { icon: <EyeOff size={16} />, label: 'Data Collection', value: 'Zero PII' },
          { icon: <ShieldCheck size={16} />, label: 'Data Storage', value: '100% On-Device' },
          { icon: <Key size={16} />, label: 'Permissions', value: 'Vibration & Network' },
          { icon: <Globe size={16} />, label: 'Internet Use', value: 'AdMob Ads Only' },
        ];
      case 'ipynb-viewer':
        return [
          { icon: <EyeOff size={16} />, label: 'Data Collection', value: 'Zero PII · Ephemeral Cloud' },
          { icon: <ShieldCheck size={16} />, label: 'Data Storage', value: 'On-Device + Optional Cache' },
          { icon: <Key size={16} />, label: 'Permissions', value: 'SAF Files & Network' },
          { icon: <Globe size={16} />, label: 'Internet Use', value: 'Offline-First · Optional Cloud & Ads' },
        ];
      case 'ipynb-viewer-pro':
        return [
          { icon: <EyeOff size={16} />, label: 'Data Collection', value: 'Zero PII · Zero Ads' },
          { icon: <ShieldCheck size={16} />, label: 'Data Storage', value: 'On-Device + Optional Cache' },
          { icon: <Key size={16} />, label: 'Permissions', value: 'SAF Files · Zero AD_ID' },
          { icon: <Globe size={16} />, label: 'Internet Use', value: 'Offline-First · Optional Cloud' },
        ];
      case 'pdfolio':
        return [
          { icon: <EyeOff size={16} />, label: 'Data Collection', value: 'Zero Collection' },
          { icon: <ShieldCheck size={16} />, label: 'Data Storage', value: '100% On-Device' },
          { icon: <Key size={16} />, label: 'Permissions', value: 'Camera & Storage' },
          { icon: <Globe size={16} />, label: 'Internet Use', value: 'Completely Offline' },
        ];
      case 'universal-reader':
        return [
          { icon: <EyeOff size={16} />, label: 'Data Collection', value: 'Zero Collection' },
          { icon: <ShieldCheck size={16} />, label: 'Data Storage', value: '100% On-Device' },
          { icon: <Key size={16} />, label: 'Permissions', value: 'Storage Read-Only' },
          { icon: <Globe size={16} />, label: 'Internet Use', value: 'Completely Offline' },
        ];
      default:
        return [
          { icon: <EyeOff size={16} />, label: 'Data Collection', value: 'Zero Collection' },
          { icon: <ShieldCheck size={16} />, label: 'Data Storage', value: '100% On-Device' },
          { icon: <Key size={16} />, label: 'Permissions', value: 'Zero Required' },
          { icon: <Globe size={16} />, label: 'Internet Use', value: 'Completely Offline' },
        ];
    }
  };

  const renderFormattedText = (text) => {
    if (!text) return null;
    const regex = /(\[.*?\]\(.*?\)|\*\*.*?\*\*|`.*?`)/g;
    const parts = text.split(regex);
    return parts.map((part, i) => {
      if (!part) return null;
      if (part.startsWith('[') && part.includes('](') && part.endsWith(')')) {
        const match = part.match(/^\[(.*?)\]\((.*?)\)$/);
        if (match) {
          const [, linkText, linkUrl] = match;
          return (
            <a
              key={i}
              href={linkUrl}
              target={linkUrl.startsWith('mailto:') ? undefined : '_blank'}
              rel={linkUrl.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
            >
              {linkText}
            </a>
          );
        }
      }
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={i}>{part.slice(1, -1)}</code>;
      }
      return part;
    });
  };

  const renderMarkdown = (text) => {
    if (!text) return null;

    let currentListType = null;
    const listBuffer = [];
    const elements = [];

    const flushList = (keySuffix) => {
      if (listBuffer.length > 0 && currentListType) {
        if (currentListType === 'ul') {
          elements.push(
            <ul key={`ul-${keySuffix}`} className="mb-4 list-disc space-y-1.5 pl-5">
              {[...listBuffer]}
            </ul>
          );
        } else {
          elements.push(
            <ol key={`ol-${keySuffix}`} className="mb-4 list-decimal space-y-1.5 pl-6">
              {[...listBuffer]}
            </ol>
          );
        }
        listBuffer.length = 0;
        currentListType = null;
      }
    };

    const lines = text.split('\n');

    lines.forEach((line, idx) => {
      const trimmedLine = line.trim();

      if (trimmedLine === '---' || trimmedLine === '***') {
        flushList(idx);
        elements.push(<hr key={`hr-${idx}`} className="my-6 border-zinc-200" />);
        return;
      }

      if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
        if (currentListType && currentListType !== 'ul') {
          flushList(idx);
        }
        currentListType = 'ul';
        const itemText = trimmedLine.substring(2);
        listBuffer.push(<li key={`li-${idx}`}>{renderFormattedText(itemText)}</li>);
        return;
      }

      const olMatch = trimmedLine.match(/^(\d+)\.\s+(.*)$/);
      if (olMatch) {
        if (currentListType && currentListType !== 'ol') {
          flushList(idx);
        }
        currentListType = 'ol';
        const itemText = olMatch[2];
        listBuffer.push(<li key={`oli-${idx}`}>{renderFormattedText(itemText)}</li>);
        return;
      }

      flushList(idx);

      if (trimmedLine.startsWith('# ')) {
        elements.push(
          <h2 key={idx} className="!mt-0 !border-b !border-zinc-200 !pb-3 !text-2xl !font-bold !text-zinc-950">
            {renderFormattedText(trimmedLine.substring(2))}
          </h2>
        );
      } else if (trimmedLine.startsWith('## ')) {
        elements.push(<h2 key={idx}>{renderFormattedText(trimmedLine.substring(3))}</h2>);
      } else if (trimmedLine.startsWith('### ')) {
        elements.push(<h3 key={idx}>{renderFormattedText(trimmedLine.substring(4))}</h3>);
      } else if (trimmedLine === '') {
        if (lines[idx - 1]?.trim() !== '') {
          elements.push(<div key={`br-${idx}`} className="h-2" />);
        }
      } else {
        elements.push(
          <p key={idx} className="mb-4">
            {renderFormattedText(trimmedLine)}
          </p>
        );
      }
    });

    flushList('final');
    return elements;
  };

  const siteHost = new URL(SITE_URL).host;
  const displayHost =
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
      ? window.location.host
      : siteHost;

  const directPolicyUrl = `${SITE_URL}/privacy/?app=${selectedApp.id}`;
  const selectedMedia = getAppMedia(selectedApp);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(directPolicyUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold tracking-widest text-zinc-500 uppercase">
            Play Store Compliance · All 11 Applications
          </p>
          <h1 className="mt-2 font-heading text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl">
            Privacy Hub
          </h1>
          <p className="mt-3 text-base text-zinc-600">
            Official, transparent privacy policies and Google Play Data Safety disclosures. Every app runs offline-first with zero forced accounts.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* App Selector Sidebar */}
          <aside className="rounded-3xl border border-zinc-200 bg-zinc-50/70 p-4 lg:col-span-3">
            <div className="mb-3 border-b border-zinc-200/80 px-2 pb-3">
              <h2 className="font-heading text-sm font-bold text-zinc-950">Select Application</h2>
              <p className="mt-0.5 text-xs text-zinc-500">11 verified Play Store policies</p>
            </div>
            <div className="flex flex-col gap-1.5">
              {apps.map((app) => {
                const isSelected = selectedApp.id === app.id;
                const media = getAppMedia(app);
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => handleAppSelect(app.id)}
                    className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-all ${
                      isSelected
                        ? 'border-zinc-950 bg-zinc-950 text-white shadow-xs'
                        : 'border-transparent bg-transparent text-zinc-700 hover:border-zinc-200 hover:bg-white'
                    }`}
                  >
                    <img
                      src={media.icon}
                      alt={`${app.name} icon`}
                      width="34"
                      height="34"
                      className="h-8.5 w-8.5 shrink-0 rounded-xl border border-zinc-200/80 bg-white object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div
                        className={`truncate font-heading text-sm font-bold ${
                          isSelected ? 'text-white' : 'text-zinc-950'
                        }`}
                      >
                        {app.name}
                      </div>
                      <div
                        className={`truncate font-mono text-[11px] ${
                          isSelected ? 'text-zinc-400' : 'text-zinc-500'
                        }`}
                      >
                        {app.packageId || `com.solomonj.${app.id}`}
                      </div>
                    </div>
                    <ChevronRight
                      size={14}
                      className={`shrink-0 ${isSelected ? 'text-white' : 'text-zinc-400'}`}
                    />
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main Policy Reader */}
          <main className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-6">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-6">
              <div className="flex items-center gap-3.5">
                <img
                  src={selectedMedia.icon}
                  alt={`${selectedApp.name} icon`}
                  width="44"
                  height="44"
                  className="h-11 w-11 shrink-0 rounded-2xl border border-zinc-200 bg-zinc-50 object-cover shadow-2xs"
                />
                <div>
                  <h2 className="font-heading text-2xl font-bold tracking-tight text-zinc-950">
                    {selectedApp.name}
                  </h2>
                  <div className="mt-0.5 font-mono text-xs text-zinc-500">
                    {selectedApp.packageId || `com.solomonj.${selectedApp.id}`}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 font-mono text-[11px] font-semibold text-zinc-700 transition-colors hover:border-zinc-400 hover:bg-white"
                >
                  {copiedUrl ? (
                    <>
                      <Check size={13} className="text-emerald-600" />
                      <span>Copied URL</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} />
                      <span>Copy Policy URL</span>
                    </>
                  )}
                </button>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-mono text-[11px] font-semibold text-emerald-700 uppercase">
                  <CheckCircle2 size={13} />
                  <span>Verified Policy</span>
                </span>
              </div>
            </div>

            <div className="privacy-markdown">{renderMarkdown(selectedApp.privacyPolicy)}</div>
          </main>

          {/* Right Data Safety Summary Card */}
          <aside className="flex flex-col gap-5 lg:col-span-3">
            <div className="rounded-3xl border border-zinc-200 bg-zinc-50/70 p-6">
              <div className="mb-5 flex items-center gap-2">
                <ShieldCheck size={18} className="text-emerald-600" />
                <h3 className="font-mono text-xs font-semibold tracking-wider text-zinc-950 uppercase">
                  Data Safety Facts
                </h3>
              </div>

              <div className="flex flex-col gap-4">
                {getAppSafetyFacts(selectedApp.id).map((fact, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700">
                      {fact.icon}
                    </div>
                    <div>
                      <div className="font-mono text-[10.5px] font-semibold text-zinc-500 uppercase">
                        {fact.label}
                      </div>
                      <div className="mt-0.5 text-xs font-bold text-zinc-950">{fact.value}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 border-t border-zinc-200 pt-4 text-xs leading-relaxed text-zinc-600">
                <div className="mb-1 font-semibold text-zinc-950">Compliance Notice</div>
                Hosted in compliance with Google Play Store Guidelines on{' '}
                <span className="font-mono font-semibold text-zinc-900">{displayHost}</span>.
              </div>
            </div>

            <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-white">
              <div className="font-mono text-[10.5px] font-semibold tracking-wider text-zinc-400 uppercase">
                Privacy Requests
              </div>
              <h3 className="mt-1.5 font-heading text-base font-bold text-white">
                Questions or data deletion?
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                Contact support directly with your app name or package ID.
              </p>

              <div className="mt-4 flex flex-col gap-2">
                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=Privacy%20Inquiry:%20${encodeURIComponent(selectedApp.name)}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2 font-mono text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
                >
                  <Mail size={13} />
                  <span>{SUPPORT_EMAIL}</span>
                </a>
                <Link
                  to={`/apps/${selectedApp.id}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white"
                >
                  <span>View App Details</span>
                  <ArrowUpRight size={13} />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
