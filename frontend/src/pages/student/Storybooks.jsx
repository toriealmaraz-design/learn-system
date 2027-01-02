import React, { useState, useEffect } from 'react';
import { BookOpen, X } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

export default function Storybooks() {
  const { api } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reader, setReader] = useState(null);

  useEffect(() => {
    axios.get('/storybooks')
      .then(r => setItems(r.data?.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  function openReader(item) {
    setReader(item);
  }

  function closeReader() {
    setReader(null);
  }

  const isPdf = (item) => (item?.format || '').toLowerCase() === 'pdf' || (item?.fileUrl || '').toLowerCase().endsWith('.pdf');
  const isEpub = (item) => (item?.format || '').toLowerCase() === 'epub' || (item?.fileUrl || '').toLowerCase().endsWith('.epub');

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Storybooks</h1>
        <p className="text-slate-400 dark:text-white/40 text-sm mt-1">Read storybooks with pictures and words.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="aspect-[3/4] bg-slate-100 dark:bg-white/5 rounded-xl animate-pulse" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16">
          <BookOpen className="w-12 h-12 text-slate-900 dark:text-white/20 mx-auto mb-3" />
          <p className="text-slate-500 dark:text-white/50 text-sm">No storybooks yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => openReader(item)}
              className="group bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden text-left hover:border-purple-500/40 transition-colors"
            >
              <div className="aspect-[3/4] bg-slate-50 dark:bg-[#0F172A] overflow-hidden">
                {item.coverImageUrl ? (
                  <img src={item.coverImageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <BookOpen className="w-10 h-10 text-slate-900 dark:text-white/20" />
                  </div>
                )}
              </div>
              <div className="p-3">
                <p className="font-medium text-slate-900 dark:text-white text-sm line-clamp-2">{item.title}</p>
                <p className="text-xs text-slate-400 dark:text-white/40 mt-1 uppercase">{item.format || 'book'}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {reader && (
        <div className="fixed inset-0 z-50 bg-black/80 flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 bg-slate-900 text-white">
            <h2 className="font-medium truncate">{reader.title}</h2>
            <div className="flex items-center gap-3">
              <a href={reader.fileUrl} target="_blank" rel="noreferrer" className="text-sm text-purple-300 hover:text-purple-200">
                Open in new tab
              </a>
              <button onClick={closeReader} className="p-1 hover:bg-white/10 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="flex-1 bg-white">
            {isPdf(reader) ? (
              <iframe src={reader.fileUrl} title={reader.title} className="w-full h-full border-0" />
            ) : isEpub(reader) ? (
              <div className="h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
                <BookOpen className="w-12 h-12 text-slate-400" />
                <p className="text-slate-600">This ePub can be downloaded and opened in an ePub reader.</p>
                <a href={reader.fileUrl} download className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm">Download ePub</a>
              </div>
            ) : (
              <iframe src={reader.fileUrl} title={reader.title} className="w-full h-full border-0" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}