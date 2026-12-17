/* Creates a customer account with the email already confirmed so sign-up is
   instant. Requires SUPABASE_SERVICE_ROLE_KEY (server-only, never expose it). */
const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

function send(res, status, body) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(body);
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'Method not allowed' });
  }

  if (!SUPABASE_URL || !SERVICE_KEY) {
    return send(res, 503, { error: 'Instant sign-up is not configured', code: 'not_configured' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (err) { body = {}; }
  }
  body = body || {};

  const name = String(body.name || '').trim().slice(0, 80);
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');

  if (!name) return send(res, 400, { error: 'Please enter your full name.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(res, 400, { error: 'Enter a valid email address.' });
  if (password.length < 6) return send(res, 400, { error: 'Use a password with at least 6 characters.' });

  try {
    const response = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SERVICE_KEY,
        Authorization: `Bearer ${SERVICE_KEY}`
      },
      body: JSON.stringify({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: name }
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = data.msg || data.message || data.error_description || data.error || '';
      if (response.status === 422 || /already|exists|registered/i.test(message)) {
        return send(res, 409, { error: 'An account already exists with this email. Please sign in instead.' });
      }
      return send(res, response.status || 500, { error: message || 'Could not create the account.' });
    }

    return send(res, 201, { ok: true, user: { id: data.id, email: data.email } });
  } catch (err) {
    return send(res, 502, { error: 'Could not create the account. Please try again.' });
  }
};
