const fold = (text) => text.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');
const input = document.querySelector('#book-search');
const count = document.querySelector('#book-count');
const rows = [...document.querySelectorAll('[data-book]')].map((row) => ({
  row,
  key: fold([...row.querySelectorAll('[data-search]')].map((cell) => cell.textContent).join(' ')),
}));
document.querySelector('#book-filter').hidden = false;
input.addEventListener('input', () => {
  const terms = fold(input.value.trim()).split(/\s+/);
  let visible = 0;
  for (const { row, key } of rows) {
    row.hidden = !terms.every((term) => key.includes(term));
    if (!row.hidden) visible++;
  }
  count.textContent = visible ? `${visible} / ${rows.length} cuốn` : 'Không tìm thấy sách';
});
