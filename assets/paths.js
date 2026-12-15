// サイトルートの位置を、このモジュール自身の場所から求める。
// どの階層のページから読み込んでも同じパスが得られるので、ページごとの設定が要らない。

export const ROOT = new URL('../', import.meta.url);

/** サイトルートからの相対パスを絶対URLにする */
export const root = (rel) => new URL(rel, ROOT).href;

/** データファイルのURL */
export const dataUrl = (name) => root(`data/${name}`);
