import React, { useState, useEffect } from 'react';
import { BookOpen, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminLatexLessons() {
  const { api } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [classLevel, setClassLevel] = useState('');
  const [latexSource, setLatexSource] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  async function load() {
    setLoading(true);
    try {
      const r = await api.get('/latex-lessons');
      setItems(r.data?.data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [api]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !latexSource.trim()) return;
    setSaving(true);
    setMessage('');
    try {
      const r = await api.post('/latex-lessons', { title: title.trim(), latexSource, classLevel: classLevel || null });
      setMessage(r.data?.message || 'Saved.');
      setTitle('');
      setLatexSource('');
      await load();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this lesson?')) return;
    try {
      await api.delete(`/latex-lessons/${id}`);
      await load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  }

  return (
    <div className="max-w-4xl animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">LaTeX Lessons</h1>
        <p className="text-slate-400 dark:text-white/40 text-sm mt-1">Upload a LaTeX document and generate questions.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-white/5 rounded-xl p-5 mb-6 space-y-3">
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Title"
          className="w-full bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 text-sm"
          required
        />
        <select
          value={classLevel}
          onChange={e => setClassLevel(e.target.value)}
          className="w-full bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 text-sm"
        >
          <option value="">No class level</option>
          {[1,2,3,4,5,6,7,8,9,10,11,12].map(n => (
            <option key={n} value={`Class ${n}`}>Class {n}</option>
          ))}
        </select>
        <textarea
          value={latexSource}
          onChange={e => setLatexSource(e.target.value)}
          placeholder="Paste LaTeX document here..."
          rows={12}
          className="w-full bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 text-sm font-mono"
          required
        />
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm disabled:opacity-60"
        >
          {saving ? 'Generating…' : 'Create lesson & generate questions'}
        </button>
        {message && <p className="text-sm text-slate-600 dark:text-white/60">{message}</p>}
      </form>

      {loading ? (
        <div className="space-y-2">
          {[1,2,3].map(i => <div key={i} className="h-14 bg-slate-200 dark:bg-white/10 rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(item => (
            <div key={item.id} className="flex items-center gap-3 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-white/5 rounded-xl p-3">
              <BookOpen className="w-5 h-5 text-slate-400" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-900 dark:text-white text-sm truncate">{item.title}</p>
                <p className="text-xs text-slate-400 dark:text-white/40">{item._count?.questions ?? 0} questions</p>
              </div>
              <button onClick={() => handleDelete(item.id)} className="p-2 text-red-400 hover:bg-red-500/10 rounded">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}