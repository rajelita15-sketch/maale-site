// השרת של מעלה: שומר בקשות מהטופס ומשרת את פאנל הניהול
const KINDS = ['בניין מגורים', 'בניין משרדים', 'בניין בלי מעלית'];
const NEEDS = ['שירות שוטף', 'תקלות שחוזרות', 'שדרוג מעלית ישנה', 'תוספת מעלית'];
const PLANS = ['', 'שירות', 'שירות מלא', 'עוד לא יודעים'];
const ROLES = ['', 'ועד הבית', 'חברת ניהול', 'אחר'];
const TIMES = ['', 'בבוקר', 'בצהריים', 'בערב'];
const STATUS = { new: 'חדשה', call: 'שיחה', survey: 'סקר בבניין', quote: 'הצעה נשלחה', won: 'נסגרה', lost: 'לא רלוונטית' };
const WEEK = 7 * 864e5;

class Fail extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const json = (data, status = 200, headers = {}) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers } });
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const bytes = s => new TextEncoder().encode(s);
const sha = async s => hex(await crypto.subtle.digest('SHA-256', bytes(s)));
const random = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const same = (a, b) => {
  const x = bytes(a), y = bytes(b);
  return x.byteLength === y.byteLength && crypto.subtle.timingSafeEqual(x, y);
};

// הסיסמה נשמרת מעורבלת, ונעולה גם במפתח שלא נמצא במסד הנתונים
async function hashPassword(password, salt, env) {
  const raw = await crypto.subtle.importKey('raw', bytes(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(salt), iterations: 20000 }, raw, 256);
  const key = await crypto.subtle.importKey('raw', bytes(env.PEPPER), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, bits));
}
const setting = async (env, key) => (await env.DB.prepare('SELECT value FROM settings WHERE key = ?').bind(key).first())?.value;
const put = (env, key, value) => env.DB.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value').bind(key, value);
const checkPassword = async (env, password) => {
  const [salt, hash] = (await setting(env, 'password') || '').split(':');
  return !!hash && same(await hashPassword(String(password || ''), salt, env), hash);
};
const newPassword = async (env, password) => {
  if (typeof password !== 'string' || password.length < 10 || password.length > 200) throw new Fail(400, 'הסיסמה צריכה להיות באורך 10 תווים לפחות.');
  const salt = random(16);
  return put(env, 'password', `${salt}:${await hashPassword(password, salt, env)}`);
};

const COOKIE = '__Host-maale';
const cookie = (token, age) => `${COOKIE}=${token}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict`;
const readToken = req => req.headers.get('Cookie')?.match(/(?:^|; )__Host-maale=([0-9a-f]{64})/)?.[1];
async function openSession(env) {
  const token = random(32), now = Date.now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(now),
    env.DB.prepare('INSERT INTO sessions (hash, expires_at) VALUES (?, ?)').bind(await sha(token), now + WEEK),
  ]);
  return cookie(token, WEEK / 1000);
}
const signedIn = async (req, env) => {
  const token = readToken(req);
  return !!token && !!(await env.DB.prepare('SELECT 1 FROM sessions WHERE hash = ? AND expires_at > ?').bind(await sha(token), Date.now()).first());
};

async function body(req) {
  if (!(req.headers.get('Content-Type') || '').startsWith('application/json')) throw new Fail(415, 'בקשה לא תקינה.');
  const text = await req.text();
  if (text.length > 20000) throw new Fail(413, 'הבקשה ארוכה מדי.');
  try { const d = JSON.parse(text); if (d && typeof d === 'object') return d; } catch {}
  throw new Fail(400, 'בקשה לא תקינה.');
}
const limit = async (limiter, req, name) => {
  const { success } = await limiter.limit({ key: `${name}:${req.headers.get('CF-Connecting-IP') || 'local'}` });
  if (!success) throw new Fail(429, 'יותר מדי ניסיונות. חכו דקה ונסו שוב.');
};
const text = (v, max, message) => {
  const s = typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').trim() : '';
  if (!s || s.length > max) throw new Fail(400, message);
  return s;
};
const pick = (v, list) => { if (!list.includes(v ?? '')) throw new Fail(400, 'בקשה לא תקינה.'); return v ?? ''; };
const whole = (v, min, max, message) => { if (!Number.isInteger(v) || v < min || v > max) throw new Fail(400, message); return v; };

