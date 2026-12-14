const DEFAULT_CATEGORIES = [
  'tech',
  'audio',
  'home',
  'fitness',
  'gaming',
  'wearables',
  'beauty',
  'smart-home',
  'clothing'
];

function siteOrigin(req) {
  const configured = String(process.env.SITE_URL || '').trim().replace(/\/+$/, '');
  if (configured) return configured;
  const proto = String(req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim() || 'https';
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  return host ? proto + '://' + host : '';
}

function escapeXml(value) {
  return String(value == null ? '' : value).replace(/[<>&'"]/g, function (char) {
    return ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[char];
  });
}

async function supabaseRows(table, query) {
  const url = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = String(process.env.SUPABASE_ANON_KEY || '').trim();
  if (!url || !key) return null;
  const controller = new AbortController();
  const timer = setTimeout(function () { controller.abort(); }, 8000);
  try {
    const res = await fetch(url + '/rest/v1/' + table + '?' + query, {
      headers: { apikey: key, Authorization: 'Bearer ' + key, Accept: 'application/json' },
      signal: controller.signal
    });
    if (!res.ok) return null;
    const rows = await res.json();
    return Array.isArray(rows) ? rows : null;
  } catch (err) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).send('Method not allowed');
  }

  const origin = siteOrigin(req);
  if (!origin) return res.status(500).send('Site URL is not configured');

  const productRows = await supabaseRows('products', 'select=id,updated_at&order=updated_at.desc');
  const categoryRows = await supabaseRows('categories', 'select=slug&order=created_at.asc');
  const categories = categoryRows && categoryRows.length
    ? categoryRows.map(function (row) { return row.slug; }).filter(Boolean)
    : DEFAULT_CATEGORIES;

  const entries = [];
  entries.push({ loc: origin + '/', lastmod: new Date().toISOString().slice(0, 10), changefreq: 'daily', priority: '1.0' });
  entries.push({ loc: origin + '/category', lastmod: new Date().toISOString().slice(0, 10), changefreq: 'daily', priority: '0.9' });

  categories.forEach(function (slug) {
    entries.push({
      loc: origin + '/category?cat=' + encodeURIComponent(slug),
      changefreq: 'weekly',
      priority: '0.8'
    });
  });

  (productRows || []).forEach(function (row) {
    if (!row || !row.id) return;
    entries.push({
      loc: origin + '/product?id=' + encodeURIComponent(row.id),
      lastmod: row.updated_at ? String(row.updated_at).slice(0, 10) : undefined,
      changefreq: 'weekly',
      priority: '0.7'
    });
  });

  const body = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.map(function (entry) {
      return '  <url>\n' +
        '    <loc>' + escapeXml(entry.loc) + '</loc>\n' +
        (entry.lastmod ? '    <lastmod>' + escapeXml(entry.lastmod) + '</lastmod>\n' : '') +
        '    <changefreq>' + entry.changefreq + '</changefreq>\n' +
        '    <priority>' + entry.priority + '</priority>\n' +
        '  </url>';
    }).join('\n') +
    '\n</urlset>\n';

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  return res.status(200).send(body);
};
