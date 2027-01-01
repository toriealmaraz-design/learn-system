/**
 * AdminGitHubSearch — search public GitHub repositories (no API key).
 *
 * Runs the search through the local backend proxy (/api/admin/github/search)
 * so the browser never talks to GitHub directly (avoids CORS and keeps the
 * call server-side). Unauthenticated public search is rate-limited by GitHub,
 * so the backend caches results and trims them to a reasonable page size.
 *
 * Results are categorised as game / course / other, and scored against our
 * seven subject areas (English, Math, Science, Computer Skills, Digital
 * Literacy, Artificial Intelligence, Coding). Nothing is copied into the
 * app — an admin can "save" a hit as a catalog entry for review.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Search, Loader2, ExternalLink, Dices, BookOpen, AlertCircle, RefreshCw } from 'lucide-react';

const SUBJECTS = [
  'English',
  'Math',
  'Science',
  'Computer Skills',
  'Digital Literacy',
  'Artificial Intelligence',
  'Coding',
];

const BANDS = ['EP', 'UP', 'JHS', 'NSHS'];

// Subject-scoped queries. Plain keyword search returns mostly huge link-lists,
// so the page suggests queries scoped to a subject to surface real games/courses.
const SUGGESTED_QUERIES = [
  { label: 'Math games', query: 'math game interactive educational' },
  { label: 'Coding for kids', query: 'coding game teach children' },
  { label: 'Science sim', query: 'science interactive simulation educational' },
  { label: 'Reading course', query: 'reading comprehension course' },
  { label: 'Typing practice', query: 'typing practice tutor' },
];

// Friendly labels for the kind of thing we found.
const KIND_STYLES = {
  game: { icon: Dices, label: 'Game', classes: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' },
  course: { icon: BookOpen, label: 'Course', classes: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30' },
  other: { icon: Search, label: 'Other', classes: 'bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/30' },
};

function Badge({ children, classes = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${classes}`}>
      {children}
    </span>
  );
}

export default function AdminGitHubSearch() {
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);
  const [cached, setCached] = useState(false);
  const [savedIds, setSavedIds] = useState(new Set());
  const [saveMsg, setSaveMsg] = useState(null);

  const saveResult = async (r) => {
    try {
      const res = await fetch('/api/v1/admin/catalog/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: r.fullName,
          url: r.url,
          kind: r.kind === 'course' ? 'course' : 'game',
          description: r.description || null,
          subjects: (r.subjects || []).join(','),
          stars: r.stars || 0,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || `Save failed (HTTP ${res.status})`);
      }
      setSavedIds((prev) => new Set(prev).add(r.fullName));
      setSaveMsg({ type: 'ok', text: `Saved "${r.fullName}" to the catalog review queue.` });
    } catch (err) {
      setSaveMsg({ type: 'bad', text: err.message || 'Could not save.' });
    }
  };

  // Keep the last query so a retry is one click.
  const doSearch = async (overrideQuery) => {
    const q = (overrideQuery ?? query).trim();
    if (!q) {
      setError('Type a search term first (e.g. "math game", "typing tutor").');
      return;
    }
    setLoading(true);
    setError(null);
    setCached(false);
    try {
      const res = await fetch('/api/v1/admin/github-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, limit: 30 }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || `Search failed (HTTP ${res.status}).`);
      }
      const data = await res.json();
      setResults(data.results || []);
      setSearched(true);
      setCached(Boolean(data.cached));
    } catch (err) {
      setError(err.message || 'Something went wrong while searching.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  // Search on Enter / button click.
  const onSubmit = (e) => {
    e.preventDefault();
    doSearch();
  };

  const filtered = useMemo(() => {
    return results.filter((r) => {
      if (kindFilter !== 'all' && r.kind !== kindFilter) return false;
      if (subjectFilter !== 'all' && !(r.subjects || []).includes(subjectFilter)) return false;
      return true;
    });
  }, [results, kindFilter, subjectFilter]);

  return (
    <div className="max-w-5xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Search className="w-6 h-6" /> GitHub Game &amp; Course Finder
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-white/60">
          Search public GitHub repositories with no API key. Results are filtered against our
          seven subjects. Nothing is copied — save a hit to review it as a catalog entry.
        </p>
      </header>

      {/* Suggested subject-scoped searches */}
      <div className="mb-4 flex flex-wrap gap-2">
        {SUGGESTED_QUERIES.map((s) => (
          <button
            key={s.query}
            type="button"
            onClick={() => { setQuery(s.query); doSearch(s.query); }}
            disabled={loading}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/10 text-xs font-medium hover:bg-indigo-50 dark:hover:bg-indigo-500/10 hover:border-indigo-400 transition-colors disabled:opacity-60"
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Search form */}
      <form onSubmit={onSubmit} className="mb-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Search GitHub… e.g. "multiplication game", "reading comprehension course"'
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-[#0F172A] text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2"
          >
            {loading ? (<><Loader2 className="w-4 h-4 animate-spin" /> Searching…</>) : (<><Search className="w-4 h-4" /> Search</>)}
          </button>
          <button
            type="button"
            onClick={() => doSearch()}
            disabled={loading}
            title="Search again"
            className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-white/10 text-sm hover:bg-slate-100 dark:hover:bg-white/5"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-2 text-sm">
          <select
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-[#0F172A] text-sm"
          >
            <option value="all">All types</option>
            <option value="game">Games only</option>
            <option value="course">Courses only</option>
            <option value="other">Other</option>
          </select>
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-[#0F172A] text-sm"
          >
            <option value="all">All subjects</option>
            {SUBJECTS.map((s) => (<option key={s} value={s}>{s}</option>))}
          </select>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-white/40 px-1">
            Bands: {BANDS.join(' · ')} · 20 levels each
          </div>
        </div>
      </form>

      {/* Status messages */}
      {error && (
        <div className="mb-4 flex items-start gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
      {searched && !loading && !error && (
        <div className="mb-3 text-xs text-slate-500 dark:text-white/40 flex items-center gap-2">
          {results.length} result{results.length === 1 ? '' : 's'}
          {cached && <Badge classes="bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/30">cached</Badge>}
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500 dark:text-white/40">Searching public GitHub…</div>
      ) : filtered.length === 0 && searched && !error ? (
        <div className="p-8 rounded-xl border border-dashed border-slate-300 dark:border-white/10 text-center text-sm text-slate-500 dark:text-white/40">
          Nothing matched those filters. Try a broader term or clear a filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((r, i) => {
            const style = KIND_STYLES[r.kind] || KIND_STYLES.other;
            const Icon = style.icon;
            return (
              <article
                key={`${r.fullName || r.url || i}`}
                className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111A2E] hover:border-indigo-400/50 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge classes={style.classes}><Icon className="w-3 h-3" />{style.label}</Badge>
                      {r.stars != null && (
                        <Badge classes="bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/30">★ {r.stars}</Badge>
                      )}
                      {r.language && (
                        <Badge classes="bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/30">{r.language}</Badge>
                      )}
                    </div>
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      {r.fullName || r.url}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    {r.description && (
                      <p className="mt-1 text-sm text-slate-600 dark:text-white/70 line-clamp-2">{r.description}</p>
                    )}
                    {(r.subjects || []).length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {r.subjects.map((s) => (
                          <Badge key={s} classes="bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/30">{s}</Badge>
                        ))}
                      </div>
                    )}
                    {r.fitNote && (
                      <p className="mt-2 text-xs text-slate-500 dark:text-white/40">{r.fitNote}</p>
                    )}
                  </div>
                  <div className="flex-shrink-0 flex flex-col items-end gap-1">
                                      <button
                                        type="button"
                                        disabled={savedIds.has(r.fullName)}
                                        onClick={() => saveResult(r)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                          savedIds.has(r.fullName)
                                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 cursor-default'
                                            : 'border border-slate-300 dark:border-white/10 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 hover:border-indigo-400'
                                        }`}
                                        title="Save this repo to the catalog review queue"
                                      >
                                        {savedIds.has(r.fullName) ? '✓ Saved' : 'Save to catalog'}
                                      </button>
                                      {saveMsg && savedIds.has(r.fullName) && (
                                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 max-w-[10rem] text-right">in review queue</span>
                                      )}
                                    </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Catalog review queue (saved from this session) */}
      {saveMsg && (
        <div className={`mb-4 flex items-start gap-2 p-3 rounded-xl text-sm border ${saveMsg.type === 'ok' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'}`}>
          <span>{saveMsg.text}</span>
        </div>
      )}

      {/* Footnote */}
      <p className="mt-6 text-xs text-slate-500 dark:text-white/35">
        Public search only, no API key. GitHub rate-limits anonymous searches, so results may be
        cached briefly. Our subjects: {SUBJECTS.join(' · ')}.
      </p>
    </div>
  );
}