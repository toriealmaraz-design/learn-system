/**
 * GameShell — shared layout/feedback wrapper for every mini-game.
 * Keeps each game component focused on its mechanics while giving a consistent
 * look, progress, score, and a "back to gallery" exit.
 *
 * Props:
 *  - title, subject (label), band (label)
 *  - onFinish(result) optional
 *  - children: the game body
 */
import React from 'react';

export default function GameShell({
  title,
  subject = 'General',
  band = '',
  children,
  footer,
}) {
  return (
    <div className="gs-shell">
      <style>{GS_CSS}</style>
      <div className="gs-topbar">
        <div className="gs-titles">
          <h2 className="gs-title">{title}</h2>
          <span className="gs-meta">
            {subject}{band ? ` · ${band}` : ''}
          </span>
        </div>
      </div>
      <div className="gs-body">{children}</div>
      {footer && <div className="gs-footer">{footer}</div>}
    </div>
  );
}

const GS_CSS = `
.gs-shell{
  --bg:#0f172a; --panel:#1e293b; --line:rgba(255,255,255,.12);
  --text:#f8fafc; --muted:rgba(248,250,252,.62);
  --accent:#6366f1; --ok:#34d399; --bad:#f87171;
  max-width:720px;margin:0 auto;padding:18px;border-radius:16px;
  background:var(--bg);color:var(--text);
  font-family:system-ui,-apple-system,'Segoe UI',sans-serif;line-height:1.45;
}
.gs-topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;flex-wrap:wrap}
.gs-title{font-size:1.05rem;margin:0;font-weight:700}
.gs-meta{font-size:.75rem;color:var(--muted)}
.gs-body{min-height:180px}
.gs-footer{margin-top:16px;padding-top:12px;border-top:1px solid var(--line);font-size:.78rem;color:var(--muted)}
.gs-btn{
  border:none;border-radius:10px;padding:10px 18px;font-size:.85rem;font-weight:700;
  cursor:pointer;background:var(--accent);color:#fff;
}
.gs-btn:disabled{opacity:.4;cursor:not-allowed}
.gs-btn--ghost{background:transparent;border:1px solid var(--line);color:var(--text)}
.gs-msg{margin-top:12px;font-size:.85rem;min-height:20px}
.gs-ok{color:var(--ok)} .gs-bad{color:var(--bad)}
.gs-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.gs-chip{
  display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:999px;
  background:var(--panel);border:1px solid var(--line);font-size:.82rem;
}
`;

export { GS_CSS };