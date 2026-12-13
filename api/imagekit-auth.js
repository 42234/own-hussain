/* Issues short-lived ImageKit upload credentials to the authenticated admin.
   The private key stays in the Vercel environment and never reaches the browser. */
const crypto = require('crypto');
const { verifyAdmin } = require('../lib/verify-admin');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
  if (!privateKey || !publicKey) {
    return res.status(503).json({ error: 'ImageKit is not configured' });
  }

  const auth = await verifyAdmin(req);
  if (!auth.ok) {
    return res.status(auth.status).json({ error: auth.error });
  }

  const token = crypto.randomUUID();
  const expire = Math.floor(Date.now() / 1000) + 30 * 60;
  const signature = crypto.createHmac('sha1', privateKey).update(token + expire).digest('hex');

  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ token, expire, signature, publicKey });
};
