/* 検索と絞り込み。検索は一覧の項目(題名・別名・説明・分類・種類・数値チップ・用途・印象)を対象に、空白区切りの AND。 */
import { CATEGORY_BY_ID } from "../data/categories";
import type { ImpressionId, ItemMeta, Kind, UseId } from "../data/types";
import { IMPRESSIONS, KINDS, USES } from "../data/vocab";

export type Filters = {
  q: string;
  kind: Kind | "";
  uses: Set<UseId>;
  impressions: Set<ImpressionId>;
};

export const emptyFilters = (): Filters => ({
  q: "",
  kind: "",
  uses: new Set(),
  impressions: new Set(),
});

export function isFiltered(f: Filters): boolean {
  return !!f.q.trim() || !!f.kind || f.uses.size > 0 || f.impressions.size > 0;
}

function haystack(it: ItemMeta): string {
  return [
    it.title,
    ...(it.aka ?? []),
    it.summary,
    CATEGORY_BY_ID.get(it.cat)?.name ?? "",
    KINDS[it.kind],
    ...it.values,
    ...it.uses.map((u) => USES[u]),
    ...it.impressions.map((i) => IMPRESSIONS[i]),
  ]
    .join(" ")
    .toLowerCase();
}

export function applyFilters(items: ItemMeta[], f: Filters): ItemMeta[] {
  const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  return items.filter((it) => {
    if (f.kind && it.kind !== f.kind) return false;
    if (f.uses.size && !it.uses.some((u) => f.uses.has(u))) return false;
    if (f.impressions.size && !it.impressions.some((i) => f.impressions.has(i)))
      return false;
    if (words.length) {
      const h = haystack(it);
      if (!words.every((w) => h.includes(w))) return false;
    }
    return true;
  });
}
