import { archiveUrl, categories, categoryUrl, dateLabel, escape as e, postUrl, safeLink } from './content.mjs';

export const origin = 'https://minhzung.github.io';
const tagline = 'Awaken The Monster Inside';
const intro = 'Blog cá nhân về những cuốn sách đã đọc và những biểu đồ thử vẽ bằng R.';
const count = (number) => String(number).padStart(2, '0');
const date = (post) => `<time datetime="${e(post.date)}">${dateLabel(post.date)}</time>`;
const categoryLink = (key) => `<a href="${categoryUrl(key)}">${e(categories[key].short)}</a>`;
const imageSource = (src) => src.startsWith('/') ? encodeURI(src) : src;
const artAlt = (post) => post.category === 'ggplot' ? 'Biểu đồ minh họa cho bài viết' : 'Ảnh minh họa cho bài viết';
const pageIntro = (title, description) => `<header class="page-title"><h1>${e(title)}</h1><p>${e(description)}</p></header>`;

export function layout({ path, title, description = intro, image = '/favicon.png', section, kind = 'website', scripts = [], notFound }, main) {
  const fullTitle = title ? `${title} · mindjour` : 'mindjour';
  const canonical = `${origin}${path}`;
  const shareImage = new URL(image, origin).href;
  const csp = "default-src 'none'; base-uri 'none'; form-action 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' https:";
  const nav = [['/posts/', 'Bài viết', 'posts'], ['/books/', 'Sổ đọc sách', 'books'], ['/about/', 'Giới thiệu', 'about']];
  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="${e(csp)}">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>${e(fullTitle)}</title>
  <meta name="description" content="${e(description)}">
  ${notFound ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${e(canonical)}">
  <meta property="og:site_name" content="mindjour">
  <meta property="og:title" content="${e(fullTitle)}">
  <meta property="og:type" content="${kind}">
  <meta property="og:url" content="${e(canonical)}">
  <meta property="og:description" content="${e(description)}">
  <meta property="og:image" content="${e(shareImage)}">`}
  <link rel="icon" href="/favicon.png" type="image/png">
  <link rel="stylesheet" href="/fonts/literata.css">
  <link rel="stylesheet" href="/site.css">
  <script src="/theme.js"></script>
  ${scripts.map((src) => `<script defer src="${src}"></script>`).join('')}
</head>
<body>
  <a class="skip-link" href="#main">Đến nội dung</a>
  <header class="shell topbar">
    <a class="brand" href="/"${path === '/' ? ' aria-current="page"' : ''}><img src="/favicon.png" width="27" height="27" alt="">mindjour</a>
    <nav class="main-nav" aria-label="Điều hướng chính">${nav.map(([href, name, id]) => `<a href="${href}"${section === id ? ` aria-current="${path === href ? 'page' : 'location'}"` : ''}>${name}</a>`).join('')}</nav>
    <button type="button" id="theme" class="theme" aria-label="Giao diện tối" aria-pressed="false" hidden><span aria-hidden="true">◐</span></button>
  </header>
  <main class="shell" id="main" tabindex="-1">${main}</main>
  <footer class="shell footer"><span class="footer-brand">mindjour</span><span lang="en">${tagline}</span><a href="https://github.com/minhzung/minhzung.github.io">Mã nguồn <span aria-hidden="true">↗</span></a></footer>
</body>
</html>\n`;
}

function rows(posts, thumbnails = false) {
  return `<ul class="post-list${thumbnails ? ' has-thumbs' : ''}">${posts.map((post) => `<li class="post-row">
    ${thumbnails ? `<img class="row-thumb" src="${e(imageSource(post.image))}" width="112" height="80" alt="" loading="lazy" decoding="async">` : ''}
    <div><div class="meta row-meta">${categoryLink(post.category)}</div><h3><a href="${postUrl(post)}">${e(post.title)}</a></h3>${thumbnails ? `<p>${e(post.description)}</p>` : ''}</div>
    <div class="meta row-date">${date(post)}</div>
  </li>`).join('')}</ul>`;
}

export function home(posts, counts) {
  const [lead, ...rest] = posts;
  const [firstYear, lastYear] = [posts.at(-1).date.slice(0, 4), lead.date.slice(0, 4)];
  return layout({ path: '/' }, `
  <header class="masthead"><h1>mindjour<span aria-hidden="true">.</span></h1><div class="masthead-notes"><p lang="en">${tagline}</p><p>${intro}</p></div></header>
  <div class="edition-line meta"><span>Sách &amp; trực quan hóa dữ liệu</span><span>${firstYear === lastYear ? firstYear : `${firstYear}–${lastYear}`} <span aria-hidden="true">/</span> ${count(posts.length)} bài viết</span></div>
  <div class="front-grid">
    <section class="feature" aria-labelledby="featured">
      <div class="section-label meta"><h2 id="featured">Bài mới nhất</h2>${date(lead)}</div>
      <div class="feature-body">
        <div class="feature-copy"><p class="meta">${categoryLink(lead.category)}</p><h3><a href="${postUrl(lead)}">${e(lead.headline ?? lead.title)}</a></h3><p>${e(lead.description)}</p><a class="read-link" href="${postUrl(lead)}">Đọc bài <span aria-hidden="true">↗</span></a></div>
        <figure class="feature-art"><img src="${e(imageSource(lead.image))}" alt="${artAlt(lead)}" width="1024" height="1024" fetchpriority="high"><figcaption class="meta">Ảnh từ bài viết</figcaption></figure>
      </div>
    </section>
    <aside class="front-side">
      <section aria-labelledby="topics"><div class="section-label meta"><h2 id="topics">Chuyên mục</h2></div>
      <ul class="topic-list">${Object.keys(counts).map((key) => `<li><a href="${categoryUrl(key)}"><span>${e(categories[key].name)}</span><small class="meta">${count(counts[key])}<span class="visually-hidden"> bài viết</span> <span aria-hidden="true">↗</span></small></a></li>`).join('')}</ul></section>
      <figure class="pull-quote"><figcaption class="meta">Trích ghi chú đọc sách</figcaption><blockquote>“99,9% thành tích đạt được là nhờ vào tình cờ, và chỉ tình cờ mà thôi.”</blockquote><a href="/posts/b001-tro-dua-cua-su-ngau-nhien-taleb/">Trò đùa của sự ngẫu nhiên <span aria-hidden="true">↗</span></a></figure>
    </aside>
  </div>
  <section class="home-archive" aria-labelledby="recent"><header class="section-heading"><h2 id="recent">Gần đây</h2><a class="meta" href="/posts/">Tất cả bài viết <span aria-hidden="true">↗</span></a></header>${rows(rest.slice(0, 4))}</section>`);
}

export function archive({ posts, counts, page, totalPages, category }) {
  const topic = categories[category];
  const path = topic ? categoryUrl(category) : archiveUrl(page);
  const title = topic?.name ?? 'Bài viết';
  const description = topic?.description ?? 'Ghi chú đọc sách và thực hành trực quan hóa dữ liệu bằng R.';
  const link = (href, label, current) => `<a href="${href}"${current ? ' aria-current="page"' : ''}>${label}</a>`;
  return layout({ path, title: page > 1 ? `${title} – trang ${page}` : title, description, section: 'posts' }, `
  ${pageIntro(title, description)}
  <nav class="filters meta" aria-label="Chuyên mục">${link('/posts/', 'Tất cả', !topic && page === 1)}${Object.keys(counts).map((key) => link(categoryUrl(key), `${e(categories[key].short)} <span>${count(counts[key])}</span>`, key === category)).join('')}</nav>
  <section class="archive" aria-labelledby="archive-label"><div class="section-label meta"><h2 id="archive-label">${category === 'ggplot' ? 'Đọc theo thứ tự' : 'Mới nhất trước'}</h2><span>${topic ? `${count(posts.length)} bài` : `Trang ${count(page)} / ${count(totalPages)}`}</span></div>${rows(posts, true)}</section>
  ${topic || totalPages < 2 ? '' : `<nav class="pagination meta" aria-label="Phân trang">${page > 1 ? link(archiveUrl(page - 1), '← Trang trước') : ''}${Array.from({ length: totalPages }, (_, index) => link(archiveUrl(index + 1), `<span class="visually-hidden">Trang </span>${index + 1}`, index + 1 === page)).join('')}${page < totalPages ? link(archiveUrl(page + 1), 'Trang sau →') : ''}</nav>`}`);
}

export function article(post, related) {
  const { title, slug, description, category, author, image, html, headings } = post;
  const toc = headings.length > 1 ? `<aside class="toc"><details open><summary>Mục lục</summary><ol>${headings.map(({ title, id, depth }) => `<li${depth === 3 ? ' class="toc-sub"' : ''}><a href="#${e(id)}">${e(title)}</a></li>`).join('')}</ol></details></aside>` : '';
  return layout({ path: postUrl(post), title, description, image, section: 'posts', kind: 'article' }, `
  <article class="article">
    <header class="article-head"><div class="meta article-meta">${categoryLink(category)}${date(post)}<span>${e(author)}</span></div><h1>${e(title)}</h1><p>${e(description)}</p></header>
    <div class="article-grid">
      ${toc}
      <div class="prose">
        <img class="article-art${category === 'ggplot' ? ' is-chart' : ''}" src="${e(imageSource(image))}" alt="${artAlt(post)}" decoding="async">
        ${html}
        <section class="article-end"><h2>Cùng chuyên mục</h2><ul>${related.filter((item) => item.slug !== slug).slice(0, 3).map((item) => `<li><a href="${postUrl(item)}">${e(item.title)}</a></li>`).join('')}</ul><a class="read-link" href="${categoryUrl(category)}">Xem cả chuyên mục <span aria-hidden="true">↗</span></a></section>
      </div>
    </div>
  </article>`);
}

export function bookshelf(books, knownPostUrls) {
  return layout({ path: '/books/', title: 'Sổ đọc sách', section: 'books', scripts: ['/books.js'] }, `
    ${pageIntro('Sổ đọc sách', 'Danh sách sách đã ghi lại, cùng bài viết nếu có.')}
    <div class="book-tools"><p class="meta book-count" role="status" id="book-count">${books.length} cuốn</p><div id="book-filter" hidden><label for="book-search" class="meta">Tìm trong sổ</label><input id="book-search" type="search" placeholder="Tên sách hoặc tác giả" autocomplete="off"></div></div>
    <div class="book-table" tabindex="0" role="region" aria-label="Danh sách sách"><table><thead><tr>${['STT', 'Tên sách', 'Tác giả', 'Số trang', 'Trạng thái', 'Mốc ghi chú'].map((label) => `<th scope="col">${label}</th>`).join('')}</tr></thead>
    <tbody>${books.map((book) => {
      const candidate = book.Link ? `/${book.Link.replace(/^\.\//, '').replace(/^\/|\/$/g, '')}/` : '';
      const link = knownPostUrls.has(candidate) && safeLink(candidate);
      const status = book.Status === '✅' ? 'Đã đọc' : book.Status === '⌛' ? 'Chưa hoàn tất' : book.Status;
      return `<tr data-book><td class="meta">${e(book.No)}</td><th scope="row" data-search>${link ? `<a href="${e(link)}">${e(book.Book)}</a>` : e(book.Book)}</th><td data-search>${e(book.Authors)}</td><td>${e(book.Pages)}</td><td>${e(status)}</td><td>${e(book['Finished on'])}</td></tr>`;
    }).join('')}</tbody></table></div>`);
}

export function about() {
  return layout({ path: '/about/', title: 'Giới thiệu', section: 'about' }, `
    ${pageIntro('Về mindjour', intro)}<div class="prose about">
    <p><em lang="en">${tagline}.</em></p>
    <p><a href="/category/books/">Ghi chú đọc sách</a> tập hợp các bài tóm tắt, đoạn trích và suy nghĩ về những cuốn sách đã đọc. Danh sách sách nằm trong <a href="/books/">sổ đọc sách</a>.</p>
    <p><a href="/category/ggplot/">DataViz in R</a> là loạt bài thử tái tạo các biểu đồ trong <cite>Data Visualisation with R</cite> của Thomas Rahlf bằng ggplot2. Bài viết giữ xen kẽ tiếng Việt và tiếng Anh như ghi chép ban đầu.</p>
    </div>`);
}

export function missing() {
  return layout({ path: '/404.html', title: 'Không tìm thấy trang', notFound: true }, `
    ${pageIntro('Không tìm thấy trang', 'Địa chỉ này không có trong mục lục của mindjour.')}
    <p><a class="read-link" href="/posts/">Đến kho bài viết <span aria-hidden="true">↗</span></a></p>`);
}
