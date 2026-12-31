import { signal } from '../lib/guardian.mjs';
export default { fetch() {
  signal('probe','legacy-probe');
  return new Response('Not found',{status:404,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Content-Type':'text/plain; charset=utf-8'}});
}};
