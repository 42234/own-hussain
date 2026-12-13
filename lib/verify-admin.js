/* Verifies a Supabase access token and that it belongs to the admin account. */
async function verifyAdmin(req) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !anonKey) {
    return { ok: false, status: 503, error: 'Supabase is not configured' };
  }

  const adminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  if (!adminEmail) {
    return { ok: false, status: 503, error: 'ADMIN_EMAIL is not configured' };
  }

  const header = req.headers.authorization || '';
  const accessToken = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!accessToken) {
    return { ok: false, status: 401, error: 'Missing admin session' };
  }

  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${accessToken}` }
    });
    if (!res.ok) {
      return { ok: false, status: 401, error: 'Invalid admin session' };
    }

    const user = await res.json();
    if (String(user.email || '').toLowerCase() !== adminEmail) {
      return { ok: false, status: 403, error: 'Admin access required' };
    }

    return { ok: true, user };
  } catch (err) {
    return { ok: false, status: 502, error: 'Could not verify admin session' };
  }
}

module.exports = { verifyAdmin };
