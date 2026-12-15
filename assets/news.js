// 更新情報。data/news.json を読み、トップと各一覧ページの上段に出す。
// 件数を超えた分は「これまでの更新」で開く。中身が無ければブロックごと消える。

import { dataUrl, root } from './paths.js';
import { SECTION_MAP } from './sections.js';

const TYPES = {
  new:    { label: '新規', cls: 'news__type--new' },
  update: { label: '更新', cls: 'news__type--update' },
  info:   { label: 'お知らせ', cls: 'news__type--info' },
};

const DATA_FILES = { apps: 'apps.json', make: 'builds.json', videos: 'videos.json' };

const fmtDate = (iso) => {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(iso ?? '');
  if (!m) return iso ?? '';
  return m[3] ? `${m[1]}.${m[2]}.${m[3]}` : `${m[1]}.${m[2]}`;
};

// news の id から、該当アイテムのリンク先を引く
async function linkResolver(sections) {
  const entries = await Promise.all(
    sections.map(async (key) => {
      const file = DATA_FILES[key];
      if (!file) return [key, []];
      try {
        const res = await fetch(dataUrl(file), { cache: 'no-cache' });
        return [key, res.ok ? await res.json() : []];
      } catch {
        return [key, []];
      }
    }),
  );
  const byId = new Map();
  for (const [key, list] of entries) {
    for (const item of list) {
      byId.set(item.id, { item, section: key });
    }
  }
  return (id) => byId.get(id);
}

function row(entry, resolve) {
  const li = document.createElement('li');
  li.className = 'news__row';

  const date = document.createElement('time');
  date.className = 'news__date';
  if (/^\d{4}-\d{2}-\d{2}$/.test(entry.date ?? '')) date.dateTime = entry.date;
  date.textContent = fmtDate(entry.date);

  const type = TYPES[entry.type] ?? TYPES.info;
  const badge = document.createElement('span');
  badge.className = `news__type ${type.cls}`;
  badge.textContent = type.label;

  const body = document.createElement('span');
  body.className = 'news__text';

  const hit = entry.id ? resolve(entry.id) : null;
  const href = entry.url
    ?? hit?.item.url
    ?? (hit?.item.youtube ? `https://www.youtube.com/watch?v=${hit.item.youtube}` : null);

  if (href && !String(href).startsWith('TODO')) {
    const a = document.createElement('a');
    a.href = href;
    if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
    a.textContent = entry.text;
    body.append(a);
  } else {
    body.textContent = entry.text;
  }

  li.append(date, badge, body);
  return li;
}

/**
 * @param {HTMLElement} mount  更新情報を入れる要素
 * @param {object} opts
 *   section: 'home' なら全件、それ以外はそのセクション＋site のみ
 *   limit:   最初に見せる件数
 */
export async function renderNews(mount, opts = {}) {
  const { section = 'home', limit = 4 } = opts;

  let all = [];
  try {
    const res = await fetch(dataUrl('news.json'), { cache: 'no-cache' });
    if (!res.ok) throw new Error(String(res.status));
    all = await res.json();
  } catch {
    mount.remove();
    return;
  }

  const list = (section === 'home'
    ? all
    : all.filter((e) => e.section === section || e.section === 'site')
  ).sort((a, b) => String(b.date ?? '').localeCompare(String(a.date ?? '')));

  if (list.length === 0) {
    mount.remove();
    return;
  }

  // リンクを引くのに必要なデータだけ読む
  const needed = [...new Set(list.map((e) => e.section).filter((s) => DATA_FILES[s]))];
  const resolve = await linkResolver(needed);

  const head = document.createElement('h2');
  head.className = 'news__head';
  head.textContent = '更新情報';

  const ul = document.createElement('ul');
  ul.className = 'news__list';
  for (const entry of list.slice(0, limit)) ul.append(row(entry, resolve));

  mount.replaceChildren(head, ul);

  if (list.length > limit) {
    const details = document.createElement('details');
    details.className = 'news__more';
    const summary = document.createElement('summary');
    summary.textContent = `これまでの更新（あと${list.length - limit}件）`;
    const rest = document.createElement('ul');
    rest.className = 'news__list';
    for (const entry of list.slice(limit)) rest.append(row(entry, resolve));
    details.append(summary, rest);
    mount.append(details);
  }

  // セクション名を出す（トップのみ、どこの更新か分かるように）
  if (section === 'home') {
    for (const [i, li] of [...mount.querySelectorAll('.news__row')].entries()) {
      const entry = list[i];
      const s = SECTION_MAP[entry?.section];
      if (!s) continue;
      const where = document.createElement('a');
      where.className = 'news__where';
      where.href = root(s.path);
      where.textContent = s.label;
      li.append(where);
    }
  }
}
