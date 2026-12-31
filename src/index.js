// הכניסה לשרת: העמוד עצמו, התמונות שהועלו, וכל השאר ב-worker.js
import base, { Fail, json, signedIn } from './worker.js';
import { page, photo, siteAdmin } from './site.js';

const site = siteAdmin({ Fail, json });
export default {
  async fetch(req, env) {
    const url = new URL(req.url), path = url.pathname, read = req.method === 'GET' || req.method === 'HEAD';
    if (path === '/' && read) return page(req, env);
    const id = path.match(/^\/photo\/([0-9a-f]{24})$/)?.[1];
    if (id && read) return photo(req, env, id);
    if (!/^\/api\/admin\/(site|photos)(\/|$)/.test(path)) return base.fetch(req, env);
    try {
      if (!read && req.headers.get('Origin') !== url.origin) throw new Fail(403, 'הבקשה נדחתה.');
      if (!await signedIn(req, env)) throw new Fail(401, 'צריך להיכנס מחדש.');
      return await site(req, env, path.slice(10));
    } catch (e) {
      if (e instanceof Fail) return json({ error: e.message }, e.status);
      console.error(e?.stack || e);
      return json({ error: 'משהו השתבש אצלנו. נסו שוב בעוד רגע.' }, 500);
    }
  },
};
