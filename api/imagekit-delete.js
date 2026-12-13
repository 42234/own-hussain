/* Deletes an ImageKit asset on behalf of the authenticated admin. */
const { verifyAdmin } = require('../lib/verify-admin');

function readJsonBody(req) {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      try { return Promise.resolve(JSON.parse(req.body)); } catch (err) { return Promise.resolve({}); }
    }
    return Promise.resolve(req.body || {});
  }
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => { data += chunk; });
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); } catch (err) { resolve({}); }
    });
    req.on('error', () => resolve({}));
  });
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!privateKey) {
    return res.status(503).json({ error: 'ImageKit is not configured' });
  }

  const auth = await verifyAdmin(req);
  if (!auth.ok) {
    return res.status(auth.status).json({ error: auth.error });
  }

  const body = await readJsonBody(req);
  const fileId = body && body.fileId;
  if (!fileId) {
    return res.status(400).json({ error: 'fileId is required' });
  }
  const basic = Buffer.from(`${privateKey}:`).toString('base64');
  try {
    const response = await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(fileId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Basic ${basic}` }
    });
    if (!response.ok && response.status !== 404) {
      return res.status(502).json({ error: 'ImageKit delete failed' });
    }
  } catch (err) {
    return res.status(502).json({ error: 'Could not reach ImageKit' });
  }

  return res.status(200).json({ ok: true });
};
