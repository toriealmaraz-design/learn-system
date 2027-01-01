import React, { useState } from 'react';
import { LayoutDashboard, BookOpen, Gamepad2, ShoppingBag, User, Brain, Sun, Moon, LogOut, Menu } from 'lucide-react';

const GROUPS = [
  { title: 'Learn', items: [['/student', 'Dashboard', LayoutDashboard], ['/courses', 'Courses', BookOpen], ['/student/games', 'Games', Gamepad2], ['/nexa', 'Nexa AI', Brain]] },
  { title: 'Account', items: [['/student/orders', 'Orders', ShoppingBag], ['/student/profile', 'Profile', User]] },
];
const TABS = GROUPS[0].items;

const CSS = `
.sh { --bg:#f8fafc; --side:#fff; --line:#e2e8f0; --text:#0f172a; --muted:#475569; --on:#ede9fe; --accent:#6d28d9; min-height:100vh; background:var(--bg); color:var(--text); display:flex; }
.dark .sh { --bg:#0f172a; --side:#0b1120; --line:#1e293b; --text:#fff; --muted:#a8b3c7; --on:#1e1b4b; --accent:#a78bfa; }
.sh-side { display:none; width:15rem; flex-shrink:0; background:var(--side); border-right:1px solid var(--line); padding:1rem .75rem; flex-direction:column; position:sticky; top:0; height:100vh; overflow:auto; }
.sh-logo { font-weight:800; font-size:1.2rem; padding:0 .5rem; }
.sh h6 { margin:1.5rem .75rem .25rem; font-size:.8rem; color:var(--muted); font-weight:600; }
.sh-link { display:flex; align-items:center; gap:.75rem; min-height:2.75rem; padding:0 .75rem; border-radius:10px; color:var(--muted); text-decoration:none; background:none; border:0; width:100%; font:inherit; cursor:pointer; }
.sh .sh-link[aria-current] { background:var(--on); color:var(--accent); font-weight:700; box-shadow:inset 4px 0 0 #7c3aed; }
.sh-main { flex:1; min-width:0; padding-bottom:5.5rem; }
.sh-top { display:flex; justify-content:space-between; align-items:center; padding:.75rem 1rem; background:var(--side); border-bottom:1px solid var(--line); }
.sh-tabs { position:fixed; bottom:0; left:0; right:0; z-index:40; display:grid; grid-template-columns:repeat(5,1fr); background:var(--side); border-top:1px solid var(--line); padding:.25rem .25rem calc(.25rem + env(safe-area-inset-bottom)); }
.sh-tabs .sh-link { flex-direction:column; justify-content:center; gap:.15rem; min-height:3.25rem; padding:0; font-size:.75rem; }
.sh-tabs .sh-link[aria-current] { box-shadow:none; }
.sh-more { position:fixed; right:.5rem; bottom:4.75rem; z-index:50; width:14rem; background:var(--side); border:1px solid var(--line); border-radius:14px; padding:.5rem; }
.sh-logo { background:linear-gradient(90deg,#7c3aed,#0891b2); -webkit-background-clip:text; background-clip:text; color:transparent; }
.sh .sh-me { display:flex; align-items:center; gap:.65rem; text-decoration:none; color:var(--text); }
.sh-side .sh-me { margin-top:1rem; padding:.65rem; background:var(--on); border-radius:14px; }
.sh-avatar { width:2.6rem; height:2.6rem; flex-shrink:0; border-radius:50%; display:grid; place-items:center; color:#fff; font-weight:800; background:linear-gradient(135deg,#7c3aed,#0891b2); box-shadow:0 0 0 2px var(--side),0 0 0 4px #22d3ee; }
.sh-who b, .sh-who small { display:block; line-height:1.3; }
.sh-who small { color:var(--muted); }
.sh-top .sh-who { display:none; }
.sh-topright { display:flex; align-items:center; gap:.9rem; }
.sh-round { width:2.75rem; height:2.75rem; border-radius:50%; border:1px solid var(--line); background:var(--on); color:var(--accent); display:grid; place-items:center; cursor:pointer; }
.sh-theme svg, .sh-round svg { animation:sh-spin .7s cubic-bezier(.3,1.6,.5,1); }
@keyframes sh-spin { from { transform:rotate(-180deg) scale(0); } }
.sh-link svg { transition:transform .2s cubic-bezier(.3,1.8,.5,1); }
.sh-link:hover svg { transform:scale(1.25) rotate(-8deg); }
.sh, .sh-side, .sh-top, .sh-tabs { transition:background-color .6s, color .6s, border-color .6s; }
::view-transition-old(root), ::view-transition-new(root) { animation:none; mix-blend-mode:normal; }
@media (prefers-reduced-motion:reduce) { .sh * { animation:none !important; transition:none !important; } }
.sh :focus-visible { outline:3px solid #22d3ee; outline-offset:2px; }
@media (min-width:768px) { .sh-side { display:flex; } .sh-top, .sh-tabs, .sh-more { display:none; } .sh-main { padding:1rem; } }
`;

