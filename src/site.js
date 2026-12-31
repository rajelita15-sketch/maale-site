// בניית העמוד מתוך מה שנשמר בפאנל, ושמירת השינויים
import { INFO, PROJECTS, FAQ } from './defaults.js';

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const EMPTY = { texts: {}, photos: {}, projects: null, faq: null, info: {} };
const latest = async env => {
  const row = await env.DB.prepare('SELECT id, data FROM versions ORDER BY id DESC LIMIT 1').first();
  return { rev: row?.id || 0, content: row ? { ...EMPTY, ...JSON.parse(row.data) } : EMPTY };
};

const spot = p => Number.isInteger(p.x) ? ` style="object-position:${p.x}% ${p.y}%"` : '';
const img = (p, more = '') => `<img src="${esc(p.src)}" alt="${esc(p.alt)}"${spot(p)}${more}>`;
const story = p => `<dl class="story">${[['מה היה', p.was], ['מה עשינו', p.did], ['מה השתנה', p.now]].filter(r => r[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
const LIVE = { 'img/addon.jpg': 'addon', 'img/stone.jpg': 'stone', 'img/lobby.jpg': 'lobby' };

// בדף הבית מופיעים שלושת הראשונים
const card = (p, i) => `<article${i ? '' : ' class="big"'}><div class="ph gatec"${LIVE[p.photo.src] ? ` data-live="${LIVE[p.photo.src]}"` : ''}>${img(p.photo)}</div><h3>${esc(p.card)}</h3><p>${esc(p.sum)}</p><dl><div><dt>קומות</dt><dd>${p.floors}</dd></div><div><dt>מעליות</dt><dd>${p.lifts}</dd></div></dl></article>`;
const door = p => `<a href="#${p.id}"><span class="ph">${img(p.photo)}</span><b>${esc(p.city)}</b><small>${esc(p.tag)}</small></a>`;
const pair = (label, a, b, on) => `<div class="pair" role="group" aria-label="${label}">${[a, b].map((t, k) => `<button type="button" data-k="${k}" aria-pressed="${k === on}">${t}</button>`).join('')}</div>`;
function section(p, i) {
  const src = p.photo.src, h2 = `<h2>${esc(p.title)}</h2>`;
  if (p.extra === 'pair' && p.before) {
    const own = src === 'img/addon.jpg' && p.before.src === 'img/addon-old.jpg';
    return `<section class="wk w1" id="${p.id}" data-x="pair"><div class="ph gatec"${own ? ' data-stage' : ''}>${img(p.photo)}${img(p.before, ' hidden')}</div><div>${h2}${pair('לפני ואחרי', 'לפני', 'אחרי', 1)}${story(p)}</div></section>`;
  }
  if (p.extra === 'wait') return `<section class="wk w3" id="${p.id}" data-x="wait" data-wait="${p.wait.join()}"><div class="head">${h2}<p class="lead">הזמינו מעלית לפני הכיוון ואחריו, וראו כמה זמן מחכים. השעון כאן רץ מהר פי עשרה.</p></div>
<div class="wait"><div class="ph gatec"${src === 'img/lobby.jpg' ? ' data-stage' : ''}>${img(p.photo)}</div><div class="clock">${pair('לפני הכיוון ואחריו', 'לפני הכיוון', 'אחרי הכיוון', 0)}<p class="big-n"><span class="sec">0</span><small>שניות</small></p><p class="say" role="status">המעלית עוד לא הוזמנה</p><button class="btn callit" type="button">להזמין מעלית</button></div></div>${story(p)}</section>`;
  if (p.extra === 'weeks' && src === 'img/stone.jpg') return `<section class="wk w2" id="${p.id}" data-x="weeks"><div>${h2}${story(p)}
