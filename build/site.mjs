import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { archiveUrl, categories, categoryUrl, loadPosts, postUrl, readJson } from './content.mjs';
import { about, archive, article, bookshelf, home, missing, origin } from './views.mjs';

const posts = await loadPosts();
if (posts.length === 0) throw new Error('No published posts');
const books = await readJson('content/books.json');
const groups = Object.fromEntries(Object.keys(categories).map((key) => [key, posts.filter((post) => post.category === key)]).filter(([, group]) => group.length));
const counts = Object.fromEntries(Object.entries(groups).map(([key, group]) => [key, group.length]));
const routes = new Map([
  ['/', home(posts, counts)],
  ['/about/', about()],
  ['/books/', bookshelf(books, new Set(posts.map(postUrl)))],
  ['/404.html', missing()],
]);

const pageSize = 5;
const totalPages = Math.ceil(posts.length / pageSize);
for (let page = 1; page <= totalPages; page++) {
  routes.set(archiveUrl(page), archive({ posts: posts.slice((page - 1) * pageSize, page * pageSize), counts, page, totalPages }));
}
for (const [category, group] of Object.entries(groups)) {
  const ordered = category === 'ggplot' ? group.slice().reverse() : group;
  routes.set(categoryUrl(category), archive({ posts: ordered, counts, page: 1, category }));
}
for (const post of posts) routes.set(postUrl(post), article(post, groups[post.category]));

const output = 'dist';
await rm(output, { recursive: true, force: true });
await cp('public', output, { recursive: true });
for (const [url, html] of routes) {
  const file = join(output, url.slice(1), url.endsWith('/') ? 'index.html' : '');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}
// Upload exactly the generated site; no Jekyll processing if deployed as static files.
await writeFile(join(output, '.nojekyll'), '');
await writeFile(join(output, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...routes.keys()].filter((url) => url !== '/404.html').map((url) => `  <url><loc>${origin}${url}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`Built ${routes.size} pages (${posts.length} posts) into ${output}/`);
