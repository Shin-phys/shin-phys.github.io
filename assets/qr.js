// QRコードを SVG で描く。qrcode-generator (MIT, Kazuhiko Arase) を同梱して使う。
// URL は ASCII のみを想定している。

import qrcode from './vendor/qrcode.mjs';

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * @param {string} text  エンコードする文字列（URL）
 * @param {number} quiet 余白のモジュール数
 * @returns {SVGElement}
 */
export function qrSvg(text, quiet = 2) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();

  const n = qr.getModuleCount();
  const size = n + quiet * 2;

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `QRコード: ${text}`);

  const bg = document.createElementNS(SVG_NS, 'rect');
  bg.setAttribute('width', String(size));
  bg.setAttribute('height', String(size));
  bg.setAttribute('fill', '#ffffff');
  svg.append(bg);

  // 行ごとに連続する黒モジュールをまとめ、要素数を減らす
  let d = '';
  for (let r = 0; r < n; r += 1) {
    let runStart = -1;
    for (let c = 0; c <= n; c += 1) {
      const dark = c < n && qr.isDark(r, c);
      if (dark && runStart === -1) runStart = c;
      if (!dark && runStart !== -1) {
        d += `M${runStart + quiet} ${r + quiet}h${c - runStart}v1h-${c - runStart}z`;
        runStart = -1;
      }
    }
  }

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', d);
  path.setAttribute('fill', '#000000');
  path.setAttribute('shape-rendering', 'crispEdges');
  svg.append(path);

  return svg;
}
