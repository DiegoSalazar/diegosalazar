// Run after the portfolio build. Only explicitly listed, byte-matched articles enter dist.
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = 'https://diegosalazar.co';
const base = site + '/writing/';
const author = 'Diego Salazar';
const intro = 'I write about building AI agents, figuring out when they’re wrong, and making life easier for the engineers who ship them.';
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const read = name => readFileSync(name, 'utf8');
const save = (file, value) => writeFileSync(file, value + '\n');
const dateLabel = day => new Date(day).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'});
export const digest = bytes => createHash('sha256').update(bytes).digest('hex');

// Small Markdown subset. Escape source HTML and limit links to web URLs.
function inline(s) {
  const tokens = /\x60([^\x60\n]+)\x60|\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)|\*\*([^*\n]+)\*\*/g;
  let out = '', offset = 0;
  for (const m of s.matchAll(tokens)) {
    out += esc(s.slice(offset, m.index));
    if (m[1]) out += '<code>'+esc(m[1])+'</code>';
    if (m[2]) out += '<a href="'+esc(new URL(m[3]).href)+'">'+esc(m[2])+'</a>';
    if (m[4]) out += '<strong>'+esc(m[4])+'</strong>';
    offset = m.index + m[0].length;
  }
  return out + esc(s.slice(offset));
}

