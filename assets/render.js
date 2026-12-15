// カードの組み立て。Webアプリ・自作教材・実験動画の3種類に対応する。

import { unitLabel, AXES, FEATURE_MAP } from './labels.js';
import { root } from './paths.js';

const TODO = 'TODO';
const isTodo = (url) => !url || url.startsWith(TODO);

const catVar = (key) => `var(--cat-${key}, var(--accent))`;

const qrIcon = () => {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('fill', 'currentColor');
  path.setAttribute(
    'd',
    'M3 3h8v8H3V3zm2 2v4h4V5H5zm-2 8h8v8H3v-8zm2 2v4h4v-4H5zM13 3h8v8h-8V3zm2 2v4h4V5h-4z' +
      'M13 13h3v3h-3v-3zm5 0h3v3h-3v-3zm-5 5h3v3h-3v-3zm5 0h3v3h-3v-3z',
  );
  svg.append(path);
  return svg;
};

const playIcon = () => {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 68 48');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML =
    '<path d="M66.5 7.7a8.6 8.6 0 0 0-6-6C55.2 0 34 0 34 0S12.8 0 7.5 1.7a8.6 8.6 0 0 0-6 6A90 90 0 0 0 0 24a90 90 0 0 0 1.5 16.3 8.6 8.6 0 0 0 6 6C12.8 48 34 48 34 48s21.2 0 26.5-1.7a8.6 8.6 0 0 0 6-6A90 90 0 0 0 68 24a90 90 0 0 0-1.5-16.3z" fill="#1d1d1d" opacity=".82"/><path d="M27 34 44 24 27 14z" fill="#fff"/>';
  return svg;
};

/* ---------- サムネイル ---------- */

function thumbMedia(item, accentKey) {
  const media = document.createElement('div');
  media.className = 'card__media';

  const src = item.thumb ? root(item.thumb) : root(`assets/thumbs/${item.id}.webp`);
  const img = document.createElement('img');
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';

  // 画像が無ければ色のプレースホルダに差し替える
  // （src は listener を付けてから設定する。キャッシュ済みの404だと先に error が飛ぶため）
  img.addEventListener('error', () => {
    const slot = img.parentElement ?? media;   // リンクで包んでいればその中に入れる
    img.remove();
    const ph = document.createElement('div');
    ph.className = 'card__ph';
    ph.innerHTML = `<b>${item.badgeShort ?? ''}</b><span>NO IMAGE</span>`;
    slot.prepend(ph);
  }, { once: true });

  img.src = src;

  // サムネイル全体をアプリへのリンクにする。
  // 「ひらく」ボタンと同じ行き先なので、キーボードと読み上げでは飛ばす
  // （Tabが1枚のカードで2回止まらないように）。
  if (!isTodo(item.url)) {
    const link = document.createElement('a');
    link.className = 'card__link';
    link.href = item.url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.tabIndex = -1;
    link.setAttribute('aria-hidden', 'true');
    link.append(img);
    media.append(link);
    media.dataset.linked = 'true';
  } else {
    media.append(img);
  }

  if (item.clip) {
    const video = document.createElement('video');
    video.src = root(item.clip);
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'none';
    video.tabIndex = -1;
    media.append(video);
    media.dataset.hasClip = 'true';
  }

  return media;
}

