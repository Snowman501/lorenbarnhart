import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
await rm('public', { recursive: true, force: true });
await mkdir('public');
for (const entry of await readdir('.', { withFileTypes: true })) {
  const directories = ['assets', 'about', 'books', 'she-said-hi', 'guestbook-admin', 'subscribers-admin', 'author-help', 'author-help-admin', 'news', 'discover', 'booksellers', 'reading-vault', 'press'];
  const staticFile = entry.isFile() && /\.(html|txt|xml|jpg|jpeg|png|webp|svg|ico|avif)$/i.test(entry.name);
  if (staticFile || (entry.isDirectory() && directories.includes(entry.name))) {
    await cp(entry.name, `public/${entry.name}`, { recursive: true });
  }
}
const coverB64 = await readFile('assets/solon-cover.b64', 'utf8');
await writeFile('public/assets/solon-cover.jpg', Buffer.from(coverB64.replace(/\s+/g, ''), 'base64'));
await rm('public/assets/solon-cover.b64', { force: true });
const flyerB64 = await readFile('assets/memoir-flyer.b64', 'utf8');
await writeFile('public/assets/the-weight-of-silence-flyer.pdf', Buffer.from(flyerB64.replace(/\s+/g, ''), 'base64'));
await rm('public/assets/memoir-flyer.b64', { force: true });
console.log('Static website copied to public. API code stays server-side.');

// Install Vercel Web Analytics on public pages only. No admin tracking.
const excluded = new Set(['guestbook-admin', 'subscribers-admin', 'author-help-admin']);
const analytics = '<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments);};</script><script defer src="/_vercel/insights/script.js"></script>';
async function addAnalytics(directory) {
  for (const item of await readdir(directory, { withFileTypes: true })) {
    const path = directory + '/' + item.name;
    if (item.isDirectory()) { if (!excluded.has(item.name) && item.name !== 'assets') await addAnalytics(path); }
    else if (item.name.endsWith('.html')) {
      const html = await readFile(path, 'utf8');
      if (html.includes('</head>') && !html.includes('/_vercel/insights/script.js')) await writeFile(path, html.replace('</head>', analytics + '</head>'));
    }
  }
}
await addAnalytics('public');