export function parse(source) {
  const [heading, ...rest] = source.trim().replaceAll('\r\n','\n').split('\n');
  if (!/^# \S/.test(heading)) throw Error('Expected a single # title');
  const title = heading.slice(2);
  const blocks = rest.join('\n').trim().split(/\n\n+/);
  if (!blocks[0] || blocks[0].length > 280 || /^[#>\x60-]/.test(blocks[0])) throw Error('Start with a short, plain-text summary');
  const description = blocks[0].replaceAll('\n',' ');
  const body = blocks.map((b,i) => {
    if (/^## /.test(b)) return '<h2>'+inline(b.slice(3))+'</h2>';
    if (/^> /.test(b)) return '<blockquote>'+inline(b.slice(2))+'</blockquote>';
    if (/^- /.test(b)) return '<ul>'+b.split(/\n- /).map(x=>'<li>'+inline(x.replace(/^- /,''))+'</li>').join('')+'</ul>';
    if (/^\x60{3}/.test(b)) {
      const code = b.match(/^\x60{3}\w*\n([\s\S]+)\n\x60{3}$/);
      if (!code) throw Error('Use a single code block without blank lines');
      return '<pre><code>'+esc(code[1])+'</code></pre>';
    }
    return (i===0?'<p class="lead">':'<p>')+inline(b)+'</p>';
  }).join('\n');
  return {title,description,body,minutes:Math.max(1,Math.ceil(source.split(/\s+/).length/215))};
}

function frame(title, description, slug, content) {
  const url = base + (slug ? slug+'/' : '');
  const label = esc(title)+' | '+author;
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${label}</title><meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#f5f3ed"><link rel="canonical" href="${url}">
<meta property="og:type" content="${slug?'article':'website'}"><meta property="og:title" content="${label}">
<meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}">
<meta name="author" content="${author}"><meta name="twitter:card" content="summary">
<link rel="alternate" type="application/rss+xml" title="Diego Salazar’s writing" href="/writing/feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Mono&amp;family=DM+Sans:wght@400;500;600;700&amp;family=Manrope:wght@600;700;800&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="/writing/writing.css"></head>
<body><a class="skip" href="#content">Skip to writing</a>
<header><nav class="wrap" aria-label="Main"><a class="brand" href="/" aria-label="Diego Salazar home">DS<span>.</span></a><a href="/">Portfolio</a><a href="/writing/" ${slug?'':'aria-current="page"'}>Writing</a><a href="/writing/feed.xml">RSS ↗</a></nav></header>
<main class="wrap" id="content">${content}</main>
<footer class="wrap"><a href="/">Diego E. Salazar</a><a href="mailto:me@diegosalazar.co">Email ↗</a><a href="https://github.com/DiegoSalazar">GitHub ↗</a><a href="https://www.linkedin.com/in/diegoesalazar/">LinkedIn ↗</a></footer></body></html>`;
}

// Two machines exchanging context, drawn as an isometric stack of files.
const illustration = `<svg class="art" viewBox="0 0 420 270" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
<defs><pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#9fb1a9" stroke="none"/></pattern>
<g id="slab"><path fill="#aec4b4" d="M0 42l84-40 84 40v10l-84 40L0 52Z"/><path fill="#faf9f3" d="M0 42 84 2l84 40-84 40Z"/><path d="M84 82v10"/></g></defs>
<rect width="420" height="270" fill="url(#dots)" stroke="none"/>
<g transform="translate(12 95)"><use href="#slab" y="48"/><use href="#slab" y="24"/><use href="#slab"/>
<path d="m50 40 10 5 20-10m-15 18 35-17m-27 22 45-21" stroke="#c34f31" stroke-width="4"/></g>
<g transform="translate(236 48)"><use href="#slab" y="48"/><use href="#slab" y="24"/><use href="#slab"/>
<path d="m50 40 10 5 20-10m-15 18 35-17m-27 22 45-21" stroke="#c34f31" stroke-width="4"/></g>
<g stroke="#ad452a" stroke-width="3" stroke-linecap="round"><path d="M92 74V55l66-32 69 33m-13 2 13-2-6-12M321 202v16l-66 32-69-33m13-2-13 2 6 12"/></g>
<circle cx="92" cy="74" r="4" fill="#ad452a" stroke="none"/><circle cx="321" cy="202" r="4" fill="#ad452a" stroke="none"/></svg>`;

function index(posts) {
  const articles = posts.map(p => `<a class="entry" href="/writing/${p.slug}/"><time datetime="${p.date}">${dateLabel(p.date)}</time><div><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p></div><span aria-hidden="true">↗</span></a>`).join('');
  return frame('Engineering notes',intro,'',`
<section class="hero"><div><p class="eyebrow">Diego Salazar &nbsp; / &nbsp; Writing</p><h1>Engineering<br>notes<span>.</span></h1><p class="lede">${intro}</p></div>${illustration}</section>
${posts.length?'<section class="posts"><h2>Latest posts</h2>'+articles+'</section>':''}
<section class="project"><div><p class="eyebrow">Open source</p><h2>AiSyncing</h2></div><p>I use two laptops and three AI agent harnesses. I built AiSyncing to take my agents’ memory, context, and configuration with me when I switch.</p><a href="https://github.com/DiegoSalazar/AiSyncing">View the code ↗</a></section>
<div class="feed"><a href="/writing/feed.xml">Subscribe via RSS ↗</a><span>Get new posts in your feed reader.</span></div>`);
}

export function article(p) {
  return frame(p.title,p.description,p.slug,`<article>
<a class="back" href="/writing/">← All writing</a>
<h1>${esc(p.title)}</h1>
<div class="byline">Diego Salazar &nbsp; / &nbsp; <time datetime="${p.date}">${dateLabel(p.date)}</time> &nbsp; / &nbsp; ${p.minutes} min read</div>
${p.body}
<div class="end"><a href="mailto:me@diegosalazar.co?subject=${encodeURIComponent(p.title)}">Email me about this post ↗</a><a href="/writing/feed.xml">RSS ↗</a></div>
</article>`);
}

export function build(root) {
  const manifest = JSON.parse(read(join(root,'writing.json')));
  const seen = new Set();
  const posts = manifest.map(({slug,date,sha256}) => {
    if (typeof slug!=='string'||!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)||seen.has(slug)) throw Error('Invalid or duplicate slug');
    seen.add(slug);
    if (!/^\d{4}-\d\d-\d\d$/.test(date) || new Date(date).toISOString().slice(0,10)!==date) throw Error('Invalid date');
    const bytes=readFileSync(join(root,'posts',slug+'.md'));
    if (digest(bytes)!==sha256) throw Error('Content differs from approved version: '+slug);
    return {...parse(bytes.toString('utf8')),slug,date};
  }).sort((a,b)=>b.date.localeCompare(a.date));
  const out=join(root,'dist','writing');
  rmSync(out,{recursive:true,force:true});
  mkdirSync(out,{recursive:true});
  copyFileSync(join(root,'writing.css'),join(out,'writing.css'));
  save(join(out,'index.html'),index(posts));
  for (const p of posts) {
    mkdirSync(join(out,p.slug));
    save(join(out,p.slug,'index.html'),article(p));
  }
  const items=posts.map(p=>{
    const link=base+p.slug+'/';
    return `<item><title>${esc(p.title)}</title><link>${link}</link><guid>${link}</guid><description>${esc(p.description)}</description><pubDate>${new Date(p.date).toUTCString()}</pubDate></item>`;
  });
  save(join(out,'feed.xml'),`<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Engineering notes by Diego Salazar</title><link>${base}</link><description>${esc(intro)}</description><language>en-US</language><atom:link href="${base}feed.xml" rel="self" type="application/rss+xml"/>${items.join('\n')}</channel></rss>`);
  const urls=[site+'/', base, ...posts.map(p=>base+p.slug+'/')];
  save(join(root,'dist','sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u=>'<url><loc>'+u+'</loc></url>').join('\n')}</urlset>`);
  console.log('Writing pages built:',posts.length,'published articles');
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) build(process.cwd());
