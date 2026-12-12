// Rev71 Driver cloud sync: stores profiles as JSON files in this GitHub repo (profiles/<name>.json).
// Only GITHUB_TOKEN must be set in Vercel (fine-grained, Contents: read/write on this repo).
// GITHUB_REPO, GITHUB_BRANCH and SYNC_KEY have defaults below and can be overridden in Vercel.
// GET  /api/profiles            -> { names: [...] }      (needs key)
// GET  /api/profiles?name=X     -> profile JSON          (Default is public, others need key)
// PUT  /api/profiles?name=X     -> save                  (needs key, Default is read-only)
// DELETE /api/profiles?name=X   -> delete                (needs key, Default is read-only)

const DIR = 'profiles';

export default async function handler(req, res) {
  const { GITHUB_TOKEN: T, GITHUB_REPO: R = 'ItsIsmailRobin/rev71-studio', GITHUB_BRANCH: B = 'main', SYNC_KEY: K = 'rev71-UN4T1d122Vr4KLfFLQpvODO7' } = process.env;
  if (!T) return res.status(500).send('Server not set up: add GITHUB_TOKEN in Vercel');

  const name = String(req.query.name || '').replace(/[^\w\- ]/g, '').trim().slice(0, 40);
  const authed = K && req.headers['x-sync-key'] === K;
  const isDefault = name === 'Default';

  const gh = (path, opt = {}) =>
    fetch(`https://api.github.com/repos/${R}/contents/${path}${opt.method ? '' : `?ref=${B}`}`, {
      ...opt,
      headers: {
        Authorization: `Bearer ${T}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'rev71-driver',
        ...(opt.body ? { 'Content-Type': 'application/json' } : {}),
      },
    });
  const file = n => `${DIR}/${encodeURIComponent(n)}.json`;
  const sha = async n => { const r = await gh(file(n)); return r.ok ? (await r.json()).sha : undefined; };

  try {
    if (req.method === 'GET' && !name) {
      if (!authed) return res.status(401).send('Wrong sync key');
      const r = await gh(DIR);
      if (r.status === 404) return res.json({ names: [] });
      const list = await r.json();
      return res.json({ names: list.filter(f => f.name.endsWith('.json')).map(f => decodeURIComponent(f.name.slice(0, -5))) });
    }

    if (req.method === 'GET') {
      if (!isDefault && !authed) return res.status(401).send('Wrong sync key');
      const r = await gh(file(name));
      if (!r.ok) return res.status(404).send('Not found');
      const j = await r.json();
      res.setHeader('Cache-Control', 'no-store');
      return res.json(JSON.parse(Buffer.from(j.content, 'base64').toString('utf8')));
    }

    if (!authed) return res.status(401).send('Wrong sync key');
    if (!name) return res.status(400).send('Missing name');
    if (isDefault) return res.status(403).send('Default is read-only. Edit profiles/Default.json in the repo.');

    if (req.method === 'PUT') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!body || typeof body !== 'object' || !body.lighting) return res.status(400).send('Not a profile');
      body.name = name;
      const text = JSON.stringify(body, null, 2);
      if (text.length > 500000) return res.status(413).send('Profile too large');
      const r = await gh(file(name), {
        method: 'PUT',
        body: JSON.stringify({ message: `Sync profile: ${name}`, content: Buffer.from(text).toString('base64'), branch: B, sha: await sha(name) }),
      });
      if (!r.ok) return res.status(502).send(await r.text());
      return res.json({ ok: true });
    }

    if (req.method === 'DELETE') {
      const s = await sha(name);
      if (!s) return res.json({ ok: true });
      const r = await gh(file(name), { method: 'DELETE', body: JSON.stringify({ message: `Delete profile: ${name}`, sha: s, branch: B }) });
      if (!r.ok) return res.status(502).send(await r.text());
      return res.json({ ok: true });
    }

    return res.status(405).send('Method not allowed');
  } catch (e) {
    return res.status(500).send(String(e.message || e));
  }
}
