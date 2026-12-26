import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { renderMarkdown } from '../build/content.mjs';

const legacy = [
  'b001-tro-dua-cua-su-ngau-nhien-taleb',
  'b001-tro-dua-cua-su-ngau-nhien-taleb-p2',
  'b002-never-split-the-difference-chris-voss',
  'b003-van-minh-phuong-tay-va-phan-con-lai-cua-the-gioi-niall-ferguson',
  'b003-van-minh-phuong-tay-va-phan-con-lai-cua-the-gioi-niall-ferguson-p2',
  'dataviz-in-r-_-01-bar-chart-simple',
  'dataviz-in-r-_-02-bar-chart-multiple-response-questions',
  'dataviz-in-r-_-03-load-evs-dataset',
  'dataviz-in-r-_-03b-bar-chart-multiple-response-and-questions',
  'dataviz-in-r-_-04-bar-chart-multiple-response---likert-plot',
  'dataviz-in-r-_-05-bar-chart---playing-with-facet',
];

const file = (path) => readFile(join('dist', path), 'utf8');
const exists = async (path) => (await stat(join('dist', path))).isFile();

test('Markdown preserves notebook tables and unique Vietnamese heading anchors', () => {
  const { html, headings } = renderMarkdown('## Dữ liệu\n\n## Dữ liệu\n\n| a | b |\n| - | - |\n| 1 | 2 |\n\n```r\nhead(x)\n```');
  assert.deepEqual(headings.map((heading) => heading.id), ['dữ-liệu', 'dữ-liệu-1']);
  assert.match(html, /<h2 id="dữ-liệu-1">Dữ liệu<\/h2>/);
  assert.match(html, /<div class="dataframe"[^>]+><table>/);
  assert.match(html, /<code class="language-r">head\(x\)/);
});

test('Markdown links use allowed schemes and escape attributes', () => {
  const { html } = renderMarkdown('[bad](javascript:alert\(1\)) [ok](/books/)\n\n![plot](/assets/plot.png)');
  assert.doesNotMatch(html, /href="javascript:/);
  assert.match(html, /href="\/books\/"/);
  assert.match(html, /src="\/assets\/plot.png" alt="plot"/);
});

test('static build retains public URLs and checks internal navigation and assets', async () => {
  execFileSync(process.execPath, ['build/site.mjs']);
  for (const slug of legacy) assert(await exists(`posts/${slug}/index.html`));
  for (const path of ['index.html', '404.html', 'about/index.html', 'posts/index.html', 'posts/2/index.html', 'posts/3/index.html', 'books/index.html', 'category/books/index.html', 'category/ggplot/index.html', 'sitemap.xml']) assert(await exists(path));
  for (const slug of ['blog-build-progress', 'test-mdx-components']) {
    await assert.rejects(stat(`dist/posts/${slug}`), { code: 'ENOENT' });
  }
  const notebook = await file('posts/dataviz-in-r-_-05-bar-chart---playing-with-facet/index.html');
  assert.match(notebook, /<table>/);
  assert.doesNotMatch(notebook, /<DataFrame>/i);
  const paths = (await readdir('dist', { recursive: true })).filter((path) => path.endsWith('.html'));
  const anchors = new Map();
  for (const path of paths) {
    const html = await file(path);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id);
    assert.equal(new Set(ids).size, ids.length, `duplicate id on ${path}`);
    anchors.set(path, new Set(ids));
  }
  for (const path of paths) {
    const html = await file(path);
    for (const [, target] of html.matchAll(/\s(?:href|src)="(\/(?!\/)[^"]*|#[^"]*)"/g)) {
      const [route, anchor] = target.split('#');
      if (route) {
        const url = decodeURI(route.split('?')[0]).slice(1);
        const destination = url.endsWith('/') || !url ? `${url}index.html` : url;
        assert(await exists(destination), `${path}: broken local URL ${target}`);
        if (anchor) assert(anchors.get(destination)?.has(decodeURI(anchor)), `${path}: missing ${target}`);
      } else if (anchor) assert(anchors.get(path).has(decodeURI(anchor)), `${path}: missing ${target}`);
    }
  }
});
