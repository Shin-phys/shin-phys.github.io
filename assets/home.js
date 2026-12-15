// トップページ。4つの入口と、全セクションからの新着を出す。

import { SECTIONS } from './sections.js';
import { dataUrl, root } from './paths.js';
import { card } from './render.js';
import { renderNews } from './news.js';

const KIND_OF = { apps: 'app', make: 'build', videos: 'video' };
const hub = document.querySelector('#hub');
const latest = document.querySelector('#latest');

function entry(section, count) {
  const li = document.createElement('li');
  li.className = 'hub__item';
  li.style.setProperty('--cat-color', `var(--cat-${section.key}, var(--accent))`);

  const a = document.createElement('a');
  a.href = root(section.path);
  a.innerHTML = `
    <span class="hub__label">${section.label}</span>
    <span class="hub__sub">${section.sub}</span>
    <span class="hub__desc">${section.desc}</span>
    ${count == null ? '' : `<span class="hub__count">${count}本</span>`}`;
  li.append(a);
  return li;
}

async function load(section) {
  if (section.static) return null;
  try {
    const res = await fetch(dataUrl(section.data), { cache: 'no-cache' });
    if (!res.ok) throw new Error(String(res.status));
    return await res.json();
  } catch {
    return null;
  }
}

async function main() {
  const news = document.querySelector('#news');
  if (news) renderNews(news, { section: 'home', limit: 4 });

  const loaded = await Promise.all(SECTIONS.map(load));

  hub.replaceChildren(
    ...SECTIONS.map((s, i) => entry(s, loaded[i] ? loaded[i].length : null)),
  );

  // 全セクションを混ぜ、公開月の新しい順に6件
  const pool = [];
  SECTIONS.forEach((s, i) => {
    for (const item of loaded[i] ?? []) {
      pool.push({ item, kind: KIND_OF[s.key], axis: s.axis });
    }
  });

  pool.sort((a, b) =>
    String(b.item.added ?? '').localeCompare(String(a.item.added ?? '')));

  const top = pool.slice(0, 6);
  if (top.length === 0) {
    document.querySelector('.latest').hidden = true;
    return;
  }

  // セクションごとに kind が違うため、1件ずつ組み立てて並べる
  latest.replaceChildren(...top.map(({ item, kind, axis }) => card(item, { kind, axis })));
}

main();