<div class="weeks"><strong>שבוע <span class="wkn">6</span></strong><p>מעלית ימנית<b class="wa">עובדת</b></p><p>מעלית שמאלית<b class="wb">עובדת</b></p></div><button class="btn line again2" type="button" hidden>להריץ שוב את ששת השבועות</button></div><div class="ph gatec">${img(p.photo)}</div></section>`;
  return i % 3 === 1
    ? `<section class="wk w2" id="${p.id}"><div>${h2}${story(p)}</div><div class="ph gatec">${img(p.photo)}</div></section>`
    : `<section class="wk w1" id="${p.id}"><div class="ph gatec">${img(p.photo)}</div><div>${h2}${story(p)}</div></section>`;
}

const fill = html => ({ element: e => { e.setInnerContent(html, { html: true }); } });
export async function page(req, env) {
  const res = await env.ASSETS.fetch(new Request(new URL('/', req.url)));
  if (!res.ok) return res;
  let content = EMPTY;
  // אם מסד הנתונים לא עונה, מציגים את האתר המקורי
  try { ({ content } = await latest(env)); } catch (e) { console.error(e?.stack || e); }
  const info = { ...INFO, ...content.info }, projects = (content.projects || PROJECTS).filter(p => p.on), { texts, photos } = content;
  const headers = new Headers(res.headers);
  headers.delete('ETag'); headers.set('Cache-Control', 'no-cache');
  if (info.google) headers.delete('X-Robots-Tag');
  const contact = [info.address && `<span>${esc(info.address)}</span>`, info.email && `<a href="mailto:${esc(info.email)}" dir="ltr">${esc(info.email)}</a>`, info.hours && `<span>${esc(info.hours)}</span>`].filter(Boolean).join('');
  const named = { element: e => { e.setInnerContent(info.name); } };
  return new HTMLRewriter()
    .on('title', { element: e => { e.setInnerContent(info.title); } })
    .on('meta[name=description]', { element: e => { e.setAttribute('content', info.desc); } })
    .on('[data-name]', named)
    .on('#num', { element: e => { e.setInnerContent(info.phone); } })
    .on('[data-tel]', { element: e => { if (info.phone !== INFO.phone) e.setAttribute('href', 'tel:' + info.phone.replace(/[^\d+*]/g, '')); } })
    .on('[data-contact]', { element: e => { contact ? e.setInnerContent(contact, { html: true }) : e.remove(); } })
    .on('[data-t]', { element: e => { const t = texts[e.getAttribute('data-t')]; if (t) e.setInnerContent(t); else if (t === '' && e.tagName === 'p') e.remove(); } })
    .on('[data-photo]', { element: e => {
      const p = photos[e.getAttribute('data-photo')]; if (!p) return;
      const box = e.tagName !== 'img';
      e.setAttribute(box ? 'data-src' : 'src', p.src);
      if (box) { e.setAttribute('data-alt', p.alt); e.setAttribute('data-pos', `${p.x ?? 50}% ${p.y ?? 50}%`); }
      else { e.setAttribute('alt', p.alt); e.setAttribute('style', `object-position:${p.x ?? 50}% ${p.y ?? 50}%`); }
    } })
    .on('[data-list=cards]', fill(projects.slice(0, 3).map(card).join('')))
    .on('[data-list=shafts]', fill(projects.map(door).join('')))
    .on('[data-list=works]', fill(projects.map(section).join('\n')))
    .on('[data-list=faq]', fill((content.faq || FAQ).map((f, i) => `<details${i ? '' : ' open'}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('\n')))
    .transform(new Response(res.body, { status: 200, headers }));
}

