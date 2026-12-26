import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { Marked, Renderer } from 'marked';

export const categories = {
  books: { name: 'Ghi chú đọc sách', short: 'Đọc sách', description: 'Những điều đọng lại sau khi gấp sách.' },
  ggplot: { name: 'DataViz in R', short: 'DataViz in R', description: 'Thử vẽ lại biểu đồ bằng R và ggplot2, từ xử lý dữ liệu đến hình hoàn chỉnh.' },
  records: { name: 'Nhật ký blog', short: 'Nhật ký', description: 'Ghi chép về quá trình làm blog.' },
};

export const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
));

export function safeLink(value) {
  if (typeof value !== 'string' || !value || value.trim() !== value || /[\u0000-\u001f\\]/.test(value)) return '';
  return /^(?:https?:\/\/|mailto:|\/(?!\/)|#)/i.test(value) ? value : '';
}

export const postUrl = ({ slug }) => `/posts/${slug}/`;
export const categoryUrl = (key) => `/category/${key}/`;
export const archiveUrl = (page = 1) => page > 1 ? `/posts/${page}/` : '/posts/';
export const dateLabel = (date) => date.slice(0, 10).split('-').reverse().join('.');
export const readJson = async (path) => JSON.parse(await readFile(path, 'utf8'));
const slugPattern = /^[a-z0-9][a-z0-9_-]*$/;

export async function loadPosts(folder = 'content/posts') {
  const names = await readdir(folder);
  const posts = [];
  for (const name of names.filter((name) => name.endsWith('.json'))) {
    const slug = name.slice(0, -5);
    const post = await readJson(join(folder, name));
    const requireField = (ok, field) => {
      if (!ok) throw new Error(`${name}: invalid ${field}`);
    };
    requireField(slugPattern.test(slug) && !/^\d+$/.test(slug), 'filename/slug');
    for (const field of ['title', 'description', 'author']) {
      requireField(typeof post[field] === 'string' && post[field].trim(), field);
    }
    requireField(typeof post.date === 'string' && /^\d{4}-\d{2}-\d{2}(?:T\S+)?$/.test(post.date)
      && Number.isFinite(Date.parse(post.date)), 'date');
    requireField(Object.hasOwn(categories, post.category), 'category');
    requireField(post.draft === undefined || typeof post.draft === 'boolean', 'draft');
    const imagePath = typeof post.image === 'string' && post.image.startsWith('/assets/') &&
      !post.image.split('/').some((segment) => segment === '..' || segment === '.');
    requireField(imagePath || /^https?:\/\//i.test(safeLink(post.image)), 'image');
    if (imagePath) requireField((await stat(`public${post.image}`)).isFile(), 'image file');
    const markdown = await readFile(join(folder, `${slug}.md`), 'utf8');
    if (!post.draft) {
      const rendered = renderMarkdown(markdown);
      posts.push({ ...post, slug, ...rendered });
    }
  }
  for (const name of names.filter((name) => name.endsWith('.md'))) {
    if (!names.includes(`${name.slice(0, -3)}.json`)) throw new Error(`${name}: missing metadata`);
  }
  return posts.sort((a, b) => Date.parse(b.date) - Date.parse(a.date) || a.slug.localeCompare(b.slug));
}

// Only render trusted Markdown from the repository: old notebook tables contain raw HTML.
export function renderMarkdown(markdown) {
  const headings = [];
  const used = new Set();
  const renderer = new Renderer();
  renderer.heading = function ({ depth, tokens }) {
    const title = this.parser.parseInline(tokens, this.parser.textRenderer).trim();
    const base = title.toLowerCase().replace(/[^\p{L}\p{N}\p{M}_ -]/gu, '').replace(/ /g, '-') || 'muc';
    let id = base;
    for (let i = 1; used.has(id); i++) id = `${base}-${i}`;
    used.add(id);
    if (title && (depth === 2 || depth === 3)) headings.push({ title, id, depth });
    return `<h${depth} id="${escape(id)}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
  };
  renderer.table = function (token) {
    return `<div class="dataframe" tabindex="0" role="region" aria-label="Bảng dữ liệu">${Renderer.prototype.table.call(this, token)}</div>\n`;
  };
  renderer.code = function (token) {
    return Renderer.prototype.code.call(this, token).replace('<pre>', '<pre tabindex="0">');
  };
  renderer.image = function ({ href, text, title }) {
    const url = safeLink(href);
    return url ? `<img loading="lazy" decoding="async" src="${escape(url)}" alt="${escape(text)}"${title ? ` title="${escape(title)}"` : ''}>` : escape(text);
  };
  renderer.link = function ({ href, tokens, title }) {
    const content = this.parser.parseInline(tokens);
    const url = safeLink(href);
    return url ? `<a href="${escape(url)}"${title ? ` title="${escape(title)}"` : ''}>${content}</a>` : content;
  };
  return { headings, html: new Marked({ gfm: true, renderer }).parse(markdown) };
}
