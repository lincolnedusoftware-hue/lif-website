// Asks every visitor for a reviewer login (HTTP Basic Auth).
// Logins live in the REVIEW_USERS environment variable as "Name:password;Name2:password2".
export const config = { matcher: '/:path*' };

function users() {
  const out = {};
  for (const pair of String(process.env.REVIEW_USERS || '').split(';')) {
    const i = pair.indexOf(':');
    if (i > 0) out[pair.slice(0, i).trim()] = pair.slice(i + 1);
  }
  return out;
}

export default function middleware(request) {
  const h = request.headers.get('authorization') || '';
  if (h.startsWith('Basic ')) {
    try {
      const raw = atob(h.slice(6));
      const i = raw.indexOf(':');
      const name = raw.slice(0, i), pass = raw.slice(i + 1);
      const list = users();
      if (name && Object.prototype.hasOwnProperty.call(list, name) && list[name] === pass) return;
    } catch (e) {}
  }
  return new Response('Please sign in to the LIF article review.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="LIF article review", charset="UTF-8"', 'Cache-Control': 'no-store' },
  });
}
