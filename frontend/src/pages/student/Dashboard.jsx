/**
 * Student Dashboard — new NexusLearn design (weaver bird study buddy).
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { fetchEnrollmentsPage, hasMoreEnrollments } from '../../utils/enrollments';

/* The mascot: a weaver bird, drawn for this app. */
function Weaver() {
  return (
    <svg className="sd-bird" viewBox="0 0 160 160" role="img" aria-label="Your study buddy, a weaver bird">
      <path d="M18 138 Q80 126 146 140" stroke="#8b5e34" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M44 104 L16 128 L52 122Z" fill="#d99a00" />
      <ellipse cx="80" cy="94" rx="42" ry="40" fill="#ffd23f" />
      <circle cx="92" cy="58" r="33" fill="#ffd23f" />
      <path d="M66 55 Q76 38 104 44 Q128 52 120 74 Q104 92 82 82 Q66 74 66 55Z" fill="#1f1b2e" />
      <circle cx="100" cy="58" r="9" fill="#fff" /><circle cx="102" cy="59" r="5" fill="#1f1b2e" /><circle cx="104" cy="57" r="1.8" fill="#fff" />
      <path d="M118 62 L144 71 L117 78Z" fill="#ff8a3d" />
      <path className="wing" d="M58 82 Q92 80 96 108 Q72 126 50 106 Q48 90 58 82Z" fill="#f2b000" />
      <path d="M72 132 v8 M94 131 v8" stroke="#ff8a3d" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

const art = (i) => [
  'radial-gradient(circle at 80% 20%, #22d3ee 0 22%, transparent 23%), linear-gradient(135deg,#7c3aed,#312e81)',
  'repeating-linear-gradient(45deg, rgba(255,255,255,.16) 0 10px, transparent 10px 22px), linear-gradient(135deg,#0891b2,#1e1b4b)',
  'radial-gradient(circle at 20% 110%, #f0abfc 0 35%, transparent 36%), linear-gradient(135deg,#6d28d9,#4338ca)',
  'conic-gradient(from 45deg at 75% 60%, #22d3ee, #7c3aed, #1e1b4b, #22d3ee)',
][i % 4];

const PRACTICE = [
  { name: 'Games', note: 'Puzzles and simulations', href: '/student/games' },
  { name: 'PyQuest', note: 'Python exercises', href: '/courses/pyquest/index.html' },
  { name: 'Learn to Code', note: 'Try other languages', href: '/learn-code/index.html' },
];

const CSS = `
.sd { --ink:#0f172a; --paper:transparent; --line:#ddd6fe; --soft:#f5f3ff; --g:#6d28d9; color:var(--ink); background:var(--paper); max-width:70rem; margin:0 auto; padding:1rem; }
.dark .sd { --ink:#fff; --line:#312e81; --soft:#1e1b4b; --g:#a78bfa; }
.sd * { box-sizing:border-box; }
.sd h1 { font-size:clamp(1.6rem,5vw,2.4rem); font-weight:800; margin:0; }
.sd h2 { font-size:1.2rem; font-weight:800; margin:2.25rem 0 .75rem; }
.sd a { color:var(--g); }
.sd-next { margin-top:1.25rem; background:#1e1b4b; color:#fff; border-radius:18px; border-bottom:6px solid #22d3ee; padding:1.5rem; display:flex; flex-wrap:wrap; gap:1rem; align-items:center; justify-content:space-between; }
.sd-next h2 { margin:.25rem 0; font-size:1.6rem; }
.sd .sd-go { background:#7c3aed; color:#fff; font-weight:800; border:0; border-radius:10px; padding:.85rem 1.4rem; text-decoration:none; cursor:pointer; display:inline-block; }
.sd-shelf { display:flex; flex-wrap:wrap; gap:.75rem; align-items:flex-end; border-bottom:10px solid var(--line); padding:0 .5rem; }
.sd .sd-book { position:relative; overflow:hidden; width:calc(33.333% - .5rem); max-width:9rem; height:13rem; border-radius:8px 8px 0 0; color:#fff; text-decoration:none; display:flex; flex-direction:column; justify-content:space-between; padding:.75rem .6rem; }
.sd-book i { position:absolute; left:0; right:0; bottom:0; background:rgba(255,255,255,.22); }
.sd-book strong, .sd-book span { position:relative; overflow-wrap:anywhere; line-height:1.25; }
.sd-rows { list-style:none; margin:0; padding:0; }
.sd-rows li { display:flex; justify-content:space-between; align-items:center; gap:1rem; padding:.75rem 0; border-top:1px solid var(--line); }
.sd-play { display:grid; gap:.75rem; grid-template-columns:repeat(auto-fit,minmax(11rem,1fr)); }
.sd .sd-next .sd-go { background:#22d3ee; color:#0f172a; }
.sd .sd-next { position:relative; overflow:hidden; padding:1.75rem; background:radial-gradient(circle at 90% 0%, rgba(34,211,238,.45), transparent 45%), radial-gradient(circle at 0% 100%, rgba(167,139,250,.5), transparent 50%), #1e1b4b; box-shadow:0 20px 40px -22px #7c3aed; border:0; }
.sd-next::after { content:""; position:absolute; left:0; right:0; bottom:0; height:8px; background:repeating-linear-gradient(90deg,#22d3ee 0 24px,#7c3aed 24px 40px,#f0abfc 40px 48px,#4338ca 48px 64px); }
.sd-ring { width:6.5rem; height:6.5rem; flex-shrink:0; }
.sd-ring circle { fill:none; stroke-width:10; }
.sd-ring .fill { stroke:#22d3ee; stroke-linecap:round; transform:rotate(-90deg); transform-origin:center; animation:sd-draw 1.1s ease-out; }
.sd-ring text { fill:#fff; font-weight:800; font-size:22px; }
@keyframes sd-draw { from { stroke-dasharray:0 264; } }
.sd-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:.75rem; margin-top:1rem; }
.sd-stats div { background:var(--soft); border:1px solid var(--line); border-radius:14px; padding:.75rem 1rem; }
.sd-stats b { display:block; font-size:1.6rem; color:var(--g); }
.sd-grid { display:grid; gap:1rem; grid-template-columns:repeat(auto-fill,minmax(9.5rem,1fr)); }
.sd .sd-card { border:1px solid var(--line); border-radius:16px; overflow:hidden; text-decoration:none; color:var(--ink); background:var(--soft); transition:transform .15s, box-shadow .15s; }
.sd .sd-card:hover { transform:translateY(-3px); box-shadow:0 14px 24px -16px #7c3aed; }
.sd-cover { height:6.5rem; }
.sd-card p { margin:0; padding:.75rem; font-weight:700; line-height:1.3; }
.sd-bar { height:6px; margin:0 .75rem; background:var(--line); border-radius:9px; overflow:hidden; }
.sd-bar i { display:block; height:100%; background:linear-gradient(90deg,#7c3aed,#22d3ee); }
.sd-card small { display:block; padding:.4rem .75rem .75rem; }
.sd { font-family:ui-rounded,'Nunito','Segoe UI',system-ui,sans-serif; }
.sd .sd-next { border-radius:28px; padding:2rem 1.75rem 2.25rem; }
.sd-next h2 { font-size:clamp(1.6rem,4vw,2.3rem); margin:.4rem 0 1rem; }
.sd .sd-go { border-radius:999px; box-shadow:0 5px 0 rgba(0,0,0,.28); }
.sd .sd-go:active { transform:translateY(4px); box-shadow:0 1px 0 rgba(0,0,0,.28); }
.sd-meter { display:flex; align-items:center; gap:.6rem; margin-top:1.25rem; font-weight:800; }
.sd-meter span { width:12rem; max-width:50vw; height:10px; border-radius:9px; background:rgba(255,255,255,.18); overflow:hidden; }
.sd-meter i { display:block; height:100%; background:#22d3ee; }
.sd-buddy { display:flex; flex-direction:column; align-items:center; margin-inline:auto; }
.sd-say { margin:0 0 .25rem; background:#fff; color:#1e1b4b; font-weight:700; padding:.6rem .9rem; border-radius:16px 16px 4px 16px; max-width:14rem; }
.sd-bird { width:9.5rem; height:9.5rem; }
.sd-bird .wing { transform-origin:60px 90px; animation:sd-wave .5s ease-in-out .4s 4 alternate; }
@keyframes sd-wave { to { transform:rotate(-22deg); } }
.sd-stats em { float:right; font-style:normal; font-size:1.6rem; }
.sd-stats div { border-radius:20px; }
.sd-stats div:nth-child(1) { background:rgba(249,115,22,.14); border-color:rgba(249,115,22,.35); }
.sd-stats div:nth-child(2) { background:rgba(124,58,237,.14); border-color:rgba(124,58,237,.35); }
.sd-stats div:nth-child(3) { background:rgba(34,211,238,.14); border-color:rgba(34,211,238,.35); }
.sd .sd-card { border-radius:22px; }
.sd-play a { border:1px solid var(--line); }
@media (max-width:640px) { .sd-buddy { flex-direction:row; align-items:flex-end; } .sd-bird { width:6.5rem; height:6.5rem; } .sd-stats div { padding:.6rem; font-size:.85rem; } .sd-stats em { float:none; display:block; } }
.sd-next > div:not(.sd-sky) { position:relative; z-index:1; }
.sd .sd-next { background:linear-gradient(135deg,#4f46e5,#7c3aed 55%,#0891b2); }
.dark .sd .sd-next { background:linear-gradient(135deg,#0b1026,#1e1b4b 60%,#3b0764); }
.sd-sky { position:absolute; inset:0; pointer-events:none; }
.sd-orb { position:absolute; right:38%; top:1.1rem; width:3rem; height:3rem; border-radius:50%; background:#ffd23f; box-shadow:0 0 0 10px rgba(255,210,63,.22), 0 0 40px #ffd23f; transition:all .9s; animation:sd-float 6s ease-in-out infinite; }
.dark .sd-orb { background:transparent; box-shadow:inset -14px 8px 0 0 #e0e7ff; transform:rotate(-20deg); }
.sd-sky i { position:absolute; width:6px; height:6px; border-radius:50%; background:#fff; opacity:.25; animation:sd-twinkle 2.4s ease-in-out infinite; }
.dark .sd-sky i { box-shadow:0 0 10px 2px #c7d2fe; }
@keyframes sd-twinkle { 50% { opacity:1; transform:scale(1.7); } }
@keyframes sd-float { 50% { translate:0 -9px; } }
.sd-tap { position:relative; background:none; border:0; padding:0; cursor:pointer; }
.sd-float, .sd-hop { display:block; }
.sd-float { animation:sd-float 3.5s ease-in-out infinite; }
.sd-hop { animation:sd-hop .7s cubic-bezier(.3,1.5,.5,1); }
@keyframes sd-hop { 35% { transform:translateY(-30px) rotate(-10deg) scale(1.1); } 65% { transform:translateY(0) scale(1.12,.88); } }
.sd-tap b { position:absolute; left:50%; top:50%; width:9px; height:9px; border-radius:3px; opacity:0; animation:sd-burst .9s ease-out; }
@keyframes sd-burst { from { opacity:1; transform:rotate(var(--a)) translateY(0); } to { opacity:0; transform:rotate(var(--a)) translateY(-95px) scale(.4); } }
.sd-say { animation:sd-pop .45s cubic-bezier(.3,1.7,.5,1); }
@keyframes sd-pop { from { scale:.6; opacity:0; } }
.sd-stats div, .sd-card { animation:sd-rise .6s cubic-bezier(.3,1.4,.5,1) backwards; }
.sd-stats div:nth-child(2), .sd-card:nth-child(2) { animation-delay:.1s; }
.sd-stats div:nth-child(3), .sd-card:nth-child(3) { animation-delay:.2s; }
@keyframes sd-rise { from { opacity:0; translate:0 24px; } }
.sd-stats div:hover em { display:inline-block; animation:sd-wiggle .6s; }
@keyframes sd-wiggle { 30% { rotate:-18deg; scale:1.25; } 65% { rotate:14deg; } }
.sd-cover { background-size:140% 140% !important; transition:background-position .6s, scale .4s; }
.sd-card:hover .sd-cover { scale:1.08; }
.sd-bar i { animation:sd-grow 1.2s ease-out; }
@keyframes sd-grow { from { width:0; } }
@media (prefers-reduced-motion:reduce) { .sd * { animation:none !important; transition:none !important; } }
@media (min-width:1024px) { .sd-cols { display:grid; grid-template-columns:minmax(0,2fr) minmax(0,1fr); gap:2rem; align-items:start; } }
.sd .sd-play a { background:var(--soft); border-radius:12px; padding:1rem; text-decoration:none; display:block; }
.sd-play span { display:block; color:var(--ink); }
.sd form { display:flex; flex-wrap:wrap; gap:.5rem; }
.sd input { flex:1 1 14rem; min-height:3rem; border:2px solid var(--line); border-radius:10px; background:transparent; color:inherit; padding:0 .75rem; }
.sd :focus-visible { outline:3px solid #22d3ee; outline-offset:2px; }
`;

function DashboardView({ name = 'Ama', enrollments = [], freeCourses = [], loading = false, error = '', busyId = null, reply = '', asking = false, onEnroll = () => {}, onAsk = () => {}, onOpen = null, hasMoreEnrollments = false, loadingMoreEnrollments = false, onLoadMoreEnrollments = null }) {
  const [question, setQuestion] = useState('');
  const [taps, setTaps] = useState(0);
  const accessedUnfinished = enrollments.filter((e) => e.lastAccessedAt && (e.progress || 0) < 100);
  const next = [...accessedUnfinished].sort((a, b) => new Date(b.lastAccessedAt || 0) - new Date(a.lastAccessedAt || 0))[0] || null;
  const firstTime = enrollments.length === 0 || !enrollments.some((e) => (e.progress || 0) > 0 || e.lastAccessedAt);
  const streak = Math.max(0, ...enrollments.map((e) => e.streakCount || 0));
  const link = (href) => ({
    href,
    onClick: (ev) => { if (onOpen && !href.endsWith('.html')) { ev.preventDefault(); onOpen(href); } },
  });
  const done = enrollments.filter((e) => e.progress >= 100).length;
  const pct = next?.progress || 0;
  const hour = new Date().getHours();

  if (loading) return <div className="sd" role="status"><style>{CSS}</style>Loading your desk…</div>;

  return (
    <div className="sd">
      <style>{CSS}</style>
      <h1>Good {hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'}, {name}</h1>
      <p>{streak > 0 ? `You are on a ${streak}-day streak.` : 'Finish one lesson today to start a streak.'}</p>
      {error && <p role="alert">{error}</p>}

      <section className="sd-next">
        <div className="sd-sky" aria-hidden="true">
          <span className="sd-orb" />
          {[[8,14],[24,70],[42,10],[55,60],[67,22],[88,68],[34,40],[76,48]].map(([x, y], i) => (
            <i key={i} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.35}s` }} />
          ))}
        </div>
        <div>
          <span>{firstTime ? 'Welcome! Let\'s get started' : next ? 'Pick up where you stopped' : 'Ready for something new?'}</span>
          <h2>{firstTime ? 'Choose your first course' : next ? next.course?.title : 'Choose a course'}</h2>
          <a className="sd-go" {...link(firstTime || !next ? '/courses' : `/student/course/${next.courseId}`)}>
            {firstTime || !next ? 'Browse courses' : 'Continue lesson'}
          </a>
          {next && (
            <div className="sd-meter" role="img" aria-label={`${pct}% done`}>
              <span><i style={{ width: `${pct}%` }} /></span>{pct}%
            </div>
          )}
        </div>
        <div className="sd-buddy">
          <p className="sd-say" role="status" key={taps}>{taps ? ['Tweet! You can do it!', 'Every try makes you smarter.', 'High five!', 'I believe in you.'][(taps - 1) % 4] : firstTime ? 'Welcome! Pick a course to begin.' : !next ? 'Pick a course and let’s begin.' : pct >= 60 ? 'You are close to finishing!' : pct > 0 ? 'Good work. One more lesson?' : 'Your first lesson is waiting.'}</p>
          <button type="button" className="sd-tap" onClick={() => setTaps(taps + 1)} aria-label="Say hello to your study buddy">
            <span key={taps} className={taps ? 'sd-hop' : 'sd-float'}><Weaver /></span>
            {taps > 0 && Array.from({ length: 14 }, (_, i) => (
              <b key={`${taps}-${i}`} style={{ '--a': `${i * 26}deg`, background: ['#22d3ee', '#ffd23f', '#f472b6', '#a78bfa'][i % 4] }} />
            ))}
          </button>
        </div>
      </section>

      <div className="sd-stats" data-tour="student-stats-grid">
        <div><em>🔥</em><b>{streak}</b>day streak</div>
        <div><em>📚</em><b>{enrollments.length - done}</b>in progress</div>
        <div><em>🏆</em><b>{done}</b>finished</div>
      </div>

      <div className="sd-cols">
      <div>
      {enrollments.length > 0 && (
        <section>
          <h2>Your courses</h2>
          <div className="sd-grid">
            {enrollments.map((e, i) => (
              <a key={e.courseId} className="sd-card" {...link(`/student/course/${e.courseId}`)}>
                <div className="sd-cover" style={{ background: art(i) }} aria-hidden="true" />
                <p>{e.course?.title}</p>
                <div className="sd-bar"><i style={{ width: `${e.progress || 0}%` }} /></div>
                <small>{e.progress >= 100 ? 'Finished' : `${e.progress || 0}% done`}</small>
              </a>
            ))}
          </div>
          {hasMoreEnrollments && (
            <div style={{ marginTop: '1rem' }}>
              <button type="button" className="sd-go" disabled={loadingMoreEnrollments} onClick={onLoadMoreEnrollments}>
                {loadingMoreEnrollments ? 'Loading…' : 'Load more courses'}
              </button>
            </div>
          )}
        </section>
      )}

      {freeCourses.length > 0 && (
        <section>
          <h2>Free courses to add</h2>
          <ul className="sd-rows">
            {freeCourses.slice(0, 5).map((c) => (
              <li key={c.id}>
                <span>{c.title}</span>
                <button type="button" className="sd-go" disabled={busyId === c.id} onClick={() => onEnroll(c.id)}>
                  {busyId === c.id ? 'Adding…' : 'Add'}
                </button>
              </li>
            ))}
          </ul>
          <a {...link('/courses')}>See all courses</a>
        </section>
      )}

      </div>
      <div>
      <section>
        <h2>Practise and play</h2>
        <div className="sd-play">
          {PRACTICE.map((p) => (
            <a key={p.name} {...link(p.href)}><strong>{p.name}</strong><span>{p.note}</span></a>
          ))}
        </div>
      </section>

      <section>
        <h2>Ask Nexa for help</h2>
        <form onSubmit={(ev) => { ev.preventDefault(); if (question.trim()) onAsk(question.trim()); }}>
          <input aria-label="Your question" placeholder="What are you stuck on?" value={question} onChange={(ev) => setQuestion(ev.target.value)} />
          <button className="sd-go" disabled={asking}>{asking ? 'Thinking…' : 'Ask'}</button>
        </form>
        <p role="status">{reply}</p>
      </section>
      </div>
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [enrollmentMeta, setEnrollmentMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMoreEnrollments, setLoadingMoreEnrollments] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [nexaReply, setNexaReply] = useState('');
  const [nexaLoading, setNexaLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const cRes = await axios.get('/courses');
        if (!cancelled) setCourses(cRes.data?.data || []);
      } catch {
        if (!cancelled) setCourses([]);
      }
      const token = localStorage.getItem('nexuslearn_token');
      if (token) {
        try {
          const { data, meta } = await fetchEnrollmentsPage(1, 50);
          if (!cancelled) {
            setEnrollments(data);
            setEnrollmentMeta(meta);
          }
        } catch {
          if (!cancelled) {
            setEnrollments([]);
            setEnrollmentMeta(null);
          }
        }
      }
      if (!cancelled) setLoading(false);
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const hasMore = hasMoreEnrollments(enrollmentMeta);
  const handleLoadMoreEnrollments = async () => {
    if (!hasMore || loadingMoreEnrollments) return;
    const nextPage = (enrollmentMeta?.currentPage || 1) + 1;
    setLoadingMoreEnrollments(true);
    try {
      const { data, meta } = await fetchEnrollmentsPage(nextPage, enrollmentMeta?.itemsPerPage || 50);
      setEnrollments(prev => [...prev, ...data]);
      setEnrollmentMeta(meta);
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to load more enrollments');
    } finally {
      setLoadingMoreEnrollments(false);
    }
  };

  const enrolledIds = new Set(enrollments.map(e => e.courseId));
  const freeCourses = courses.filter(c => !enrolledIds.has(c.id));

  const handleEnroll = async (courseId) => {
    const token = localStorage.getItem('nexuslearn_token');
    if (!token) { window.location.href = '/login'; return; }
    setBusyId(courseId);
    try {
      await axios.post(`/courses/${courseId}/enroll`, {}, { headers: { Authorization: `Bearer ${token}` } });
      const cRes = await axios.get('/courses');
      setCourses(cRes.data?.data || []);
      const { data, meta } = await fetchEnrollmentsPage(1, 50);
      setEnrollments(data);
      setEnrollmentMeta(meta);
    } catch (e) {
      alert(e.response?.data?.message || 'Enrollment failed');
    } finally {
      setBusyId(null);
    }
  };

  const handleAsk = async (q) => {
    if (nexaLoading) return;
    setNexaLoading(true);
    setNexaReply('');
    try {
      const token = localStorage.getItem('nexuslearn_token');
      const res = await axios.post('/nexa/chat', {
        prompt: q,
        conversationId,
      }, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
      const data = res.data?.data || res.data;
      setNexaReply(data?.reply || 'No response received.');
      if (data?.conversationId) setConversationId(data.conversationId);
    } catch (e) {
      setNexaReply(e.response?.data?.message || 'Sorry, Nexa is unavailable right now. Please try again later.');
    } finally {
      setNexaLoading(false);
    }
  };

  return (
    <DashboardView
      name={user?.fullName?.split(' ')[0] || 'Learner'}
      enrollments={enrollments}
      freeCourses={freeCourses}
      loading={loading}
      busyId={busyId}
      reply={nexaReply}
      asking={nexaLoading}
      onEnroll={handleEnroll}
      onAsk={handleAsk}
      onOpen={(href) => navigate(href)}
      hasMoreEnrollments={hasMore}
      loadingMoreEnrollments={loadingMoreEnrollments}
      onLoadMoreEnrollments={handleLoadMoreEnrollments}
    />
  );
}