export async function photo(req, env, id) {
  const { value, metadata } = await env.PHOTOS.getWithMetadata(id, { type: 'stream', cacheTtl: 86400 });
  if (!value) return new Response('Not found', { status: 404 });
  return new Response(value, { headers: { 'Content-Type': metadata.type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'", 'X-Robots-Tag': 'noindex' } });
}

export function siteAdmin({ Fail, json }) {
  const no = m => { throw new Fail(400, m); };
  const line = (v, max, name, need) => {
    const s = typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]+/g, ' ').trim() : '';
    if (need && !s) no(`חסר: ${name}.`);
    if (s.length > max) no(`${name}: אפשר עד ${max} תווים.`);
    return s;
  };
  const pic = (p, name) => {
    if (!p || typeof p.src !== 'string' || !/^(img\/[a-z-]{1,30}\.jpg|\/photo\/[0-9a-f]{24})$/.test(p.src)) no(`חסרה תמונה: ${name}.`);
    const out = { src: p.src, alt: line(p.alt, 200, 'תיאור התמונה') };
    const ok = n => Number.isInteger(n) && n >= 0 && n <= 100;
    if (ok(p.x) && ok(p.y)) { out.x = p.x; out.y = p.y; }
    return out;
  };
  const int = (v, min, max, m) => Number.isInteger(v) && v >= min && v <= max ? v : no(m);
  const project = p => {
    const out = {
      id: /^[a-z][a-z0-9-]{2,30}$/.test(p?.id) ? p.id : no('הפרויקט לא תקין.'), on: !!p.on,
      city: line(p.city, 40, 'עיר', true), tag: line(p.tag, 60, 'תיאור קצר', true), card: line(p.card, 80, 'שם הפרויקט', true), sum: line(p.sum, 240, 'תקציר', true),
      floors: int(p.floors, 1, 99, 'כתבו מספר קומות בין 1 ל-99.'), lifts: int(p.lifts, 1, 30, 'כתבו מספר מעליות בין 1 ל-30.'),
      title: line(p.title, 120, 'כותרת', true), was: line(p.was, 400, 'מה היה'), did: line(p.did, 400, 'מה עשינו'), now: line(p.now, 400, 'מה השתנה'),
      photo: pic(p.photo, 'תמונת הפרויקט'), extra: ['', 'pair', 'wait', 'weeks'].includes(p.extra) ? p.extra : '',
    };
    out.before = out.extra === 'pair' ? pic(p.before, 'תמונת "לפני"') : null;
    out.wait = out.extra === 'wait' ? [0, 1].map(i => int(p.wait?.[i], 1, 300, 'כתבו זמן המתנה בין 1 ל-300 שניות.')) : [60, 30];
    return out;
  };
  // מקבל רק את החלקים שהשתנו
  const merge = (old, d) => {
    const c = structuredClone(old), box = v => v && typeof v === 'object' && !Array.isArray(v) ? Object.entries(v) : [];
    for (const [k, v] of box(d.texts)) { if (!/^[a-z0-9.-]{1,40}$/.test(k)) no('שדה לא מוכר.'); if (v === null) delete c.texts[k]; else c.texts[k] = line(v, 600, 'טקסט'); }
    for (const [k, v] of box(d.photos)) { if (!/^[a-z0-9.-]{1,40}$/.test(k)) no('שדה לא מוכר.'); if (v === null) delete c.photos[k]; else c.photos[k] = pic(v, 'תמונה'); }
    if (d.projects) {
      if (!Array.isArray(d.projects) || d.projects.length > 40) no('אפשר עד 40 פרויקטים.');
      c.projects = d.projects.map(project);
      if (new Set(c.projects.map(p => p.id)).size !== c.projects.length) no('הפרויקט לא תקין.');
      if (!c.projects.some(p => p.on)) no('צריך להשאיר לפחות פרויקט אחד שמוצג באתר.');
    }
    if (d.faq) {
      if (!Array.isArray(d.faq) || !d.faq.length || d.faq.length > 30) no('צריך להשאיר שאלה אחת לפחות, ואפשר עד 30.');
      c.faq = d.faq.map(f => ({ q: line(f?.q, 200, 'שאלה', true), a: line(f?.a, 1000, 'תשובה', true) }));
    }
    if (d.info) {
      const i = d.info, phone = line(i.phone, 20, 'טלפון', true), email = line(i.email, 120, 'מייל');
      if (!/^[\d\-+* ]{3,20}$/.test(phone)) no('כתבו מספר טלפון בספרות, למשל 03-5550100.');
      if (email && !/^[^\s@"<>]+@[^\s@"<>]+\.[^\s@"<>]+$/.test(email)) no('כתובת המייל לא תקינה.');
      c.info = { name: line(i.name, 40, 'שם העסק', true), phone, email, address: line(i.address, 160, 'כתובת'), hours: line(i.hours, 160, 'שעות'), title: line(i.title, 90, 'כותרת בגוגל', true), desc: line(i.desc, 300, 'תיאור בגוגל'), google: !!i.google, quoteNote: line(i.quoteNote, 300, 'שורה בתחתית הצעת המחיר') };
    }
    return c;
  };
  const state = async env => {
    const { rev, content } = await latest(env);
    const { results } = await env.DB.prepare('SELECT id, at, what FROM versions ORDER BY id DESC LIMIT 40').all();
    return { rev, content, versions: results };
  };
  const save = async (env, rev, what, data) => {
    const now = Date.now();
    const row = await env.DB.prepare('INSERT INTO versions (at, what, data) SELECT ?, ?, ? WHERE COALESCE((SELECT MAX(id) FROM versions), 0) = ? RETURNING id').bind(now, what, JSON.stringify(data), rev).first();
    if (!row) throw new Fail(409, 'האתר השתנה בינתיים ממקום אחר. רעננו את הדף ונסו שוב.');
    await env.DB.prepare('DELETE FROM versions WHERE id NOT IN (SELECT id FROM versions ORDER BY id DESC LIMIT 40)').run();
    await sweep(env, now);
    return json(await state(env));
  };
  // תמונות שאף גרסה שמורה לא משתמשת בהן נמחקות אחרי יום
  const sweep = async (env, now) => {
    const { results } = await env.DB.prepare("SELECT id FROM photos WHERE at < ? AND NOT EXISTS (SELECT 1 FROM versions WHERE instr(data, '/photo/' || photos.id)) LIMIT 20").bind(now - 864e5).all();
    for (const { id } of results) { await env.PHOTOS.delete(id); await env.DB.prepare('DELETE FROM photos WHERE id = ?').bind(id).run(); }
  };
  const read = async req => {
    const t = await req.text();
    if (t.length > 200000) throw new Fail(413, 'יותר מדי תוכן בשמירה אחת.');
    try { const d = JSON.parse(t); if (d && typeof d === 'object') return d; } catch {}
    no('בקשה לא תקינה.');
  };
  return async (req, env, path) => {
    const m = req.method;
    if (path === '/site' && m === 'GET') {
      const html = await (await env.ASSETS.fetch(new Request(new URL('/', req.url)))).text();
      return json({ ...await state(env), defaults: { info: INFO, projects: PROJECTS, faq: FAQ }, page: html });
    }
    if (path === '/site' && m === 'PUT') {
      const d = await read(req), { content } = await latest(env);
      return save(env, d.rev, line(d.what, 120, 'שינוי') || 'שינוי באתר', merge(content, d));
    }
    if (path === '/site/restore' && m === 'POST') {
      const d = await read(req);
      const row = d.id === 0 ? { data: JSON.stringify(EMPTY), at: 0 } : await env.DB.prepare('SELECT data, at FROM versions WHERE id = ?').bind(+d.id || -1).first();
      if (!row) throw new Fail(404, 'הגרסה הזאת כבר לא שמורה.');
      return save(env, d.rev, d.id === 0 ? 'חזרה לאתר המקורי' : 'חזרה לגרסה קודמת', JSON.parse(row.data));
    }
    if (path === '/photos' && m === 'POST') {
      const size = +req.headers.get('Content-Length') || 0;
      if (size > 4e6) throw new Fail(413, 'התמונה גדולה מדי.');
      const buf = await req.arrayBuffer(), b = new Uint8Array(buf, 0, Math.min(12, buf.byteLength)), s = String.fromCharCode(...b);
      if (buf.byteLength > 4e6) throw new Fail(413, 'התמונה גדולה מדי.');
      const type = s.startsWith('\xff\xd8\xff') ? 'image/jpeg' : s.startsWith('RIFF') && s.slice(8) === 'WEBP' ? 'image/webp' : no('אפשר להעלות רק תמונות.');
      const id = [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, '0')).join('');
      await env.PHOTOS.put(id, buf, { metadata: { type } });
      await env.DB.prepare('INSERT INTO photos (id, at) VALUES (?, ?)').bind(id, Date.now()).run();
      return json({ src: '/photo/' + id }, 201);
    }
    throw new Fail(404, 'לא נמצא.');
  };
}
