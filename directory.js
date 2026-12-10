const search = document.querySelector('#query');
const filters = document.querySelector('#filters');
const entries = Array.from(document.querySelectorAll('#bookmarks li'));
const empty = document.querySelector('#empty');
const count = document.querySelector('#count');
let group = '';

function filterBookmarks() {
  const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let visible = 0;
  for (const entry of entries) {
    const text = [entry.textContent, entry.dataset.group, entry.dataset.keywords, entry.querySelector('a').href].join(' ').toLowerCase();
    entry.hidden = (group !== '' && entry.dataset.group !== group) || !terms.every(term => text.includes(term));
    if (!entry.hidden) visible++;
  }
  for (const button of filters.children) {
    button.setAttribute('aria-pressed', String(button.dataset.group === group));
  }
  empty.hidden = visible !== 0;
  count.textContent = visible + ' 个书签';
}

filters.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  group = button.dataset.group;
  filterBookmarks();
});
search.addEventListener('input', filterBookmarks);
document.querySelector('#reset').addEventListener('click', () => {
  group = '';
  search.value = '';
  filterBookmarks();
  search.focus();
});
document.addEventListener('keydown', event => {
  if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && document.activeElement !== search) {
    event.preventDefault();
    search.focus();
  }
});
document.querySelector('.search').hidden = false;
document.querySelector('.tools').hidden = false;
filterBookmarks();

fetch('release.json', { cache: 'no-store' })
  .then(response => response.ok ? response.json() : Promise.reject(new Error('Release metadata unavailable')))
  .then(release => {
    for (const platform of ['windows', 'android']) {
      const url = release[platform];
      if (typeof url !== 'string' || !/^https:\/\//.test(url)) continue;
      const link = document.querySelector(`#${platform}-download`);
      link.href = url;
      link.removeAttribute('aria-disabled');
      link.textContent = 'GitHub 直链下载';
      const quarkUrl = release[`${platform}Quark`];
      if (typeof quarkUrl === 'string' && /^https:\/\//.test(quarkUrl)) {
        document.querySelector(`#${platform}-quark`).href = quarkUrl;
      }
    }
  })
  .catch(() => {});