export default function StudentShell({ children, name = 'Ama Mensah', path = '/student', dark = false, onToggle = () => {}, onLogout = () => {}, onOpen = () => {} }) {
  const [more, setMore] = useState(false);
  const active = (href) => (href === '/student' ? path === href : path.startsWith(href));
  const item = ([href, label, Icon]) => (
    <a key={href} href={href} className="sh-link" aria-current={active(href) ? 'page' : undefined}
      onClick={(e) => { e.preventDefault(); setMore(false); onOpen(href); }}>
      <Icon size={20} aria-hidden="true" /><span>{label}</span>
    </a>
  );
  const profile = (
    <a href="/student/profile" className="sh-me" onClick={(e) => { e.preventDefault(); onOpen('/student/profile'); }} aria-label={`Profile of ${name}`}>
      <span className="sh-avatar">{name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
      <span className="sh-who"><b>{name}</b><small>View profile</small></span>
    </a>
  );
  const morph = (e) => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || calm) return onToggle();
    const box = e.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height / 2;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const vt = document.startViewTransition(() => new Promise((done) => { onToggle(); setTimeout(done, 60); }));
    vt.ready.then(() => {
      const opts = (pseudoElement) => ({ duration: 850, easing: 'cubic-bezier(.65,0,.25,1)', pseudoElement });
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`], filter: ['blur(10px)', 'blur(0px)'] },
        opts('::view-transition-new(root)'));
      document.documentElement.animate(
        { transform: ['scale(1)', 'scale(1.04)'], filter: ['blur(0px)', 'blur(8px)'] },
        opts('::view-transition-old(root)'));
    });
  };

  const tools = (
    <>
      <button type="button" className="sh-link sh-theme" onClick={morph}>{dark ? <Sun size={20} /> : <Moon size={20} />}{dark ? 'Light mode' : 'Dark mode'}</button>
      <button type="button" className="sh-link" onClick={onLogout}><LogOut size={20} />Log out</button>
    </>
  );

  return (
    <div className="sh">
      <style>{CSS}</style>
      <aside className="sh-side">
        <div className="sh-logo">NexusLearn</div>
        {profile}
        <nav aria-label="Main">
          {GROUPS.map((g) => (<div key={g.title}><h6>{g.title}</h6>{g.items.map(item)}</div>))}
        </nav>
        <div style={{ marginTop: 'auto' }}>{tools}</div>
      </aside>
      <div className="sh-main">
        <header className="sh-top"><span className="sh-logo">NexusLearn</span><span className="sh-topright"><button type="button" className="sh-round" onClick={morph} aria-label={dark ? 'Light mode' : 'Dark mode'}>{dark ? <Sun size={20} /> : <Moon size={20} />}</button>{profile}</span></header>
        <main>{children}</main>
      </div>
      {more && <div className="sh-more">{GROUPS[1].items.map(item)}{tools}</div>}
      <nav className="sh-tabs" aria-label="Main">
        {TABS.map(item)}
        <button type="button" className="sh-link" aria-expanded={more} onClick={() => setMore(!more)}><Menu size={20} />More</button>
      </nav>
    </div>
  );
}
