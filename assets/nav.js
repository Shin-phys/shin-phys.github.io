// 全ページ共通のヘッダー・フッターを組み立てる。
// 各ページは <body data-section="apps"> のように現在地を書くだけでよい。

import { SECTIONS } from './sections.js';
import { root } from './paths.js';

const current = document.body.dataset.section ?? '';

export function buildHeader(mount) {
  const inner = document.createElement('div');
  inner.className = 'wrap masthead__inner';

  const left = document.createElement('div');
  const h1 = document.createElement('p');
  h1.className = 'masthead__brand';
  const a = document.createElement('a');
  a.href = root('./');
  a.textContent = '高物ポータル';
  h1.append(a);
  left.append(h1);

  const sub = document.createElement('p');
  sub.className = 'masthead__kitchen';
  sub.textContent = 'Shin-Phys Kitchen ― 高校物理の台所';
  left.append(sub);

  if (current === 'home') {
    const tag = document.createElement('p');
    tag.className = 'masthead__tag';
    tag.textContent = 'インストール不要。使う・作る・見るを一か所に。';
    left.append(tag);
  }

  const nav = document.createElement('nav');
  nav.className = 'masthead__nav';
  nav.setAttribute('aria-label', 'セクション');
  for (const s of SECTIONS) {
    const link = document.createElement('a');
    link.href = root(s.path);
    link.innerHTML = `<b>${s.label}</b><span>${s.sub}</span>`;
    if (s.key === current) link.setAttribute('aria-current', 'page');
    nav.append(link);
  }

  inner.append(left, nav);
  mount.append(inner);
}

export function buildFooter(mount) {
  const wrap = document.createElement('div');
  wrap.className = 'wrap foot__grid';
  wrap.innerHTML = `
    <div>
      <p>高物ポータル（Shin-Phys）</p>
      <p>高校物理の授業で使える教材を無償で公開しています。</p>
    </div>
    <div>
      <p><a href="${root('about/')}">このサイトについて・利用条件</a></p>
      <p><a href="https://github.com/Shin-phys">ソースコード（GitHub）</a></p>
    </div>`;
  mount.append(wrap);
}

const header = document.querySelector('#site-header');
const footer = document.querySelector('#site-footer');
if (header) buildHeader(header);
if (footer) buildFooter(footer);
