import{A as e,E as t,J as n,N as r,P as i,Q as a,R as o,T as s,V as c,W as l,X as u,Y as d,a as f,at as p,b as m,ct as h,d as g,f as _,ft as v,g as y,h as b,ht as x,l as S,m as C,o as w,ot as T,p as E,q as D,u as O,w as k,y as A,yt as j,z as M}from"./index-DQl6mEHz.js";import{S as N,a as P,b as F,c as I,d as L,f as ee,h as te,l as R,m as ne,n as re,o as ie,p as z,r as ae,u as B,v as oe,x as se,y as V}from"./blocks-D8-Xp-0Y.js";var H=j(),U=`import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
`,W=`body {
  font: 1rem/1.5 system-ui, sans-serif;
  margin: 2rem;
  color: #1f2933;
}

button {
  font: inherit;
  padding: 0.5rem 1rem;
}

li {
  margin-block: 0.25rem;
}
`,G={html:{"index.html":`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>My page</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Hello</h1>
    <p>Change me, and watch the page.</p>
    <button>Pressed <span>0</span> times</button>
    <script src="app.js"><\/script>
  </body>
</html>
`,"style.css":W,"app.js":`const count = document.querySelector('button span');

document.querySelector('button').addEventListener('click', () => {
  count.textContent = Number(count.textContent) + 1;
});
`},react:{"src/App.jsx":`import { useState } from 'react';

export default function App() {
  const [items, setItems] = useState(['Tea', 'Bread']);
  const [text, setText] = useState('');

  function add(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setItems([...items, text.trim()]);
    setText('');
  }

  return (
    <main>
      <h1>Shopping list</h1>
      <form onSubmit={add}>
        <label>
          What else? <input value={text} onChange={(e) => setText(e.target.value)} />
        </label>{' '}
        <button>Add</button>
      </form>
      <ul>
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </main>
  );
}
`,"src/style.css":W,"src/main.jsx":U},vue:{"src/App.vue":`<script setup>
import { computed, ref } from 'vue';

const people = ref(2);
const bill = ref(48);
const each = computed(() => (bill.value / people.value).toFixed(2));
<\/script>

<template>
  <main>
    <h1>Split the bill</h1>
    <p><label>Total <input v-model.number="bill" type="number" /></label></p>
    <p><label>People <input v-model.number="people" type="number" min="1" /></label></p>
    <p>Each pays <b>{{ each }}</b></p>
  </main>
</template>

<style scoped>
main {
  font: 1rem/1.5 system-ui, sans-serif;
  margin: 2rem;
}
</style>
`,"src/main.js":`import { createApp } from 'vue';
import App from './App.vue';

createApp(App).mount('#app');
`},svelte:{"src/App.svelte":`<script>
  let minutes = $state(25);
  let sessions = $state(4);
  let total = $derived((minutes * sessions) / 60);
<\/script>

<main>
  <h1>Focus time</h1>
  <p><label>Minutes each <input type="range" min="5" max="60" bind:value={minutes} /> {minutes}</label></p>
  <p><label>Sessions <input type="number" min="1" bind:value={sessions} /></label></p>
  <p>That's {total.toFixed(1)} hours.</p>
</main>

<style>
  main {
    font: 1rem/1.5 system-ui, sans-serif;
    margin: 2rem;
  }
</style>
`,"src/main.js":`import { mount } from 'svelte';
import App from './App.svelte';

mount(App, { target: document.getElementById('app') });
`},angular:{"src/app.ts":`import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: \`
    <main>
      <h1>Packing list</h1>
      @for (item of items(); track item.name) {
        <p>
          <label>
            <input type="checkbox" [checked]="item.packed" (change)="toggle(item.name)" />
            {{ item.name }}
          </label>
        </p>
      }
      <p>{{ left() }} still to pack</p>
    </main>
  \`,
  styles: \`
    main {
      font: 1rem/1.5 system-ui, sans-serif;
      margin: 2rem;
    }
  \`,
})
export class App {
  items = signal([
    { name: 'Passport', packed: false },
    { name: 'Charger', packed: true },
    { name: 'Rain jacket', packed: false },
  ]);
  left = computed(() => this.items().filter((x) => !x.packed).length);

  toggle(name: string) {
    this.items.update((all) => all.map((x) => (x.name === name ? { ...x, packed: !x.packed } : x)));
  }
}
`,"src/main.ts":`import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App).catch((error) => console.error(error));
`},next:{"app/page.jsx":`import { addNote } from './actions';
import { getNotes } from '../lib/notes';
import Counter from './counter';

export default async function Page() {
  const notes = await getNotes();

  return (
    <main>
      <h1>Guest book</h1>
      <form action={addNote}>
        <label>
          Leave a note <input name="text" required />
        </label>{' '}
        <button>Sign</button>
      </form>
      <ul>
        {notes.map((note) => (
          <li key={note.id}>{note.text}</li>
        ))}
      </ul>
      <Counter />
    </main>
  );
}
`,"app/layout.jsx":`import Link from 'next/link';
import './globals.css';

export const metadata = { title: 'Guest book' };

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Home</Link> <Link href="/about">About</Link>
        </nav>
        {children}
      </body>
    </html>
  );
}
`,"app/about/page.jsx":`export default function About() {
  return <h1>About this guest book</h1>;
}
`,"app/counter.jsx":`'use client';

import { useState } from 'react';

export default function Counter() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>Waved {n} times</button>;
}
`,"app/actions.js":`'use server';

import { revalidatePath } from 'next/cache';
import { saveNote } from '../lib/notes';

export async function addNote(form) {
  const text = String(form.get('text') ?? '').trim();
  if (!text || text.length > 200) return;
  saveNote(text);
  revalidatePath('/');
}
`,"lib/notes.js":`import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('notes.db');
db.exec('create table if not exists notes (id integer primary key, text text not null)');

export async function getNotes() {
  return db.prepare('select id, text from notes order by id desc').all();
}

export function saveNote(text) {
  db.prepare('insert into notes (text) values (?)').run(text);
}
`,"app/globals.css":W},api:{"server.js":`import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('books.db');
db.exec('create table if not exists books (id integer primary key, title text not null)');
db.prepare('insert into books (title) values (?)').run('The Left Hand of Darkness');

const app = new Hono();

app.get('/', (c) => c.text('Try GET /books, or POST one.'));

app.get('/books', (c) => c.json(db.prepare('select * from books').all()));

app.post('/books', async (c) => {
  const { title } = await c.req.json();
  if (!title) return c.json({ error: 'title is required' }, 422);
  const { lastInsertRowid } = db.prepare('insert into books (title) values (?)').run(title);
  return c.json({ id: lastInsertRowid, title }, 201);
});

serve({ fetch: app.fetch, port: 3000 }, () => console.log('Listening on http://localhost:3000'));
`},fullstack:{"src/App.jsx":`import { useEffect, useState } from 'react';

export default function App() {
  const [tasks, setTasks] = useState(null);
  const [title, setTitle] = useState('');

  useEffect(() => {
    fetch('/api/tasks')
      .then((r) => r.json())
      .then(setTasks);
  }, []);

  async function add(e) {
    e.preventDefault();
    const response = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ title }),
    });
    if (!response.ok) return;
    const task = await response.json();
    setTasks([...tasks, task]);
    setTitle('');
  }

  if (!tasks) return <p>Loading</p>;
  return (
    <main>
      <h1>Team tasks</h1>
      <ul>
        {tasks.map((t) => (
          <li key={t.id}>{t.title}</li>
        ))}
      </ul>
      <form onSubmit={add}>
        <label>
          New task <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>{' '}
        <button>Add</button>
      </form>
    </main>
  );
}
`,"server/index.js":`import { Hono } from 'hono';
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('tasks.db');
db.exec('create table if not exists tasks (id integer primary key, title text not null)');
db.prepare('insert into tasks (title) values (?)').run('Water the plants');

const app = new Hono().basePath('/api');

app.get('/tasks', (c) => c.json(db.prepare('select * from tasks').all()));

app.post('/tasks', async (c) => {
  const { title } = await c.req.json();
  if (!title?.trim()) return c.json({ error: 'A task needs a title' }, 422);
  const { lastInsertRowid: id } = db.prepare('insert into tasks (title) values (?)').run(title.trim());
  return c.json({ id, title: title.trim() }, 201);
});

export default app;
`,"src/style.css":W,"src/main.jsx":U}},ce=(e=``)=>e.trim().split(/\s+/).filter(Boolean).length,K=(e=``)=>{try{let t=new URL(e.trim());return t.protocol===`https:`||t.protocol===`http:`?t.href:``}catch{return``}};function le(e,t,n,r){let i=Object.fromEntries((e.fields??[]).filter(e=>e.kind!==`picture`).map(e=>[e.key,e.kind===`link`?!!K(n[e.key]):ce(n[e.key])>=(e.min??8)]));return{fields:i,all:Object.values(i).every(Boolean)&&(e.checks??[]).every((e,n)=>r.includes(`${t}.${n}`))}}function ue(e,t,n=e.milestones.length){let r=new Map;for(let[i,a]of e.milestones.entries())for(let e of a.fields??[]){if(!e.head||e.kind===`picture`&&i>=n)continue;let a=r.get(e.head)??{head:e.head,parts:[]},o=e.kind===`picture`?e.label:e.kind===`link`?K(t[e.key]):(t[e.key]??``).trim();o&&a.parts.push({kind:e.kind,label:e.label,text:o}),r.set(e.head,a)}return[...r.values()].filter(e=>e.parts.some(e=>e.kind!==`picture`))}var q=(e,t,n)=>`# ${e}

${t}

${n.map(e=>`## ${e.head}

