// 分類・単元の表示名と並び順。ラベルを変えたいときはこのファイルだけを直す。

export const CATEGORIES = [
  { key: 'sim',        label: 'シミュレーター', short: 'シミュ' },
  { key: 'guide',      label: '学習ガイド',     short: 'ガイド' },
  { key: 'experiment', label: '実験促進',       short: '実験' },
  { key: 'class',      label: '授業支援',       short: '授業' },
];

export const UNITS = [
  { key: 'mechanics', label: '力学' },
  { key: 'wave',      label: '波動' },
  { key: 'thermo',    label: '熱' },
  { key: 'em',        label: '電磁気' },
  { key: 'atom',      label: '原子' },
  { key: 'chem',      label: '化学' },
];

// 「作る」セクションの区分
export const KINDS = [
  { key: 'cheap', label: '格安教材',   short: '格安' },
  { key: 'mcu',   label: 'マイコン計測', short: 'マイコン' },
];

export const DEVICES = [
  { key: 'pc',     label: 'PC' },
  { key: 'mobile', label: 'スマホ' },
];

const toMap = (list) => Object.fromEntries(list.map((item) => [item.key, item]));

export const CATEGORY_MAP = toMap(CATEGORIES);
export const UNIT_MAP = toMap(UNITS);
export const DEVICE_MAP = toMap(DEVICES);
export const KIND_MAP = toMap(KINDS);

// セクションごとの「分類軸」。filter.js と portal.js が参照する。
export const AXES = {
  category: { list: CATEGORIES, map: CATEGORY_MAP, label: '分類' },
  kind:     { list: KINDS,      map: KIND_MAP,     label: '種類' },
};

export const categoryLabel = (key) => CATEGORY_MAP[key]?.label ?? key;
export const unitLabel = (key) => UNIT_MAP[key]?.label ?? key;
export const deviceLabel = (key) => DEVICE_MAP[key]?.label ?? key;

// 分類の並び順（未知の分類は末尾へ）
export const categoryOrder = (key) => {
  const i = CATEGORIES.findIndex((c) => c.key === key);
  return i === -1 ? CATEGORIES.length : i;
};

export const axisOrder = (axis, key) => {
  const list = AXES[axis]?.list ?? [];
  const i = list.findIndex((c) => c.key === key);
  return i === -1 ? list.length : i;
};

export const unitOrder = (key) => {
  const i = UNITS.findIndex((u) => u.key === key);
  return i === -1 ? UNITS.length : i;
};
