import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronUp, MessageSquare, Send, Sparkles, ArrowRight, X } from 'lucide-react';
import { getFeatureRequests, getApps, addFeatureRequest, voteFeature } from '../data/db';
import { getAppMedia } from '../data/appMedia';
import { formatShortDate } from '../config/site';
import { usePageMeta } from '../hooks/usePageMeta';
import CustomDropdown from '../components/CustomDropdown';

const CATEGORIES = ['Feature', 'UI Improvement', 'Performance', 'Security', 'Bug Fix'];
const STATUSES = ['All', 'Under Review', 'Planned', 'In Progress', 'Released'];

const STATUS_PILL = {
  Released: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'In Progress': 'border-cyan-200 bg-cyan-50 text-cyan-700',
  Planned: 'border-blue-200 bg-blue-50 text-blue-700',
};

const CATEGORY_PILL = {
  Feature: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  'UI Improvement': 'border-pink-200 bg-pink-50 text-pink-700',
  Performance: 'border-cyan-200 bg-cyan-50 text-cyan-700',
  Security: 'border-red-200 bg-red-50 text-red-700',
  'Bug Fix': 'border-orange-200 bg-orange-50 text-orange-700',
};

export default function FeatureRequests() {
  const [apps, setApps] = useState([]);
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedApp, setSelectedApp] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [sortBy, setSortBy] = useState('votes');

  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newApp, setNewApp] = useState('');
  const [newCat, setNewCat] = useState('Feature');
  const [submitting, setSubmitting] = useState(false);
  const [votedMap, setVotedMap] = useState({});
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [votingLock, setVotingLock] = useState({});
  const votingRefs = useRef({});

  usePageMeta({
    title: 'Suggest Feature Requests | Solomon J',
    description:
      'Submit and vote on upcoming features for Solomon J Android productivity, finance, and learning apps.',
    path: '/features',
  });

  useEffect(() => {
    async function loadData() {
      const appData = await getApps();
      setApps(appData);
      if (appData.length > 0) {
        setNewApp(appData[0].id);
      }
    }
    loadData();
  }, []);

  const loadFeatures = async () => {
    setLoading(true);
    const appId = selectedApp === 'All' ? '' : selectedApp;
    const status = selectedStatus === 'All' ? '' : selectedStatus;
    const data = await getFeatureRequests(appId, status, sortBy);
    setFeatures(data);
    setLoading(false);
  };

  useEffect(() => {
    loadFeatures();
  }, [selectedApp, selectedStatus, sortBy]);

  useEffect(() => {
    const votes = JSON.parse(localStorage.getItem('my_feature_votes') || '{}');
    setVotedMap(votes);
  }, []);

  const handleVote = async (requestId, type) => {
    if (votingRefs.current[requestId]) return;
    votingRefs.current[requestId] = true;
    setVotingLock((prev) => ({ ...prev, [requestId]: true }));

    const currentVote = votedMap[requestId];
    const isUpvoting = currentVote !== 'up';
    const newVoteType = isUpvoting ? 'up' : null;
    const originalVotedState = currentVote;
    const originalVotesCount = features.find((f) => f.id === requestId)?.votes || 0;

    setVotedMap((prev) => ({ ...prev, [requestId]: newVoteType }));
    setFeatures((prev) =>
      prev.map((f) => {
        if (f.id === requestId) {
          return { ...f, votes: Math.max(0, (f.votes || 0) + (isUpvoting ? 1 : -1)) };
        }
        return f;
      })
    );

    const { data, error } = await voteFeature(requestId, type);

    if (error) {
      setVotedMap((prev) => ({ ...prev, [requestId]: originalVotedState }));
      setFeatures((prev) =>
        prev.map((f) => (f.id === requestId ? { ...f, votes: originalVotesCount } : f))
      );
      console.error('Voting failed:', error);
    } else if (data) {
      setFeatures((prev) =>
        prev.map((f) => (f.id === requestId ? { ...f, votes: data.votes } : f))
      );
      setVotedMap((prev) => {
        const next = { ...prev, [requestId]: newVoteType };
        localStorage.setItem('my_feature_votes', JSON.stringify(next));
        return next;
      });
    }

    votingRefs.current[requestId] = false;
    setVotingLock((prev) => ({ ...prev, [requestId]: false }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDesc.trim() || !newApp || submitting) return;

    setSubmitting(true);
    const { data, error } = await addFeatureRequest({
      title: newTitle.trim(),
      description: newDesc.trim(),
      app_id: newApp,
      category: newCat,
      status: 'Under Review',
      votes: 1,
    });

    if (!error && data) {
      const updatedVotes = { ...votedMap, [data.id]: 'up' };
      localStorage.setItem('my_feature_votes', JSON.stringify(updatedVotes));
      setVotedMap(updatedVotes);

      setNewTitle('');
      setNewDesc('');
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 3000);
      setShowForm(false);
      loadFeatures();
    }
    setSubmitting(false);
  };

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 border-b border-zinc-200 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-widest text-zinc-500 uppercase">
              Community Voting · Feature Board
            </p>
            <h1 className="mt-2 font-heading text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl">
              Feature Requests
            </h1>
            <p className="mt-3 text-base text-zinc-600">
              Suggest new capabilities or upvote existing requests to prioritize upcoming updates.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/roadmap"
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs font-semibold text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-white"
            >
              <span>View Roadmap</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
            >
              {showForm ? <X className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              <span>{showForm ? 'Close Form' : 'Suggest a Feature'}</span>
            </button>
          </div>
        </div>

        {/* Submission Form */}
        {showForm && (
          <form
            onSubmit={handleFormSubmit}
            className="mt-8 max-w-2xl rounded-3xl border border-zinc-200 bg-zinc-50/70 p-6 sm:p-8"
          >
            <h2 className="mb-5 flex items-center gap-2 font-heading text-xl font-bold text-zinc-950">
              <MessageSquare className="h-5 w-5 text-blue-600" />
              <span>Submit Feature Idea</span>
            </h2>

            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                    Select Application
                  </label>
                  <CustomDropdown
                    options={apps.map((app) => ({ value: app.id, label: app.name }))}
                    value={newApp}
                    onChange={setNewApp}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                    Category
                  </label>
                  <CustomDropdown options={CATEGORIES} value={newCat} onChange={setNewCat} />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                  Feature Title
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Export results directly to CSV"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-950 outline-none focus:border-zinc-950"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-600 uppercase">
                  Detailed Explanation
                </label>
                <textarea
                  rows={4}
                  required
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Explain what problem this solves and how it should work..."
                  className="w-full resize-y rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-950 outline-none focus:border-zinc-950"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-zinc-950 px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? 'Submitting...' : 'Submit Suggestion'}</span>
              </button>
            </div>
          </form>
        )}

        {submitSuccess && (
          <div className="mt-6 max-w-2xl rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
            Thank you! Your feature suggestion has been submitted.
          </div>
        )}

        {/* Filter Toolbar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-semibold text-zinc-500 uppercase">App</span>
              <CustomDropdown
                options={[
                  { value: 'All', label: 'All Apps' },
                  ...apps.map((app) => ({ value: app.id, label: app.name })),
                ]}
                value={selectedApp}
                onChange={setSelectedApp}
                style={{ width: '185px' }}
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-semibold text-zinc-500 uppercase">Status</span>
              <CustomDropdown
                options={STATUSES.map((status) => ({
                  value: status,
                  label: status === 'All' ? 'All Statuses' : status,
                }))}
                value={selectedStatus}
                onChange={setSelectedStatus}
                style={{ width: '155px' }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-semibold text-zinc-500 uppercase">Sort</span>
            <CustomDropdown
              options={[
                { value: 'votes', label: 'Most Upvotes' },
                { value: 'newest', label: 'Newest First' },
              ]}
              value={sortBy}
              onChange={setSortBy}
              style={{ width: '155px' }}
            />
          </div>
        </div>

        {/* Requests Feed */}
        <div className="mt-8">
          {loading ? (
            <div className="py-20 text-center">
              <div className="loading-spinner" />
            </div>
          ) : features.length === 0 ? (
            <div className="rounded-3xl border border-zinc-200 bg-zinc-50/70 p-12 text-center">
              <MessageSquare className="mx-auto mb-3 h-9 w-9 text-zinc-400" />
              <h2 className="font-heading text-lg font-bold text-zinc-950">
                No Open Feature Requests Yet
              </h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-zinc-600">
                Have an idea for Ipynb Viewer, EMI Buddy, PDFolio, or Universal Reader? Submit it directly to the roadmap.
              </p>
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Suggest the First Feature</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {features.map((feat) => {
                const isVoted = votedMap[feat.id] === 'up';
                const media = getAppMedia({ id: feat.app_id });
                return (
                  <div
                    key={feat.id}
                    className="flex items-center justify-between gap-5 rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs transition-colors hover:border-zinc-300"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="mb-2.5 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-zinc-800">
                          <img
                            src={media.icon}
                            alt={`${feat.apps?.name || 'App'} icon`}
                            width="16"
                            height="16"
                            className="h-4 w-4 rounded object-cover"
                          />
                          {feat.apps?.name || 'General'}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase ${
                            CATEGORY_PILL[feat.category] || 'border-zinc-200 bg-zinc-50 text-zinc-600'
                          }`}
                        >
                          {feat.category}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase ${
                            STATUS_PILL[feat.status] || 'border-amber-200 bg-amber-50 text-amber-700'
                          }`}
                        >
                          {feat.status}
                        </span>
                        <span className="font-mono text-[11px] text-zinc-400">
                          {formatShortDate(feat.created_at)}
                        </span>
                      </div>

                      <h2 className="font-heading text-lg font-bold text-zinc-950">{feat.title}</h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{feat.description}</p>
                    </div>

                    <button
                      type="button"
                      disabled={votingLock[feat.id]}
                      onClick={() => handleVote(feat.id, 'up')}
                      className={`flex min-w-[62px] shrink-0 flex-col items-center justify-center rounded-2xl border px-3 py-2.5 transition-all ${
                        isVoted
                          ? 'border-zinc-950 bg-zinc-950 text-white'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-400'
                      }`}
                    >
                      <ChevronUp className="h-5 w-5" />
                      <span className="font-mono text-sm font-bold">{feat.votes || 0}</span>
                    </button>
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