${e.parts.map(e=>e.kind===`picture`?`[Picture: ${e.text}]`:e.kind===`link`?`[${e.label}](${e.text})`:e.text).join(`

`)}`).join(`

`)}
`,J=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),de=(e,t,n,r)=>`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${J(e)}</title>
<meta name="description" content="${J(t)}">
<style>
:root { color-scheme: light dark; --ink: #1b1d22; --soft: #5b606b; --page: #ffffff; --line: #dcdfe5; }
@media (prefers-color-scheme: dark) { :root { --ink: #eceef2; --soft: #a5abb8; --page: #14161a; --line: #343944; } }
* { box-sizing: border-box; }
body { margin: 0; background: var(--page); color: var(--ink); font: 1.125rem/1.6 system-ui, sans-serif; }
main { max-width: 42rem; margin: 0 auto; padding: clamp(2rem, 8vw, 6rem) 1.25rem; }
h1 { font-size: clamp(2.25rem, 7vw, 3.75rem); line-height: 1.05; letter-spacing: -0.03em; margin: 0 0 1rem; text-wrap: balance; }
h2 { font-size: 1.5rem; line-height: 1.2; letter-spacing: -0.015em; margin: 3.5rem 0 0.75rem; }
p { margin: 0 0 1rem; }
.intro { font-size: 1.25rem; color: var(--soft); }
figure { margin: 2rem 0; }
figure div { display: grid; place-items: center; aspect-ratio: 16 / 10; border: 1px dashed var(--line); border-radius: 12px; color: var(--soft); padding: 1rem; text-align: center; }
img { display: block; width: 100%; height: auto; border-radius: 12px; }
a { color: inherit; text-underline-offset: 0.2em; }
</style>
</head>
<body>
<main>
<h1>${J(e)}</h1>
<p class="intro">${J(t)}${n?` By ${J(n)}.`:``}</p>
${r.map(e=>`<h2>${J(e.head)}</h2>
${e.parts.map(e=>e.kind===`picture`?`<!-- Replace this figure's div with <img src="your-file.webp" alt="What the picture shows" width="1600" height="1000"> -->
<figure><div>${J(e.text)}</div></figure>`:e.kind===`link`?`<p><a href="${J(e.text)}">${J(e.label)}</a></p>`:e.text.split(/\n{2,}/).map(e=>`<p>${J(e).replace(/\n/g,`<br>`)}</p>`).join(`
`)).join(`
`)}`).join(`
`)}
</main>
</body>
</html>
`,Y=p(),et=(e,t,n)=>{let r=URL.createObjectURL(new Blob([e],{type:n}));Object.assign(document.createElement(`a`),{href:r,download:t}).click(),setTimeout(()=>URL.revokeObjectURL(r),1e3)},tt=e=>e.toLowerCase().replace(/[^a-z0-9]+/g,`-`).replace(/^-|-$/g,``).slice(0,50)||`case-study`;function nt({p:e}){let t=`pf:${e.id}/`,i=c(e=>e.notes),a=c(e=>e.settings.name),s=c(t=>t.projects[e.id]),[u,d]=o(`pf/${e.id}`,[]),f=H.useMemo(()=>Object.fromEntries(Object.entries(i).filter(([e])=>e.startsWith(t)).map(([e,n])=>[e.slice(t.length),n])),[i,t]),p=Math.min(s?.step??0,e.milestones.length),[_,v]=H.useState(Math.min(p,e.milestones.length-1)),[y,b]=H.useState(0),S=H.useRef(null),T=!!s?.done,E=e.milestones[_],O=le(E,_,f,u),j=H.useMemo(()=>ue(e,f,p+1),[e,f,p]),M=f.name?.trim()||e.title;A(e.title);let N=e=>{v(e),b(0),requestAnimationFrame(()=>S.current?.scrollIntoView({block:`start`}))},P=()=>{if(_===p&&!T){let t=_===e.milestones.length-1;r(n=>({...n,projects:{...n.projects,[e.id]:{...n.projects[e.id],step:_+1,at:new Date().toISOString(),...t?{done:x()}:{}}}})),k(t?h.interview*2:h.code*2)}_<e.milestones.length-1?N(_+1):requestAnimationFrame(()=>document.getElementById(`case-study`)?.scrollIntoView({block:`start`}))},F=e=>d(u.includes(e)?u.filter(t=>t!==e):[...u,e]),L=[E.fields.filter(e=>e.kind!==`picture`&&!O.fields[e.key]).length,E.checks.length-E.checks.filter((e,t)=>u.includes(`${_}.${t}`)).length];return Y.jsxs(`div`,{className:`page project pfpage l-${e.line}`,children:[Y.jsxs(`a`,{className:`crumb`,href:`#/build`,children:[Y.jsx(l,{n:`back`,s:16}),`Build`]}),Y.jsx(w,{title:e.title,side:Y.jsx(g,{id:`j:${e.id}`,what:`project`}),children:e.pitch}),Y.jsxs(`p`,{className:`meta`,children:[`A portfolio piece, made in Figma or any design tool. You'll practise `,e.skills.join(`, `),`. About `,e.hours,` hours.`]}),Y.jsxs(`details`,{className:`brief`,open:!p,children:[Y.jsx(`summary`,{children:`The brief`}),Y.jsx(D,{html:e.intro})]}),Y.jsxs(`section`,{className:`pfsubject`,children:[Y.jsx(`h2`,{children:`Choose your subject`}),Y.jsx(`p`,{children:`Pick a real business, person or place you can reach. A piece nobody else has beats a copy of this list, so use these as a start.`}),Y.jsx(`ul`,{children:e.subjects.map(e=>Y.jsx(`li`,{children:Y.jsxs(`button`,{"aria-pressed":f.name===e.title,onClick:()=>I(`${t}name`,e.title),children:[Y.jsx(`b`,{children:e.title}),Y.jsx(`span`,{children:e.text})]})},e.title))}),Y.jsxs(`label`,{children:[Y.jsx(`b`,{children:`Your project's name`}),Y.jsx(`input`,{value:f.name??``,maxLength:80,onChange:e=>I(`${t}name`,e.target.value),placeholder:`Your own idea goes here`})]})]}),Y.jsxs(`div`,{className:`milestones`,ref:S,children:[Y.jsx(`ol`,{"aria-label":`Stages`,children:e.milestones.map((e,t)=>Y.jsx(`li`,{className:t<p||T?`done`:t===p?`now`:``,children:Y.jsxs(`button`,{"aria-pressed":t===_,disabled:t>p&&!T,onClick:()=>N(t),children:[Y.jsx(`i`,{}),e.title]})},e.title))}),Y.jsxs(`div`,{className:`pfstage`,children:[Y.jsx(`h2`,{children:E.title}),Y.jsx(D,{html:E.brief}),E.fields.some(e=>e.kind!==`picture`)&&Y.jsx(`div`,{className:`pffields`,children:E.fields.map(e=>e.kind!==`picture`&&Y.jsxs(`label`,{children:[Y.jsx(`b`,{children:e.label}),e.help&&Y.jsx(n,{html:e.help}),e.kind===`link`?Y.jsx(`input`,{type:`url`,inputMode:`url`,value:f[e.key]??``,placeholder:`https://`,"aria-invalid":!!f[e.key]&&!O.fields[e.key],onChange:n=>I(t+e.key,n.target.value)}):Y.jsx(`textarea`,{rows:4,value:f[e.key]??``,onChange:n=>I(t+e.key,n.target.value)})]},e.key))}),E.fields.some(e=>e.kind===`picture`)&&Y.jsxs(`p`,{className:`pfkeep`,children:[Y.jsx(l,{n:`download`,s:16}),Y.jsxs(`span`,{children:[`Save for your case study:`,` `,E.fields.filter(e=>e.kind===`picture`).map(e=>e.label).join(`; `),`.`]})]}),Y.jsx(`h3`,{children:`Is it good enough?`}),Y.jsx(`p`,{className:`quietnote`,children:`Tick a line only when you could show it to someone.`}),Y.jsx(`ul`,{className:`pfbar`,children:E.checks.map((e,t)=>Y.jsx(`li`,{children:Y.jsxs(`label`,{children:[Y.jsx(`input`,{type:`checkbox`,checked:u.includes(`${_}.${t}`),onChange:()=>F(`${_}.${t}`)}),Y.jsxs(`span`,{children:[Y.jsx(n,{html:e.text}),e.why&&Y.jsx(`small`,{children:Y.jsx(n,{html:e.why})})]})]})},t))}),Y.jsxs(`div`,{className:`row`,children:[Y.jsx(`button`,{disabled:!O.all,onClick:P,children:_<e.milestones.length-1?_<p||T?`Next stage`:`Finish this stage`:T?`See the case study`:`Finish the piece`}),y<E.hints.length&&Y.jsx(`button`,{className:`quiet`,onClick:()=>b(y+1),children:y?`Another tip`:`Stuck? Get a tip`}),!O.all&&Y.jsx(`span`,{className:`hintline`,children:[L[0]?`${L[0]} ${L[0]===1?`answer`:`answers`} to write`:``,L[1]?`${L[1]} to tick`:``].filter(Boolean).join(`, `)})]}),E.hints.slice(0,y).map((e,t)=>Y.jsx(`div`,{className:`pftip`,children:Y.jsx(D,{html:e})},t)),(_<p||T)&&Y.jsx(ie,{html:E.why,ok:!0})]})]}),Y.jsxs(`section`,{className:`pfstudy`,id:`case-study`,children:[Y.jsx(`h2`,{children:`Your case study so far`}),Y.jsx(`p`,{children:`This is built from what you write above. It's a first draft: put it in your own words and add the pictures before anyone sees it.`}),j.length?Y.jsxs(Y.Fragment,{children:[Y.jsxs(`article`,{children:[Y.jsx(`h3`,{children:M}),j.map(e=>Y.jsxs(`div`,{children:[Y.jsx(`h4`,{children:e.head}),e.parts.map((e,t)=>e.kind===`picture`?Y.jsxs(`p`,{className:`pfslot`,children:[`Picture: `,e.text]},t):e.kind===`link`?Y.jsx(`p`,{children:Y.jsx(`a`,{href:e.text,target:`_blank`,rel:`noopener noreferrer`,children:e.label})},t):e.text.split(/\n{2,}/).map((e,n)=>Y.jsx(`p`,{children:e},`${t}.${n}`)))]},e.head))]}),Y.jsxs(`div`,{className:`row`,children:[Y.jsxs(`button`,{onClick:()=>et(de(M,e.pitch,a,j),`${tt(M)}.html`,`text/html`),children:[Y.jsx(l,{n:`download`,s:18}),`Download as a web page`]}),Y.jsx(`button`,{className:`quiet`,onClick:()=>et(q(M,e.pitch,j),`${tt(M)}.md`,`text/markdown`),children:`Download as text`}),Y.jsx(`button`,{className:`quiet`,onClick:()=>navigator.clipboard.writeText(q(M,e.pitch,j)).then(()=>m(`Copied. Paste it into your portfolio.`),()=>m(`Your browser didn't allow copying. Download it instead.`)),children:`Copy`})]})]}):Y.jsx(`p`,{className:`empty`,children:`Nothing yet. Your first answers will appear here.`}),T&&e.stretch&&Y.jsxs(Y.Fragment,{children:[Y.jsx(`h3`,{children:`Take it further`}),Y.jsx(D,{html:e.stretch})]})]}),Y.jsx(C,{title:e.title,id:`projects/${e.id}`})]})}var X=()=>Y.jsxs(`a`,{className:`crumb`,href:`#/build`,children:[Y.jsx(l,{n:`back`,s:16}),`Build`]}),Z={...T,html:`HTML, CSS and JavaScript`,react:`React`,vue:`Vue`,svelte:`Svelte`,angular:`Angular`,next:`Next.js`,api:`Node server`,fullstack:`React and a server`,design:`Figma or any design tool`};function rt({idx:e}){A(`Build`);let t=c(e=>e.projects),n=c(e=>e.missions),[r,i]=o(`filters/build`,``),a=c(e=>e.settings.route),[s,u]=H.useMemo(()=>{let n=e.routes.find(e=>e.id===a),r=n?[...new Set(v(n,e).map(e=>e.line))]:[],i=[...r,...e.lines.map(e=>e.id)],o=e=>(t[e.id]?t[e.id].done?0:-1e3:0)+i.indexOf(e.line)*10+e.level;return[e.projects.filter(e=>e.kind===`capstone`).sort((e,t)=>o(e)-o(t)),new Set(r)]},[e,a,t]),d=t=>S(e,t.line).area,f=s.filter(e=>!r||d(e)===r),p=e.areas.filter(e=>s.some(t=>d(t)===e.id)),m=E.flatMap(t=>e.projects.find(e=>e.id===t)??[]),h=m.filter(e=>t[e.id]?.done).length;return Y.jsxs(`div`,{className:`page`,children:[Y.jsx(w,{title:`Build`,children:`Projects you can show people, and benches to try things on.`}),Y.jsxs(`section`,{children:[Y.jsx(`h2`,{children:`Benches`}),Y.jsxs(`ul`,{className:`benches`,children:[Y.jsx(`li`,{children:Y.jsxs(`a`,{href:`#/labs/studio`,children:[Y.jsx(l,{n:`drag`}),Y.jsx(`b`,{children:`Page studio`}),Y.jsx(`span`,{children:`Drag elements onto a page. Read the HTML and CSS. Hear what a critic thinks.`})]})}),Y.jsx(`li`,{children:Y.jsxs(`a`,{href:`#/labs/web`,children:[Y.jsx(l,{n:`wide`}),Y.jsx(`b`,{children:`Web playground`}),Y.jsx(`span`,{children:`React, Vue, Svelte, Angular, Next.js, a server and a database. Nothing to install.`})]})}),Y.jsx(`li`,{children:Y.jsxs(`a`,{href:`#/labs/code`,children:[Y.jsx(l,{n:`practice`}),Y.jsx(`b`,{children:`Code playground`}),Y.jsx(`span`,{children:`Six languages with their real compilers.`})]})}),Y.jsx(`li`,{children:Y.jsxs(`a`,{href:`#/labs/terminal`,children:[Y.jsx(l,{n:`keyboard`}),Y.jsx(`b`,{children:`Terminal and git`}),Y.jsx(`span`,{children:`Break a repository as often as you like.`})]})})]})]}),Y.jsxs(`section`,{children:[Y.jsxs(`div`,{className:`sectionhead`,children:[Y.jsx(`h2`,{children:`Projects`}),Y.jsx(b,{label:`Area`,value:r,options:[[``,`All`],...p.map(e=>[e.id,e.name])],set:i})]}),Y.jsx(`ul`,{className:`projects`,children:f.map(n=>{let r=t[n.id];return Y.jsx(`li`,{className:`l-${n.line}`,children:Y.jsxs(`a`,{href:`#/project/${n.id}`,children:[Y.jsx(y,{p:n}),Y.jsxs(`small`,{children:[[...new Set([S(e,n.line).name,n.kit===`html`?``:Z[n.kit]])].filter(Boolean).join(`, `),u.has(n.line)&&Y.jsx(`i`,{children:`On your route`})]}),Y.jsx(`b`,{children:n.title}),Y.jsx(`span`,{children:n.pitch}),Y.jsx(`em`,{children:r?.done?Y.jsxs(Y.Fragment,{children:[Y.jsx(l,{n:`check`,s:16}),`Shipped`]}):r?`Milestone ${r.step+1} of ${n.milestones}`:`${n.milestones} milestones, about ${n.hours} ${n.hours===1?`hour`:`hours`}`})]})},n.id)})})]}),Y.jsxs(`section`,{id:`portfolio`,children:[Y.jsx(`h2`,{children:`A design portfolio`}),Y.jsxs(`p`,{children:[`Six pieces, from the first conversation to finished screens and a written case study. You choose the subject.`,h>0&&` ${h} of ${m.length} finished.`]}),Y.jsx(`ol`,{className:`pflist`,children:m.map(e=>{let n=t[e.id];return Y.jsx(`li`,{className:`l-${e.line}`,children:Y.jsxs(`a`,{href:`#/project/${e.id}`,children:[Y.jsx(`b`,{children:e.title}),Y.jsx(`span`,{children:e.pitch}),Y.jsx(`em`,{children:n?.done?Y.jsxs(Y.Fragment,{children:[Y.jsx(l,{n:`check`,s:16}),`Finished`]}):n?`Stage ${n.step+1} of ${e.milestones}`:`${e.milestones} stages, about ${e.hours} hours`})]})},e.id)})})]}),Y.jsxs(`section`,{children:[Y.jsx(`h2`,{children:`System design missions`}),Y.jsx(`p`,{children:`A day of traffic runs through your design. See what breaks.`}),Y.jsx(`ul`,{className:`rows`,children:F.map(e=>Y.jsx(`li`,{children:Y.jsxs(`a`,{href:`#/labs/design/${e.id}`,children:[Y.jsxs(`span`,{className:`what`,children:[Y.jsx(`b`,{children:e.title}),Y.jsx(`span`,{children:e.brief})]}),Y.jsx(`em`,{children:n[e.id]?`solved`:``})]})},e.id))})]}),Y.jsxs(`section`,{children:[Y.jsx(`h2`,{children:`Simulations`}),Y.jsx(`ul`,{className:`toys`,children:$.map((e,t)=>Y.jsx(`li`,{children:Y.jsx(`a`,{href:`#/labs/toy/${t}`,children:e[1]})},e[1]))})]})]})}var it=new Set([`html`,`react`,`vue`,`svelte`,`angular`,`next`,`api`,`fullstack`]);function at({idx:t,id:n}){let{data:r,error:i,retry:a}=M(()=>e(n),`j${n}`),o=t.projects.find(e=>e.id===n);return A(o?.title),i?i===`missing`||!o?Y.jsx(_,{what:`project`}):Y.jsx(f,{retry:a}):r?r.kind===`portfolio`?Y.jsx(nt,{idx:t,p:r},n):Y.jsx(ot,{idx:t,p:r},n):o?Y.jsx(O,{}):Y.jsx(_,{what:`project`})}function ot({idx:e,p:t}){let n=c(e=>e.projects[t.id]),i=Math.min(n?.step??0,t.milestones.length-1),[a,o]=H.useState(i),u=t.milestones[a],d=!!n?.done,f=`j:${t.id}#m${a}`,p=a<(n?.step??0)||d,_=L(f,u.hints,p),v=it.has(t.kit),y=`j:${t.id}`,[b,S]=ne(y,t.files),C=c(e=>e.code[y]),T=H.useRef(null),E=H.useMemo(()=>[u,...t.milestones.slice(0,a)].map(e=>v?`{
${e.tests}
}`:e.tests).join(`
`),[t,a]),O=[u,...t.milestones.slice(0,a)].flatMap(e=>e.names),A=t.kind===`challenge`,j=e=>r(n=>({...n,projects:{...n.projects,[t.id]:{step:0,...n.projects[t.id],...e,at:new Date().toISOString()}}})),M=e=>{r(t=>({...t,steps:{...t.steps,[f]:{tries:0,...t.steps[f],tries:(t.steps[f]?.tries??0)+1,ok:t.steps[f]?.ok||e}}})),n||j({}),e&&!p&&(k(h.code*2),a===t.milestones.length-1?(j({step:t.milestones.length,done:x()}),k(A?h.problem[t.level]:h.interview*2)):j({step:a+1}))},N=e=>t.milestones.slice(0,e).reduce((e,t)=>({...e,...t.solution}),{...t.files}),P=()=>{let e=s().code,n=N(a);r(e=>({...e,code:{...e.code,...Object.fromEntries(Object.entries(n).filter(([e,n])=>n!==t.files[e]).map(([e,n])=>[v?`${y}/${e in t.files?``:`+`}${e}`:y,n]))}})),m(`Our version up to this point is in the editor.`,()=>r(t=>({...t,code:e})))},F=Y.jsxs(`div`,{className:`under`,children:[_.list,p&&Y.jsxs(Y.Fragment,{children:[Y.jsx(ie,{html:u.why,ok:!0}),a<t.milestones.length-1&&Y.jsxs(`button`,{onClick:()=>{o(a+1),requestAnimationFrame(()=>T.current?.scrollIntoView({block:`start`}))},children:[`Next: `,t.milestones[a+1].title]})]}),_.open&&v&&Y.jsx(R,{files:u.solution,title:u.title},a),_.open&&!v&&Y.jsxs(Y.Fragment,{children:[Y.jsx(`h4`,{children:`One way to do it`}),Y.jsx(V,{lang:t.kit,value:u.solution.main,readOnly:!0,label:`Our solution for ${u.title}`})]})]}),I=v?[...a>0?[{label:`Load our work up to here`,run:P}]:[],{label:`Download as a project`,run:e=>B(e,t.kit,t.title,t.pitch)}]:[];return Y.jsxs(`div`,{className:`page project l-${t.line}`,children:[Y.jsxs(`a`,{className:`crumb`,href:A?`#/screens`:`#/build`,children:[Y.jsx(l,{n:`back`,s:16}),A?`Screens to build`:`Build`]}),Y.jsx(w,{title:t.title,side:Y.jsx(g,{id:`j:${t.id}`,what:`project`}),children:t.pitch}),Y.jsxs(`p`,{className:`meta`,children:[Z[t.kit],`. You'll practise `,t.skills.join(`, `),`. About`,` `,t.hours<1?`${t.hours*60} minutes`:`${t.hours} ${t.hours===1?`hour`:`hours`}`,`.`]}),d&&Y.jsxs(`section`,{className:`shipped`,children:[Y.jsx(`h2`,{children:A?`Built`:`Shipped`}),Y.jsx(`p`,{children:A?`All checks pass.`:`Every milestone passes. Now make it yours.`}),v&&Y.jsxs(`div`,{className:`row`,children:[Y.jsxs(`button`,{onClick:()=>B(b,t.kit,t.title,t.pitch),children:[Y.jsx(l,{n:`download`,s:18}),`Download the project`]}),Y.jsx(`span`,{className:`quietnote`,children:`It runs on your own computer with Node, and has a README. Put it on GitHub.`})]}),t.stretch&&Y.jsxs(Y.Fragment,{children:[Y.jsx(`h3`,{children:`Take it further`}),Y.jsx(D,{html:t.stretch})]})]}),Y.jsxs(`details`,{className:`brief`,open:!d&&i===0,children:[Y.jsx(`summary`,{children:`The brief`}),Y.jsx(D,{html:t.intro})]}),Y.jsxs(`div`,{className:`milestones`,ref:T,children:[!A&&Y.jsx(`ol`,{"aria-label":`Milestones`,children:t.milestones.map((e,t)=>Y.jsx(`li`,{className:t<(n?.step??0)||d?`done`:t===i?`now`:``,children:Y.jsxs(`button`,{"aria-pressed":t===a,disabled:t>i&&!d,onClick:()=>o(t),children:[Y.jsx(`i`,{}),e.title]})},t))}),Y.jsxs(`div`,{className:`ask`,children:[!A&&Y.jsx(`h2`,{children:u.title}),Y.jsx(D,{html:u.brief})]})]}),v?Y.jsx(z,{id:y,kit:t.kit,base:t.files,locked:t.locked,open:Object.keys(u.solution).find(e=>e in b)??t.open,url:t.url,title:t.title,tests:E,names:O,goal:t.goal?{...N(a),...u.solution}:void 0,canAdd:!0,onChecked:M,tools:Y.jsxs(Y.Fragment,{children:[_.button,_.show]}),menu:I,under:F},a):Y.jsx(re,{bare:!0,codeId:y,s:{id:f,t:`code`,lang:t.kit,title:t.title,prompt:``,starter:t.files.main,solution:u.solution.main,tests:E,hints:[],wrong:[],why:``},onChecked:M,tools:Y.jsxs(Y.Fragment,{children:[_.button,_.show,a>0&&C===void 0&&Y.jsx(`button`,{className:`quiet`,onClick:P,children:`Load our work up to here`})]}),under:F},a)]})}var st=(e,t)=>{let n=new TextEncoder().encode(JSON.stringify([t,e])),r=``;for(let e of n)r+=String.fromCharCode(e);return btoa(r).replace(/\+/g,`-`).replace(/\//g,`_`).replace(/=+$/,``)},ct=e=>{try{let t=Uint8Array.from(atob(e.replace(/-/g,`+`).replace(/_/g,`/`)),e=>e.charCodeAt(0)),[n,r]=JSON.parse(new TextDecoder().decode(t));return it.has(n)&&r&&typeof r==`object`&&Object.entries(r).every(([e,t])=>/^[\w@()[\]./-]+$/.test(e)&&typeof t==`string`)?[n,r]:null}catch{return null}};function lt(){A(`Web playground`);let[e,t]=o(`play/kit`,`react`),n=G[e];return Y.jsxs(`div`,{className:`page`,children:[Y.jsx(X,{}),Y.jsx(w,{title:`Web playground`,children:`Start from a working example and change anything. It all runs in this page, server and database included.`}),Y.jsx(b,{label:`Start with`,value:e,options:[`html`,`react`,`vue`,`svelte`,`angular`,`next`,`api`,`fullstack`].map(e=>[e,e===`html`?`HTML`:e===`fullstack`?`Full stack`:e===`api`?`Server`:Z[e]]),set:t}),Y.jsx(z,{id:`play/${e}`,kit:e,base:n,open:Object.keys(n).find(e=>/App|page\.|index\.html|server\.js|app\.ts/.test(e))??Object.keys(n)[0],title:`Web playground`,canAdd:!0,menu:[{label:`Copy a link to this`,run:async t=>{let n=`${location.href.split(`#`)[0]}#/shared/${st(t,e)}`;if(n.length>3e4)return m(`This is too big for a link. Download it instead.`);try{await navigator.clipboard.writeText(n),m(`Link copied. The code is inside the link, nothing is uploaded.`)}catch{m(`The browser blocked copying.`)}}},{label:`Download as a project`,run:t=>B(t,e,`Playground`)}]},e)]})}function ut({code:e}){let t=H.useMemo(()=>ct(e),[e]),[n,r]=H.useState(!1);if(A(`Shared code`),!t)return Y.jsx(_,{what:`shared code`});let[i,a]=t;return Y.jsxs(`div`,{className:`page`,children:[Y.jsxs(w,{title:`Someone shared this with you`,children:[Z[i],`, `,Object.keys(a).length,` `,Object.keys(a).length===1?`file`:`files`,`. Read it first if you like. It runs in a sealed frame that can't reach your progress.`]}),n?Y.jsx(z,{id:`shared/${e.slice(0,24)}`,kit:i,base:a,open:Object.keys(a)[0],title:`Shared code`,canAdd:!0,menu:[{label:`Download as a project`,run:e=>B(e,i,`Shared project`)}]}):Y.jsxs(Y.Fragment,{children:[Y.jsx(R,{files:a,title:`shared code`}),Y.jsx(`div`,{className:`row`,children:Y.jsxs(`button`,{onClick:()=>r(!0),children:[Y.jsx(l,{n:`play`,s:16}),`Run it`]})})]})]})}var Q=[[`Empty page`,`main
  heading "Your page" level=1
`],[`Restaurant`,`header
  text "Bluebird" weight=bold
  nav
    link "Menu" to=/menu
    link "Find us" to=/visit
main
  heading "Dinner by the lake" level=1
  text "Fresh fish and garden vegetables, every evening from six." width=read
  image alt="The terrace at sunset, with the lake behind it"
  button "Book a table"
footer
  text "Lakeside 4, open Tuesday to Sunday" tone=quiet size=1
`],[`Sign-up form`,`main padding=6
  form width=form gap=4
    heading "Create your account" level=1 size=4
    field "Email" type=email
    field "Password" type=password hint="At least 12 characters"
    choice "Send me one email a month"
    button "Create account"
    link "I already have an account" to=/sign-in
`],[`Dashboard`,`header
  text "Tideline" weight=bold
  nav
    link "Today" to=/
    link "Bookings" to=/bookings
main
  heading "Today" level=1
  section layout=grid columns=3 gap=4
    article
      heading "Arrivals" level=2 size=2
      text "12" size=5 weight=bold
    article
      heading "Free rooms" level=2 size=2
      text "4" size=5 weight=bold
    article
      heading "To confirm" level=2 size=2
      text "3" size=5 weight=bold
`]];function dt(){A(`Page studio`);let[e,n]=o(`studio/page`,0);return Y.jsxs(`div`,{className:`page`,children:[Y.jsx(X,{}),Y.jsx(w,{title:`Page studio`,children:`Drag elements onto the page, or tap to add them. Every choice is real HTML and CSS, and you can read it at any time.`}),Y.jsx(b,{label:`Start from`,value:e,options:Q.map(([e],t)=>[t,e]),set:n}),Y.jsx(ee,{id:`lab/${e}`,start:Q[e][1],title:Q[e][0],menu:[{label:`Open in the web playground`,run:e=>{for(let[t,n]of Object.entries(e))i(`play/html/${t in G.html?``:`+`}${t}`,n);r(e=>({...e,drafts:{...e.drafts,"play/kit":`"html"`}})),t(`/labs/web`)}},{label:`Download the page`,run:t=>B(t,`html`,Q[e][0])}]},e)]})}var en={py:`for n in range(1, 6):
    print(n, n ** 2)
`,js:`const names = ["Asha", "Ben"];
console.log(names.map((n) => n.length));
`,ts:`type Point = { x: number; y: number };
const p: Point = { x: 1, y: 2 };
console.log(p.x + p.y);
`,sql:`create table tea(name text, price integer);
insert into tea values ('Assam', 40), ('Nilgiri', 55);
select * from tea where price > 45;
`,go:`package main

import "fmt"

func main() {
	fmt.Println("Hello from Go")
}
`,cpp:`#include <iostream>

int main() {
  std::cout << "Hello from C++\\n";
}
`},$=[[`market`,`Make a market in three dice`],[`book`,`Trade in an order book`],[`kelly`,`How much to bet`],[`montecarlo`,`Watch chance settle down`],[`bayes`,`What a positive test means`],[`growth`,`How work grows`],[`pointers`,`Two pointers`,{mode:`two`}],[`pointers`,`Sliding window`,{mode:`window`}],[`hashmap`,`Inside a dictionary`],[`visit`,`Walk a graph`,{kind:`graph`}],[`ring`,`Consistent hashing`],[`bucket`,`Rate limiter`],[`cacheline`,`Why memory order matters`],[`bpe`,`Build a tokenizer`],[`sampling`,`Temperature`],[`descent`,`Gradient descent`],[`attention`,`Attention`]];function tn({sub:e}){if(e===`web`)return Y.jsx(lt,{});if(e===`studio`)return Y.jsx(dt,{});if(e===`code`)return Y.jsx(rn,{});if(e===`terminal`)return Y.jsxs(`div`,{className:`page`,children:[Y.jsx(X,{}),Y.jsx(w,{title:`Terminal`,children:`A safe place to practise commands and git. Nothing here touches your computer.`}),Y.jsx(nn,{})]});if(e?.startsWith(`design/`)){let t=F.find(t=>t.id===e.slice(7));return t?Y.jsxs(`div`,{className:`page`,children:[Y.jsx(X,{}),Y.jsx(w,{title:t.title}),Y.jsx(oe,{mission:t.id,onWin:()=>{s().missions[t.id]||(r(e=>({...e,missions:{...e.missions,[t.id]:x()}})),Object.entries(s().steps).some(([e,n])=>e.startsWith(`sys/`)&&n.ok&&e.includes(t.id))||k(h.mission))}})]}):Y.jsx(_,{what:`mission`})}if(e?.startsWith(`toy/`)){let t=$[+e.slice(4)];if(!t)return Y.jsx(_,{what:`simulation`});let n=te[t[0]];return Y.jsxs(`div`,{className:`page narrow`,children:[Y.jsx(X,{}),Y.jsx(w,{title:t[1]}),Y.jsx(`div`,{className:`stage`,children:Y.jsx(n,{props:t[2]??{},done:()=>{}})})]})}return Y.jsx(_,{what:`tool`})}function nn(){let[,e]=H.useState(0),t=H.useRef(null);return Y.jsxs(Y.Fragment,{children:[Y.jsx(P,{id:`lab/terminal`,label:`Practice terminal`,setup:`git init
mate Asha main "Start project" readme.md "# Our project"
mate Asha main "Add menu" menu.txt "tea\\ncoffee"
git clone origin project`,onChange:n=>{t.current=n,e(e=>e+1)}}),t.current&&Y.jsx(ae,{sh:t.current}),Y.jsxs(`p`,{className:`quietnote`,children:[`There's a project in `,Y.jsx(`code`,{children:`~/project`}),` with a teammate's commits. Try `,Y.jsx(`code`,{children:`cd project`}),`, then`,` `,Y.jsx(`code`,{children:`git log --oneline`}),`.`]})]})}function rn(){let[e,t]=H.useState(s().settings.lang),n=`play@${e}`,r=c(e=>e.code[n])??en[e],[o,l]=H.useState(null),[f,p]=H.useState(!1),[h,g]=H.useState(null),[_,v]=H.useState(),[y,x]=H.useState(!1),S=async(t=!1)=>{p(!0),l(null),x(!1);let n=await se({lang:e,code:r,trace:t},(e,t)=>g({msg:e,frac:t}));p(!1),g(null),l(n),v(n.error?.line),x(t&&!!n.trace?.length)};return Y.jsxs(`div`,{className:`page`,children:[Y.jsx(X,{}),Y.jsx(w,{title:`Code playground`,children:`Python, JavaScript, TypeScript, SQL, Go and C++, run by their real compilers in this page.`}),Y.jsx(b,{label:`Language`,value:e,options:Object.keys(en).map(e=>[e,T[e]]),set:e=>{t(e),l(null),v(void 0),x(!1)}}),Y.jsx(V,{lang:e,value:r,onChange:e=>i(n,e),onRun:()=>S(),line:_,label:`${T[e]} playground`}),Y.jsxs(`div`,{className:`row`,children:[f?Y.jsx(`button`,{className:`stop`,onClick:()=>N(e),children:`Stop`}):Y.jsx(`button`,{onClick:()=>S(),children:`Run`}),e===`py`&&Y.jsx(`button`,{className:`quiet`,disabled:f,onClick:()=>S(!0),children:`Step through`}),Y.jsx(`button`,{className:`quiet`,onClick:()=>{let e=r;i(n,null),l(null),m(`Back to the example.`,()=>i(n,e))},children:`Start over`})]}),f&&Y.jsx(u,{p:h??{msg:`Running`}}),y&&o?.trace?Y.jsx(a,{frames:o.trace,stdout:o.stdout,onLine:v,close:()=>x(!1)}):o&&Y.jsx(d,{r:o,lang:e}),(e===`go`||e===`cpp`)&&Y.jsxs(`p`,{className:`quietnote`,children:[`The first run downloads the real compiler, about `,e===`go`?21:26,` MB. After that it stays on your device.`]})]})}export{rt as Build,Z as KIT_NAME,tn as Labs,at as ProjectPage,ut as Shared,ct as dec};