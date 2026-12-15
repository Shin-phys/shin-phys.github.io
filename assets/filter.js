// 絞り込みの状態をURLと同期させ、該当アイテムを返す。
// 状態は localStorage に保存しない（共用端末で前の利用者の条件が残らないように）。

import { UNITS, AXES, axisOrder, unitOrder } from './labels.js';

export const state = {
  axis: new Set(),   // セクションごとの分類軸（分類／種類）
  units: new Set(),
  sort: 'default',   // 'default' | 'new'
};

let axisName = 'category';
let validAxis = new Set();
const validUnit = new Set(UNITS.map((u) => u.key));

export function setAxis(name) {
  axisName = name;
  validAxis = new Set((AXES[name]?.list ?? []).map((c) => c.key));
}

export function readUrl() {
  const q = new URLSearchParams(location.search);
  const raw = q.getAll(axisName).join(',').split(',');
  state.axis = new Set(raw.filter((v) => validAxis.has(v)));
  state.units = new Set(q.getAll('unit').join(',').split(',').filter((v) => validUnit.has(v)));
  state.sort = q.get('sort') === 'new' ? 'new' : 'default';
}

export function writeUrl() {
  const q = new URLSearchParams();
  if (state.axis.size) q.set(axisName, [...state.axis].join(','));
  if (state.units.size) q.set('unit', [...state.units].join(','));
  if (state.sort === 'new') q.set('sort', 'new');
  const qs = q.toString();
  history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
}

export function toggle(kind, key) {
  const set = kind === 'unit' ? state.units : state.axis;
  if (set.has(key)) set.delete(key);
  else set.add(key);
}

export function clearAll() {
  state.axis.clear();
  state.units.clear();
  state.sort = 'default';
}

export const isFiltered = () =>
  state.axis.size > 0 || state.units.size > 0 || state.sort !== 'default';

export function apply(items) {
  const hit = items.filter((item) => {
    if (state.axis.size && !state.axis.has(item[axisName])) return false;
    if (state.units.size) {
      const units = item.units ?? [];
      if (!units.some((u) => state.units.has(u))) return false;
    }
    return true;
  });

  if (state.sort === 'new') {
    return hit.sort((a, b) => String(b.added ?? '').localeCompare(String(a.added ?? '')));
  }

  // 既定は 分類 → 単元 → 公開順
  return hit.sort((a, b) => {
    const c = axisOrder(axisName, a[axisName]) - axisOrder(axisName, b[axisName]);
    if (c !== 0) return c;
    const u = unitOrder((a.units ?? [])[0]) - unitOrder((b.units ?? [])[0]);
    if (u !== 0) return u;
    return String(a.added ?? '').localeCompare(String(b.added ?? ''));
  });
}
