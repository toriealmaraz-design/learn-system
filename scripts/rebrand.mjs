#!/usr/bin/env node
/**
 * NexusLearn rebrand script (skeleton).
 *
 * Usage:
 *   node scripts/rebrand.mjs --src external/<repo> --dest frontend/public/games/<slug> --slug <slug> --type game
 *
 * Applies name/color replacements from branding/brand-tokens.json and injects
 * the NexusLearn theme CSS into HTML files. Manual review is still required.
 */
import fs from 'node:fs';
import path from 'node:path';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => {
    if (a.startsWith('--')) acc.push([a.slice(2), arr[i + 1]]);
    return acc;
  }, [])
);

const src = args.src;
const dest = args.dest;
const slug = args.slug || 'imported';
const type = args.type || 'game';

if (!src || !dest) {
  console.error('Usage: node scripts/rebrand.mjs --src <path> --dest <path> [--slug <name>] [--type game|notes]');
  process.exit(1);
}

const tokens = JSON.parse(fs.readFileSync('branding/brand-tokens.json', 'utf8'));
const root = process.cwd();
const srcPath = path.resolve(root, src);
const destPath = path.resolve(root, dest);

if (!fs.existsSync(srcPath)) {
  console.error('Source not found:', srcPath);
  process.exit(1);
}

function copyDir(s, d) {
  fs.mkdirSync(d, { recursive: true });
  for (const entry of fs.readdirSync(s, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const sp = path.join(s, entry.name);
    const dp = path.join(d, entry.name);
    if (entry.isDirectory()) copyDir(sp, dp);
    else fs.copyFileSync(sp, dp);
  }
}

console.log('[rebrand] copying', srcPath, '->', destPath);
copyDir(srcPath, destPath);

// Apply text replacements to HTML/CSS/JS files
const exts = new Set(['.html', '.css', '.js', '.md', '.json']);
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (exts.has(path.extname(entry.name))) {
      let text = fs.readFileSync(p, 'utf8');
      for (const r of tokens.replacements.names) {
        text = text.split(r.from).join(r.to);
      }
      for (const c of tokens.replacements.colors) {
        text = text.split(c.from).join(c.to);
      }
      fs.writeFileSync(p, text);
    }
  }
}
walk(destPath);

// Inject theme marker
const marker = `\n<!-- Branded for NexusLearn (${slug}, ${type}) -->\n`;
const indexHtml = path.join(destPath, 'index.html');
if (fs.existsSync(indexHtml)) {
  const html = fs.readFileSync(indexHtml, 'utf8');
  if (!html.includes('Branded for NexusLearn')) {
    fs.writeFileSync(indexHtml, html.replace('</head>', marker + '</head>'));
  }
}

// Write BRANDED.md
fs.writeFileSync(path.join(destPath, 'BRANDED.md'),
  `# Branded for NexusLearn\n\nSlug: ${slug}\nType: ${type}\nSource: ${src}\nDate: ${new Date().toISOString()}\n\nManual review required: layouts, images, scripts, theme switching.\n`);

console.log('[rebrand] done. Review output manually before committing.');