function readRequest(d) {
  const kind = pick(d.building?.kind, KINDS), none = kind === KINDS[2];
  const needs = Array.isArray(d.request?.needs) ? [...new Set(d.request.needs)] : [];
  if (!needs.length || needs.some(n => !NEEDS.includes(n))) throw new Fail(400, 'בחרו לפחות דבר אחד שצריך.');
  const phone = String(d.contact?.phone || '').replace(/[\s-]/g, '');
  if (!/^0\d{8,9}$/.test(phone)) throw new Fail(400, 'כתבו מספר טלפון ישראלי תקין.');
  return {
    kind, phone, needs: JSON.stringify(needs),
    address: text(d.building.address, 160, 'חסרה כתובת הבניין.'),
    floors: whole(d.building.floors, 1, 99, 'כתבו מספר קומות בין 1 ל-99.'),
    lifts: none ? 0 : whole(d.elevators?.count, 1, 30, 'כתבו מספר מעליות בין 1 ל-30.'),
    plan: none ? '' : pick(d.request.plan, PLANS),
    name: text(d.contact.name, 80, 'חסר שם מלא.'),
    role: pick(d.contact.role, ROLES), best_time: pick(d.contact.when, TIMES),
  };
}

async function submit(req, env) {
  await limit(env.FORM_LIMIT, req, 'form');
  const d = await body(req), r = readRequest(d), now = Date.now();
  const cols = ['kind', 'address', 'floors', 'lifts', 'needs', 'plan', 'name', 'role', 'phone', 'best_time'], vals = cols.map(c => r[c]);
  // תיקון של בקשה שנשלחה מאותו דפדפן, כל עוד לא התחילו לטפל בה
  if (typeof d.key === 'string' && /^[0-9a-f]{48}$/.test(d.key)) {
    const row = await env.DB.prepare(`UPDATE requests SET ${cols.map(c => `${c} = ?`).join(', ')}, updated_at = ? WHERE edit_key = ? AND status = 'new' RETURNING id`).bind(...vals, now, await sha(d.key)).first();
    if (row) {
      await env.DB.prepare("INSERT INTO events (request_id, at, type, text) VALUES (?, ?, 'edit', 'הפונה תיקן את הפרטים')").bind(row.id, now).run();
      return json({ id: row.id, key: d.key });
    }
  }
  const key = random(24);
  const row = await env.DB.prepare(`INSERT INTO requests (created_at, updated_at, edit_key, ${cols.join(', ')}) VALUES (?, ?, ?, ${cols.map(() => '?').join(', ')}) RETURNING id`).bind(now, now, await sha(key), ...vals).first();
  return json({ id: row.id, key }, 201);
}

const FIELDS = 'id, created_at, updated_at, status, kind, address, floors, lifts, needs, plan, name, role, phone, best_time, quote, demo';
const shape = r => ({ ...r, needs: JSON.parse(r.needs), quote: JSON.parse(r.quote), demo: !!r.demo });
async function detail(env, id) {
  const [a, b] = await env.DB.batch([
    env.DB.prepare(`SELECT ${FIELDS} FROM requests WHERE id = ?`).bind(id),
    env.DB.prepare('SELECT id, at, type, text FROM events WHERE request_id = ? ORDER BY at DESC, id DESC LIMIT 200').bind(id),
  ]);
  if (!a.results[0]) throw new Fail(404, 'הבקשה לא נמצאה. ייתכן שנמחקה.');
  return { ...shape(a.results[0]), events: b.results };
}
function readQuote(q) {
  if (!Array.isArray(q?.lines) || q.lines.length > 30) throw new Fail(400, 'הצעת המחיר לא תקינה.');
  return JSON.stringify({
    note: typeof q.note === 'string' ? q.note.slice(0, 1500) : '',
    lines: q.lines.map(l => ({
      what: text(l.what, 200, 'בכל שורה בהצעה צריך תיאור.'),
      price: whole(l.price, 0, 1e7, 'בכל שורה בהצעה צריך מחיר בשקלים שלמים.'),
      monthly: !!l.monthly,
    })),
  });
}

