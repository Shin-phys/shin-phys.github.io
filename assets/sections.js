// サイトの4セクション定義。ナビとトップの入口はここから生成する。
// path はサイトルートからの相対パス。

export const SECTIONS = [
  {
    key: 'apps',
    label: '使う',
    sub: 'Webアプリ',
    desc: 'ブラウザだけで動くシミュレーター、学習ガイド、計測ツール。',
    path: 'apps/',
    data: 'apps.json',
    axis: 'category',
  },
  {
    key: 'make',
    label: '作る',
    sub: '自作できる実験教材',
    desc: '安く作れる実験器具と、マイコンを使った計測装置。',
    path: 'make/',
    data: 'builds.json',
    axis: 'kind',
  },
  {
    key: 'videos',
    label: '見る',
    sub: '実験動画',
    desc: '教材づくりの参考に、授業中の提示用に。',
    path: 'videos/',
    data: 'videos.json',
    axis: null,
  },
  {
    key: 'resources',
    label: '調べる',
    sub: 'ツール・資料',
    desc: 'ソースコード、制作のtips、発表資料。',
    path: 'resources/',
    static: true,
  },
];

export const SECTION_MAP = Object.fromEntries(SECTIONS.map((s) => [s.key, s]));
