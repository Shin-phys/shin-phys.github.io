// 一覧ページ（使う・作る・見る）の共通処理。
// ページ側は <body data-section="apps"> を書き、このモジュールを読み込むだけでよい。

import { UNITS, AXES, FEATURES } from './labels.js';
import { SECTION_MAP } from './sections.js';
import { dataUrl, root } from './paths.js';
import { renderGrid, notice } from './render.js';
import * as f from './filter.js';
import { qrSvg } from './qr.js';
import { renderNews } from './news.js';

const KIND_OF = { apps: 'app', make: 'build', videos: 'video' };

const $ = (sel) => document.querySelector(sel);

const section = SECTION_MAP[document.body.dataset.section];
const kind = KIND_OF[section.key];

const grid = $('#grid');
const countEl = $('#count');
const clearBtn = $('#clear');
const sortBtn = $('#sort');
const axisRow = $('#axis-row');
const unitRow = $('#unit-row');
const featureRow = $('#feature-row');
const dialog = $('#qr-dialog');

let items = [];

function chip(kindName, item) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = kindName === 'axis' ? 'chip chip--cat' : 'chip';
  b.dataset.kind = kindName;
  b.dataset.key = item.key;
  b.textContent = item.label;
  if (item.desc) b.title = item.desc;
  b.setAttribute('aria-pressed', 'false');
  return b;
}

function buildChips() {
  if (section.axis && axisRow) {
    const axis = AXES[section.axis];
    axisRow.querySelector('.filters__label').textContent = axis.label;
    axisRow.append(...axis.list.map((c) => chip('axis', c)));
  } else if (axisRow) {
    axisRow.remove();
  }
  unitRow.append(...UNITS.map((u) => chip('unit', u)));

  // 特長の行は、そのセクションに該当アプリがあるときだけ出す（後述の update で判定）
  if (featureRow) {
    featureRow.append(...FEATURES.map((f) => chip('feature', f)));
    const note = document.createElement('p');
    note.className = 'filters__note';
    note.textContent = FEATURES.map((f) => `${f.label}＝${f.desc}`).join(' / ');
    featureRow.after(note);
  }
}

function syncChips() {
  for (const b of document.querySelectorAll('.chip')) {
    const k = b.dataset.kind;
    const set = k === 'unit' ? f.state.units : k === 'feature' ? f.state.features : f.state.axis;
    b.setAttribute('aria-pressed', set.has(b.dataset.key) ? 'true' : 'false');
  }
  sortBtn.textContent = f.state.sort === 'new' ? '既定の順にもどす' : '新着順にする';
  clearBtn.hidden = !f.isFiltered();
}

function update() {
  const list = f.apply(items);
  countEl.textContent = `${list.length}本`;
  if (list.length === 0) {
    notice(grid, '<p>条件に合うものがありません。</p><p>絞り込みを減らしてみてください。</p>');
  } else {
    renderGrid(list, grid, { kind, axis: section.axis });
  }
  syncChips();
  f.writeUrl();
}

/* ---------- 動くサムネイル ---------- */

let playing = null;

function stopClip() {
  if (!playing) return;
  const video = playing.querySelector('video');
  if (video) { video.pause(); video.currentTime = 0; }
  playing.classList.remove('is-playing');
  playing = null;
}

function startClip(media) {
  if (media === playing) return;
  stopClip();
  const video = media.querySelector('video');
  if (!video) return;
  playing = media;
  media.classList.add('is-playing');
  video.play().catch(() => { media.classList.remove('is-playing'); playing = null; });
}

function wireClips() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');

  grid.addEventListener('pointerover', (e) => {
    if (reduce.matches || !fine.matches) return;
    const media = e.target.closest('.card__media[data-has-clip]');
    if (media) startClip(media);
  });

  grid.addEventListener('pointerout', (e) => {
    if (!playing) return;
    const media = e.target.closest('.card__media');
    if (media === playing && !media.contains(e.relatedTarget)) stopClip();
  });

  grid.addEventListener('click', (e) => {
    if (reduce.matches || fine.matches) return;
    if (e.target.closest('a, button')) return;
    const media = e.target.closest('.card__media[data-has-clip]');
    if (!media) return;
    if (media === playing) stopClip();
    else startClip(media);
  });
}

/* ---------- QR ---------- */

function openQr(item) {
  dialog.querySelector('#qr-name').textContent = item.name;
  dialog.querySelector('#qr-url').textContent = item.url;
  dialog.querySelector('#qr-code').replaceChildren(qrSvg(item.url));
  dialog.querySelector('#qr-full').href = root(`qr/?id=${encodeURIComponent(item.id)}`);
  dialog.showModal();
}

/* ---------- 起動 ---------- */

async function main() {
  const news = document.querySelector('#news');
  if (news) renderNews(news, { section: section.key, limit: 3 });

  f.setAxis(section.axis ?? 'category');
  buildChips();
  f.readUrl();
  wireClips();

  document.addEventListener('click', (e) => {
    const c = e.target.closest('.chip');
    if (c) { f.toggle(c.dataset.kind, c.dataset.key); update(); return; }

    const q = e.target.closest('[data-qr]');
    if (q) {
      const item = items.find((a) => a.id === q.dataset.qr);
      if (item) openQr(item);
      return;
    }

    if (e.target.closest('#clear')) { f.clearAll(); update(); return; }
    if (e.target.closest('#sort')) {
      f.state.sort = f.state.sort === 'new' ? 'default' : 'new';
      update();
    }
  });

  if (dialog) {
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
    });
  }

  try {
    const res = await fetch(dataUrl(section.data), { cache: 'no-cache' });
    if (!res.ok) throw new Error(String(res.status));
    items = await res.json();
  } catch (err) {
    console.error(err);
    notice(
      grid,
      '<p>一覧を読み込めませんでした。</p>' +
        '<p><a href="https://github.com/Shin-phys">GitHub のリポジトリ一覧</a>から直接ひらけます。</p>',
    );
    countEl.textContent = '—';
    return;
  }

  if (items.length === 0) {
    notice(grid, '<p>このセクションはまだ準備中です。</p>');
    countEl.textContent = '0本';
    return;
  }

  // 該当アプリが1本も無いセクションでは、特長の行ごと隠す
  if (featureRow && !FEATURES.some((ft) => items.some((it) => it[ft.key]))) {
    featureRow.nextElementSibling?.remove();
    featureRow.remove();
  }

  update();
}

main();