async function admin(req, env, path) {
  const m = req.method;
  if (path === '/requests' && m === 'GET') {
    const { results } = await env.DB.prepare(`SELECT ${FIELDS} FROM requests ORDER BY created_at DESC LIMIT 1000`).all();
    return json({ requests: results.map(shape) });
  }
  if (path === '/examples' && m === 'DELETE') {
    await env.DB.batch([env.DB.prepare('DELETE FROM events WHERE request_id IN (SELECT id FROM requests WHERE demo = 1)'), env.DB.prepare('DELETE FROM requests WHERE demo = 1')]);
    return json({ ok: true });
  }
  if (path === '/password' && m === 'POST') {
    await limit(env.LOGIN_LIMIT, req, 'login');
    const d = await body(req);
    if (!await checkPassword(env, d.current)) throw new Fail(400, 'הסיסמה הנוכחית לא נכונה.');
    await env.DB.batch([await newPassword(env, d.password), env.DB.prepare('DELETE FROM sessions')]);
    return json({ ok: true }, 200, { 'Set-Cookie': await openSession(env) });
  }
  const hit = path.match(/^\/requests\/(\d{1,9})(\/notes)?$/);
  if (!hit) throw new Fail(404, 'לא נמצא.');
  const id = +hit[1], now = Date.now();
  const event = (type, t) => env.DB.prepare('INSERT INTO events (request_id, at, type, text) SELECT id, ?, ?, ? FROM requests WHERE id = ?').bind(now, type, t, id);
  if (hit[2]) {
    if (m !== 'POST') throw new Fail(405, 'לא נתמך.');
    const d = await body(req);
    const note = typeof d.text === 'string' ? d.text.trim() : '';
    if (!note || note.length > 2000) throw new Fail(400, 'כתבו הערה של עד 2,000 תווים.');
    await event('note', note).run();
    return json(await detail(env, id), 201);
  }
  if (m === 'GET') return json(await detail(env, id));
  if (m === 'DELETE') {
    await env.DB.batch([env.DB.prepare('DELETE FROM events WHERE request_id = ?').bind(id), env.DB.prepare('DELETE FROM requests WHERE id = ?').bind(id)]);
    return json({ ok: true });
  }
  if (m === 'PATCH') {
    const d = await body(req), jobs = [];
    if (d.status !== undefined) {
      if (!Object.hasOwn(STATUS, d.status)) throw new Fail(400, 'שלב לא מוכר.');
      jobs.push(event('status', STATUS[d.status]), env.DB.prepare('UPDATE requests SET status = ?, updated_at = ? WHERE id = ?').bind(d.status, now, id));
    }
    if (d.quote !== undefined) jobs.push(event('quote', 'הצעת המחיר עודכנה'), env.DB.prepare('UPDATE requests SET quote = ?, updated_at = ? WHERE id = ?').bind(readQuote(d.quote), now, id));
    if (!jobs.length) throw new Fail(400, 'אין מה לעדכן.');
    await env.DB.batch(jobs);
    return json(await detail(env, id));
  }
  throw new Fail(405, 'לא נתמך.');
}

async function api(req, env) {
  const url = new URL(req.url), path = url.pathname.slice(4), m = req.method;
  // שינויים מתקבלים רק מהאתר עצמו
  if (m !== 'GET' && req.headers.get('Origin') !== url.origin) throw new Fail(403, 'הבקשה נדחתה.');
  if (path === '/requests' && m === 'POST') return submit(req, env);
  if (path === '/session' && m === 'GET') return json({ in: await signedIn(req, env), ready: !!await setting(env, 'password') });
  if (path === '/login' && m === 'POST') {
    await limit(env.LOGIN_LIMIT, req, 'login');
    if (!await checkPassword(env, (await body(req)).password)) throw new Fail(401, 'הסיסמה לא נכונה.');
    return json({ ok: true }, 200, { 'Set-Cookie': await openSession(env) });
  }
  // קישור חד-פעמי לבחירת סיסמה
  if (path === '/setup' && m === 'POST') {
    await limit(env.LOGIN_LIMIT, req, 'login');
    const d = await body(req), saved = await setting(env, 'setup');
    if (!saved || !same(await sha(String(d.code || '')), saved)) throw new Fail(400, 'הקישור כבר נוצל או לא תקין.');
    await env.DB.batch([await newPassword(env, d.password), env.DB.prepare("DELETE FROM settings WHERE key = 'setup'"), env.DB.prepare('DELETE FROM sessions')]);
    return json({ ok: true }, 200, { 'Set-Cookie': await openSession(env) });
  }
  if (path === '/logout' && m === 'POST') {
    const token = readToken(req);
    if (token) await env.DB.prepare('DELETE FROM sessions WHERE hash = ?').bind(await sha(token)).run();
    return json({ ok: true }, 200, { 'Set-Cookie': cookie('', 0) });
  }
  if (path.startsWith('/admin/')) {
    if (!await signedIn(req, env)) throw new Fail(401, 'צריך להיכנס מחדש.');
    return admin(req, env, path.slice(6));
  }
  throw new Fail(404, 'לא נמצא.');
}

export default {
  async fetch(req, env) {
    if (!new URL(req.url).pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    try {
      return await api(req, env);
    } catch (e) {
      if (e instanceof Fail) return json({ error: e.message }, e.status);
      console.error(e?.stack || e);
      return json({ error: 'משהו השתבש אצלנו. נסו שוב בעוד רגע.' }, 500);
    }
  },
};

export { Fail, json, signedIn };
