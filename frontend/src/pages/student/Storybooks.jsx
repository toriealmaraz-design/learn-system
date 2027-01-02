import React, { useState, useEffect, useRef, useCallback } from 'react';
import { BookOpen, X, Volume2, Download, Share2 } from 'lucide-react';
import axios from 'axios';
import ePub from 'epubjs';
import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

export default function Storybooks() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reader, setReader] = useState(null);
  const [ttsPopup, setTtsPopup] = useState(false);

  useEffect(() => {
    axios.get('/storybooks')
      .then(r => setItems(r.data?.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  function openReader(item) { if (item?.fileUrl) setReader(item); }

  function tryShare(item) {
    if (!item?.fileUrl) return;
    if (navigator.share) {
      navigator.share({ title: item.title, url: item.fileUrl }).catch(() => {});
    } else {
      window.open(item.fileUrl, '_blank');
    }
  }
  function closeReader() { setReader(null); }

  function hasTts() { return 'speechSynthesis' in window; }

  function speakText(text) {
    if (!hasTts()) { setTtsPopup(true); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(u);
  }

  function stopSpeech() { if (hasTts()) window.speechSynthesis.cancel(); }

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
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
              onContextMenu={(e) => { e.preventDefault(); tryShare(item); }}
              onTouchStart={() => { const t = setTimeout(() => tryShare(item), 600); item._t = t; }}
              onTouchEnd={() => { if (item._t) clearTimeout(item._t); }}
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
        <ReaderModal item={reader} onClose={closeReader} onSpeak={speakText} onStop={stopSpeech} />
      )}

      {ttsPopup && (
        <div className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E293B] rounded-xl p-6 max-w-sm w-full">
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Text-to-speech not available</h3>
            <p className="text-sm text-slate-600 dark:text-white/60 mb-4">Your device does not support reading aloud. Download a text-to-speech voice or app to enable this feature.</p>
            <button onClick={() => setTtsPopup(false)} className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm">OK</button>
          </div>
        </div>
      )}
    </div>
  );
}

function ReaderModal({ item, onClose, onSpeak, onStop }) {
  const isPdf = (item.format || '').toLowerCase() === 'pdf' || (item.fileUrl || '').toLowerCase().endsWith('.pdf');
  const isEpub = (item.format || '').toLowerCase() === 'epub' || (item.fileUrl || '').toLowerCase().endsWith('.epub');

  if (!item?.fileUrl) {
    return (
      <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center">
        <div className="bg-white dark:bg-[#1E293B] rounded-xl p-6">
          <p className="text-slate-700 dark:text-white/70 mb-4">No file available for this book.</p>
          <button onClick={onClose} className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm">Close</button>
        </div>
      </div>
    );
  }
  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900 text-white">
        <h2 className="font-medium truncate">{item.title}</h2>
        <div className="flex items-center gap-3">
          <button onClick={() => onSpeak(item.title)} className="flex items-center gap-1 text-sm text-purple-300 hover:text-purple-200">
            <Volume2 className="w-4 h-4" /> Read title
          </button>
          <a href={item.fileUrl} download className="flex items-center gap-1 text-sm text-purple-300 hover:text-purple-200">
            <Download className="w-4 h-4" /> Download
          </a>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto bg-white">
        {isPdf ? <PdfReader url={item.fileUrl} onSpeak={onSpeak} /> : isEpub ? <EpubReader url={item.fileUrl} onSpeak={onSpeak} /> : (
          <iframe src={item.fileUrl} title={item.title} className="w-full h-full border-0" />
        )}
      </div>
    </div>
  );
}

function PdfReader({ url, onSpeak }) {
  const canvasRef = useRef(null);
  const [pdf, setPdf] = useState(null);
  const [page, setPage] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [pageText, setPageText] = useState('');

  useEffect(() => {
    let cancelled = false;
    pdfjsLib.getDocument(url).promise.then(doc => {
      if (cancelled) return;
      setPdf(doc);
      setNumPages(doc.numPages);
    }).catch(err => console.error(err));
    return () => { cancelled = true; };
  }, [url]);

  useEffect(() => {
    if (!pdf) return;
    let cancelled = false;
    pdf.getPage(page).then(p => {
      if (cancelled) return;
      const viewport = p.getViewport({ scale: 1.5 });
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      p.render({ canvasContext: ctx, viewport });
      p.getTextContent().then(tc => {
        if (cancelled) return;
        setPageText(tc.items.map(i => i.str).join(' '));
      });
    });
    return () => { cancelled = true; };
  }, [pdf, page]);

  return (
    <div className="flex flex-col items-center p-4">
      <div className="flex items-center gap-3 mb-3">
        <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1 bg-slate-200 rounded disabled:opacity-50">Prev</button>
        <span className="text-sm">Page {page} / {numPages || '...'}</span>
        <button disabled={page >= numPages} onClick={() => setPage(p => p + 1)} className="px-3 py-1 bg-slate-200 rounded disabled:opacity-50">Next</button>
        <button onClick={() => onSpeak(pageText)} className="px-3 py-1 bg-purple-600 text-white rounded text-sm">Read aloud</button>
      </div>
      <canvas ref={canvasRef} className="max-w-full shadow" />
    </div>
  );
}

function EpubReader({ url, onSpeak }) {
  const ref = useRef(null);
  const renditionRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const book = ePub(url);
    const rendition = book.renderTo(ref.current, { width: '100%', height: '600px' });
    rendition.display().then(() => setReady(true));
    renditionRef.current = rendition;
    return () => { try { book.destroy(); } catch {} };
  }, [url]);

  async function readCurrent() {
    try {
      const contents = renditionRef.current?.getContents?.();
      let text = '';
      if (contents && contents.length) {
        text = contents[0].document?.body?.innerText || '';
      }
      onSpeak(text || 'No text available');
    } catch {
      onSpeak('No text available');
    }
  }

  return (
    <div className="p-4">
      <div className="flex items-center gap-3 mb-3">
        <button onClick={() => renditionRef.current?.prev()} className="px-3 py-1 bg-slate-200 rounded">Prev</button>
        <button onClick={() => renditionRef.current?.next()} className="px-3 py-1 bg-slate-200 rounded">Next</button>
        <button onClick={readCurrent} className="px-3 py-1 bg-purple-600 text-white rounded text-sm">Read aloud</button>
      </div>
      <div ref={ref} className="w-full" />
      {!ready && <p className="text-sm text-slate-400 mt-2">Loading book…</p>}
    </div>
  );
}