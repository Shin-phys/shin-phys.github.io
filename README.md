# 高物ポータル

高校物理の教材サイト。GitHub Pages で公開。ビルド工程はなく、コミットした内容がそのまま公開される。

公開URL: https://shin-phys.github.io/

## 4つのセクション

| URL | 内容 | データ |
| --- | --- | --- |
| `/` | トップ（4つの入口と新着） | — |
| `/apps/` | 使う ― Webアプリ | `data/apps.json` |
| `/make/` | 作る ― 自作できる実験教材 | `data/builds.json` |
| `/videos/` | 見る ― 実験動画 | `data/videos.json` |
| `/resources/` | 調べる ― ツール・資料 | 静的ページ |

セクションの名前や説明は `assets/sections.js` で変える。

## アプリを1本追加する

ブラウザだけで完結する。開発環境は不要。

1. サムネイルを **16:9** で書き出し、`assets/thumbs/<id>.webp` としてアップロードする
2. `data/apps.json` を GitHub 上で編集し、オブジェクトを1つ追加してコミットする
3. 1分ほどで反映される

## apps.json のフィールド

| フィールド | 必須 | 型 | 内容 |
| --- | --- | --- | --- |
| `id` | ○ | 文字列 | 英小文字とハイフンのみ。サムネイル名・使い方ページ名・QRのキーを兼ねる |
| `name` | ○ | 文字列 | 表示名 |
| `summary` | ○ | 文字列 | 1行の説明。全角40字以内 |
| `category` | ○ | 文字列 | `sim` / `guide` / `experiment` / `class` のいずれか1つ |
| `units` | ○ | 配列 | `mechanics` `wave` `thermo` `em` `atom` `chem` から該当するもの |
| `url` | ○ | 文字列 | アプリ本体のURL |
| `urlMobile` | | 文字列 | スマホ専用版がある場合のみ |
| `devices` | ○ | 配列 | `pc` `mobile` のうち授業で実用になるもの |
| `thumb` | | 文字列 | 省略時は `assets/thumbs/<id>.webp` |
| `clip` | | 文字列 | 動くサムネイル。省略時は静止画のみ |
| `guide` | | 真偽値 | `true` で「使い方」ボタンを出す |
| `stepMode` | | 真偽値 | ステップ学習モードを持つか |
| `added` | ○ | 文字列 | 公開月 `YYYY-MM`。新着順に使う |
| `repo` | | 文字列 | GitHubリポジトリ名 |
| `note` | | 文字列 | 補足（推奨環境など） |

`url` が `TODO` で始まる間は、カードに「URL未設定」と表示され、リンクは無効になる。

## 使い方ページを追加する

1. `guide/<id>.md` を作る（`<id>` は apps.json と同じ）
2. `data/apps.json` の該当アプリに `"guide": true` を足す

`guide/drop-launch.md` が記入例。見出しは次の5つで固定する。

1. 何ができるか
2. 準備するもの
3. 手順
4. つまずきやすい点
5. 授業での使いどころ

画像は `assets/guide/<id>/01.webp` のように置き、Markdown から `![説明](../assets/guide/<id>/01.webp)` で参照する。

## 動くサムネイル（任意）

画面収録から ffmpeg で変換する。4秒・幅480px・15fps で十分。

```
ffmpeg -i rec.mov -t 4 -vf "scale=480:-2,fps=15" \
  -an -c:v libvpx-vp9 -b:v 0 -crf 40 assets/clips/<id>.webm
```

`data/apps.json` に `"clip": "assets/clips/<id>.webm"` を足す。初期表示では読み込まれず、PCはホバー、スマホはタップで再生される。同時に動くのは1本のみ。

## 自作教材・実験動画を追加する

**自作教材**（`data/builds.json`）

| フィールド | 必須 | 内容 |
| --- | --- | --- |
| `id` `name` `summary` `units` `url` `added` | ○ | アプリと同じ |
| `kind` | ○ | `cheap`（格安教材）/ `mcu`（マイコン計測） |
| `cost` | | 「材料費300円」などの表示用タグ |
| `time` | | 「製作1時間」などの表示用タグ |
| `repo` | | GitHubリポジトリ名。あれば「コード」ボタンが出る |

