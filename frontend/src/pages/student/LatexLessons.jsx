import React, { useState, useEffect } from 'react';
import { BookOpen, CheckCircle, XCircle, Volume2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function LatexLessons() {
  const { api } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/latex-lessons')
      .then(r => setItems(r.data?.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [api]);

  async function openLesson(item) {
    setSelected(item);
    setResult(null);
    setAnswers({});
    setDetail(null);
    setDetailLoading(true);
    try {
      const r = await api.get(`/latex-lessons/${item.id}`);
      setDetail(r.data?.data || null);
    } catch {
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleSubmit() {
    if (!detail) return;
    setSubmitting(true);
    try {
      const r = await api.post(`/latex-lessons/${detail.id}/submit`, { answers });
      setResult(r.data?.data);
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return (
    <div className="max-w-4xl space-y-2">
      {[1,2,3].map(i => <div key={i} className="h-16 bg-slate-200 dark:bg-white/10 rounded-xl animate-pulse" />)}
    </div>
  );

  if (selected && detailLoading) {
    return (
      <div className="max-w-4xl animate-fade-in">
        <div className="h-6 w-40 bg-slate-200 dark:bg-white/10 rounded animate-pulse mb-4" />
        <div className="h-8 w-2/3 bg-slate-200 dark:bg-white/10 rounded animate-pulse mb-2" />
        <div className="h-40 bg-slate-200 dark:bg-white/10 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (selected && !detail) {
    return (
      <div className="max-w-4xl animate-fade-in">
        <button onClick={() => { setSelected(null); setDetail(null); }} className="text-sm text-purple-400 mb-4">← Back to lessons</button>
        <p className="text-slate-400 text-sm">Could not load lesson.</p>
      </div>
    );
  }

  if (selected && detail) {
    return (
      <div className="max-w-4xl animate-fade-in">
        <button onClick={() => { setSelected(null); setDetail(null); setResult(null); }} className="text-sm text-purple-400 mb-4">← Back to lessons</button>
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{detail.title}</h1>
          <button
            onClick={() => {
              if (!('speechSynthesis' in window)) { alert('Text-to-speech is not available on this device.'); return; }
              window.speechSynthesis.cancel();
              const u = new SpeechSynthesisUtterance(detail.latexSource);
              window.speechSynthesis.speak(u);
            }}
            className="flex items-center gap-2 px-3 py-1.5 bg-purple-600 text-white rounded-lg text-sm"
          >
            <Volume2 className="w-4 h-4" /> Play audio
          </button>
        </div>
        <div className="bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-white/10 rounded-xl p-4 mb-6">
          <pre className="text-xs whitespace-pre-wrap text-slate-700 dark:text-white/70">{detail.latexSource}</pre>
        </div>

        {result ? (
          <div className="mb-6">
            <p className="text-lg font-bold text-slate-900 dark:text-white">Score: {result.score} / {result.total}</p>
          </div>
        ) : null}

        <div className="space-y-4">
          {(detail.questions || []).map((q, idx) => {
            const res = result?.results?.find(r => r && r.questionId === q.id);
            return (
              <div key={q.id} className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-white/5 rounded-xl p-4">
                <p className="font-medium text-slate-900 dark:text-white mb-3">{idx + 1}. {q.question}</p>
                <div className="space-y-2">
                  {q.options.map(opt => {
                    const selectedOpt = answers[q.id] === opt;
                    const isCorrect = res?.correctAnswer === opt;
                    const isWrongSelected = res && selectedOpt && !res.correct;
                    return (
                      <label key={opt} className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer ${
                        res ? (isCorrect ? 'border-emerald-500/40 bg-emerald-500/10' : isWrongSelected ? 'border-red-500/40 bg-red-500/10' : 'border-slate-200 dark:border-white/10') : selectedOpt ? 'border-purple-500/40 bg-purple-500/10' : 'border-slate-200 dark:border-white/10'
                      }`}>
                        <input
                          type="radio"
                          name={q.id}
                          value={opt}
                          disabled={!!result}
                          checked={selectedOpt}
                          onChange={() => setAnswers(prev => ({ ...prev, [q.id]: opt }))}
                        />
                        <span className="text-sm text-slate-700 dark:text-white/70">{opt}</span>
                        {res && isCorrect && <CheckCircle className="w-4 h-4 text-emerald-400 ml-auto" />}
                        {res && isWrongSelected && <XCircle className="w-4 h-4 text-red-400 ml-auto" />}
                      </label>
                    );
                  })}
                </div>
                {res?.explanation && (
                  <p className="text-xs text-slate-400 dark:text-white/40 mt-2">{res.explanation}</p>
                )}
              </div>
            );
          })}
        </div>

        {!result && (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="mt-6 px-4 py-2 bg-purple-600 text-white rounded-lg text-sm disabled:opacity-60"
          >
            {submitting ? 'Submitting…' : 'Submit answers'}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-4xl animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">LaTeX Lessons</h1>
        <p className="text-slate-400 dark:text-white/40 text-sm mt-1">Read the document and answer the questions.</p>
      </div>
      {items.length === 0 ? (
        <div className="text-center py-16">
          <BookOpen className="w-12 h-12 text-slate-900 dark:text-white/20 mx-auto mb-3" />
          <p className="text-slate-500 dark:text-white/50 text-sm">No lessons yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(item => (
            <button
              key={item.id}
              onClick={() => openLesson(item)}
              className="w-full text-left bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-white/5 rounded-xl p-4 hover:border-purple-500/40 transition-colors"
            >
              <p className="font-medium text-slate-900 dark:text-white">{item.title}</p>
              <p className="text-xs text-slate-400 dark:text-white/40 mt-1">{item._count?.questions ?? 0} questions</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}