// YouTube は再生を押すまで読み込まない（サムネイルのみ表示）
function youtubeMedia(item) {
  const media = document.createElement('div');
  media.className = 'card__media card__media--video';

  const img = document.createElement('img');
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  // サムネイルが取得できないときは、再生ボタンだけを残す
  img.addEventListener('error', () => img.remove(), { once: true });
  img.src = `https://i.ytimg.com/vi/${item.youtube}/mqdefault.jpg`;
  media.append(img);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'card__play';
  btn.setAttribute('aria-label', `${item.name} を再生`);
  btn.append(playIcon());
  btn.addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${item.youtube}?autoplay=1&rel=0`;
    frame.title = item.name;
    frame.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture';
    frame.allowFullscreen = true;
    frame.loading = 'lazy';
    media.replaceChildren(frame);
  });
  media.append(btn);

  return media;
}

/* ---------- タグ ---------- */

function tagList(item, kind) {
  const tags = document.createElement('div');
  tags.className = 'card__tags';

  const add = (text, cls = 'tag', title = null) => {
    const el = document.createElement('span');
    el.className = cls;
    el.textContent = text;
    if (title) el.title = title;
    tags.append(el);
  };

  for (const unit of item.units ?? []) add(unitLabel(unit));

  if (kind === 'app') {
    const d = item.devices ?? [];
    add(d.includes('pc') && d.includes('mobile') ? 'PC・スマホ' : d.includes('mobile') ? 'スマホ' : 'PC');
    if (item.stepMode) {
      add('ステップ学習', 'tag tag--step', FEATURE_MAP.stepMode?.desc);
    }
  }

  if (kind === 'build') {
    if (item.cost) add(item.cost);
    if (item.time) add(item.time);
    if (item.status) add(item.status, 'tag tag--status');
  }

  if (kind === 'video' && item.duration) add(item.duration);

  return tags;
}

/* ---------- ボタン ---------- */

function actions(item, kind) {
  const wrap = document.createElement('div');
  wrap.className = 'card__actions';

  const link = (href, text, cls, label) => {
    const a = document.createElement('a');
    a.className = cls;
    a.href = href;
    a.textContent = text;
    if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
    if (label) a.setAttribute('aria-label', label);
    wrap.append(a);
    return a;
  };

  if (kind === 'app') {
    if (isTodo(item.url)) {
      const b = document.createElement('span');
      b.className = 'btn btn--todo';
      b.textContent = 'URL未設定';
      wrap.append(b);
    } else {
      link(item.url, 'ひらく', 'btn', `${item.name} をひらく`);
    }
    if (item.urlMobile) link(item.urlMobile, 'スマホ版', 'btn btn--ghost', `${item.name} スマホ版をひらく`);
    if (item.guide) link(root(`guide/?id=${encodeURIComponent(item.id)}`), '使い方', 'btn btn--ghost', `${item.name} の使い方`);
  }

  if (kind === 'build') {
    if (isTodo(item.url)) {
      const b = document.createElement('span');
      b.className = 'btn btn--todo';
      b.textContent = '準備中';
      wrap.append(b);
    } else {
      link(item.url, '作り方を見る', 'btn', `${item.name} の作り方`);
    }
    if (item.repo) link(`https://github.com/Shin-phys/${item.repo}`, 'コード', 'btn btn--ghost');
    if (item.youtube) link(`https://www.youtube.com/watch?v=${item.youtube}`, '動画', 'btn btn--ghost');
  }

  if (kind === 'video') {
    link(`https://www.youtube.com/watch?v=${item.youtube}`, 'YouTubeで見る', 'btn btn--ghost');
  }

  return wrap;
}

/* ---------- カード ---------- */

export function card(item, opts) {
  const { kind = 'app', axis = null } = opts ?? {};
  const li = document.createElement('li');
  li.className = 'card';
  li.dataset.id = item.id;

  // 分類軸があればその色、なければセクション色
  const axisKey = axis ? item[axis] : null;
  const colorKey = axisKey ?? kind;
  li.style.setProperty('--cat-color', catVar(colorKey));

  const badge = axis ? AXES[axis]?.map[axisKey] : null;
  item.badgeShort = badge?.short ?? '';

  const media = kind === 'video' ? youtubeMedia(item) : thumbMedia(item);
  if (media.querySelector('.card__ph')) {
    media.querySelector('.card__ph').style.setProperty('--cat-color', catVar(colorKey));
  }

  if (kind !== 'video' && !isTodo(item.url)) {
    const qrBtn = document.createElement('button');
    qrBtn.type = 'button';
    qrBtn.className = 'card__qr';
    qrBtn.dataset.qr = item.id;
    qrBtn.title = 'QRコードを表示';
    qrBtn.setAttribute('aria-label', `${item.name} のQRコードを表示`);
    qrBtn.append(qrIcon());
    media.append(qrBtn);
  }

  const body = document.createElement('div');
  body.className = 'card__body';

  if (badge) {
    const cat = document.createElement('p');
    cat.className = 'card__cat';
    cat.textContent = badge.label;
    body.append(cat);
  }

  const name = document.createElement('h2');
  name.className = 'card__name';
  name.textContent = item.name;

  const summary = document.createElement('p');
  summary.className = 'card__summary';
  summary.textContent = item.summary ?? '';

  body.append(name, summary, tagList(item, kind));

  if (item.note) {
    const note = document.createElement('p');
    note.className = 'card__note';
    note.textContent = item.note;
    body.append(note);
  }

  body.append(actions(item, kind));
  li.append(media, body);
  return li;
}

export function renderGrid(list, mount, opts) {
  mount.replaceChildren();
  const frag = document.createDocumentFragment();
  for (const item of list) frag.append(card(item, opts));
  mount.append(frag);
}

export function notice(mount, html) {
  mount.replaceChildren();
  const li = document.createElement('li');
  li.className = 'notice';
  li.style.gridColumn = '1 / -1';
  li.innerHTML = html;
  mount.append(li);
}