**実験動画**（`data/videos.json`）

| フィールド | 必須 | 内容 |
| --- | --- | --- |
| `id` `name` `summary` `units` `added` | ○ | アプリと同じ（`url` は不要） |
| `youtube` | ○ | YouTubeの動画ID（`watch?v=` の後ろ） |
| `duration` | | 「3分20秒」などの表示用タグ |

動画のサムネイルは YouTube から自動で取得する。再生ボタンを押すまで YouTube は読み込まれない。

## 更新情報を書く

`data/news.json` の先頭に1件足す。トップページと、該当セクションの一覧ページの上段に出る。

```json
{
  "date": "2026-12-20",
  "type": "new",
  "section": "apps",
  "id": "photoelectric",
  "text": "光電効果シミュレーターを追加しました"
}
```

| フィールド | 必須 | 内容 |
| --- | --- | --- |
| `date` | ○ | `YYYY-MM-DD`。日が不明なら `YYYY-MM` でもよい |
| `type` | ○ | `new`（新規・緑）/ `update`（更新・青）/ `info`（お知らせ・灰） |
| `section` | ○ | `apps` `make` `videos` のいずれか、またはサイト全体の告知なら `site` |
| `text` | ○ | 1行。体言止めより「〜しました」が読みやすい |
| `id` | | 該当アイテムのID。書くと本文が自動でリンクになる |
| `url` | | リンク先を直接指定したいとき（`id` より優先） |

表示のきまり

- トップは全セクションから新しい順に4件、一覧ページは自分のセクション＋`site` から3件
- あふれた分は「これまでの更新」を開くと出る。別ページは作らない
- `news.json` が無い、または空配列なら、ブロックごと消える（レイアウトは崩れない）
- 日付順に自動で並ぶので、ファイル内の順序は気にしなくてよい

## 分類・単元のラベルを変える

`assets/labels.js` の `CATEGORIES` と `UNITS` を編集する。`apps.json` を触る必要はない。並び順もこのファイルの順序で決まる。

## ファイル構成

```
index.html            トップ（4つの入口と新着）
apps/index.html       使う ― Webアプリ
make/index.html       作る ― 自作できる実験教材
videos/index.html     見る ― 実験動画
resources/index.html  調べる ― ツール・資料（静的）
about/index.html      このサイトについて
qr/index.html         QR表示（?id=<id> で個別、なしでサイト全体）
guide/
  index.html          使い方ページの共通シェル
  <id>.md             アプリごとの使い方
data/
  apps.json           Webアプリ
  builds.json         自作教材
  videos.json         実験動画
  news.json           更新情報
assets/
  style.css           配色とレイアウト（カスタムプロパティ、ダークモード対応）
  sections.js         4セクションの定義（名前・説明・データファイル）
  labels.js           分類・単元・種類の定義表
  paths.js            サイトルートの解決（どの階層からでも同じパスになる）
  nav.js              共通ヘッダー・フッターの生成
  home.js             トップページ
  list.js             一覧ページ3つの共通処理
  news.js             更新情報
  render.js           カードの組み立て（アプリ／教材／動画）
  filter.js           絞り込みとURL同期
  guide.js            使い方ページ
  markdown.js         小さなMarkdown変換
  qr.js               QRコードのSVG描画
  vendor/qrcode.mjs   qrcode-generator 2.0.4 (MIT, Kazuhiko Arase)
  thumbs/<id>.webp    サムネイル（16:9）
  clips/<id>.webm     動くサムネイル
```

一覧ページ3つは同じHTMLテンプレートで、`<body data-section="apps">` の値だけが違う。セクションを足すときは `assets/sections.js` に定義を足し、同じ形のHTMLを1枚置く。

## ローカルで確認する

ES モジュールと fetch を使うため、ファイルを直接開くのではなくサーバー経由で見る。

```
python3 -m http.server 8000
```

ブラウザで http://localhost:8000 を開く。

## ライセンス

QRコード生成に [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator)（MIT License, Kazuhiko Arase）を同梱している。
