// 使い方ページの共通シェル。?id=<アプリID> の Markdown を読み込んで描画する。

import { markdownToHtml } from './markdown.js';
import { dataUrl, root } from './paths.js';

const id = new URLSearchParams(location.search).get('id') ?? '';
const body = document.querySelector('#guide-body');
const titleEl = document.querySelector('#guide-title');
const openBtn = document.querySelector('#guide-open');

const safeId = /^[a-z0-9-]+$/.test(id) ? id : '';

async function main() {
  if (!safeId) {
    body.innerHTML = `<p>アプリが指定されていません。<a href="${root('apps/')}">一覧にもどる</a></p>`;
    return;
  }

  // アプリ情報（名前と起動URL）を取りに行く
  try {
    const res = await fetch(dataUrl('apps.json'), { cache: 'no-cache' });
    const apps = await res.json();
    const app = apps.find((a) => a.id === safeId);
    if (app) {
      titleEl.textContent = `${app.name}の使い方`;
      document.title = `${app.name}の使い方｜高物ポータル`;
      if (app.url && !app.url.startsWith('TODO')) {
        openBtn.href = app.url;
        openBtn.hidden = false;
      }
    }
  } catch {
    /* 一覧が読めなくても本文は出す */
  }

  try {
    const res = await fetch(`${safeId}.md`, { cache: 'no-cache' });
    if (!res.ok) throw new Error(String(res.status));
    body.innerHTML = markdownToHtml(await res.text());
  } catch {
    body.innerHTML =
      `<p>このアプリの使い方ページはまだありません。</p><p><a href="${root('apps/')}">一覧にもどる</a></p>`;
  }
}

main();
