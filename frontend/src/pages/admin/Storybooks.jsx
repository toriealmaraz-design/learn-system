import React, { useState, useEffect } from 'react';
import { BookOpen, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminStorybooks() {
  const { api } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [format, setFormat] = useState('pdf');
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const r = await api.get('/storybooks');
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
    if (!title.trim() || !fileUrl.trim()) return;
    setSaving(true);
    try {
      await api.post('/storybooks', { title: title.trim(), coverImageUrl: coverImageUrl.trim() || null, fileUrl: fileUrl.trim(), format });
      setTitle(''); setCoverImageUrl(''); setFileUrl(''); setFormat('pdf');
      await load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save storybook');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this storybook?')) return;
    try {
      await api.delete(`/storybooks/${id}`);
      await load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  }

  return (
    <div className="max-w-4xl animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Storybooks</h1>
        <p className="text-slate-400 dark:text-white/40 text-sm mt-1">Upload storybooks for students.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-white/5 rounded-xl p-5 mb-6 space-y-3">
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Title"
          className="w-full bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 text-sm"
          required
        />
        <input
          value={coverImageUrl}
          onChange={e => setCoverImageUrl(e.target.value)}
          placeholder="Cover photo URL"
          className="w-full bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 text-sm"
        />
        <input
          value={fileUrl}
          onChange={e => setFileUrl(e.target.value)}
          placeholder="File URL (PDF or ePub)"
          className="w-full bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 text-sm"
          required
        />
        <select
          value={format}
          onChange={e => setFormat(e.target.value)}
          className="w-full bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 text-sm"
        >
          <option value="pdf">PDF</option>
          <option value="epub">ePub</option>
        </select>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Add Storybook'}
        </button>
      </form>

      {loading ? (
        <div className="space-y-2">
          {[1,2,3].map(i => <div key={i} className="h-16 bg-slate-200 dark:bg-white/10 rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(item => (
            <div key={item.id} className="flex items-center gap-3 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-white/5 rounded-xl p-3">
              {item.coverImageUrl ? (
                <img src={item.coverImageUrl} alt={item.title} className="w-10 h-14 object-cover rounded" />
              ) : (
                <div className="w-10 h-14 bg-slate-100 dark:bg-white/5 rounded flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-slate-400" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-900 dark:text-white text-sm truncate">{item.title}</p>
                <p className="text-xs text-slate-400 dark:text-white/40">{item.format}</p>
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