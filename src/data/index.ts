/* 全項目。分類ごとのファイル(items/<cat>.ts)が `export default Item[]` を出し、ここで 1 つにまとめる。 */
import { CATEGORIES } from "./categories";
import type { Item } from "./types";

const modules = import.meta.glob<{ default: Item[] }>("./items/*.ts", {
  eager: true,
});

const catOrder = new Map(CATEGORIES.map((c, i) => [c.id, i]));

export const ITEMS: Item[] = Object.values(modules)
  .flatMap((m) => m.default)
  .sort(
    (a, b) =>
      (catOrder.get(a.cat) ?? 99) - (catOrder.get(b.cat) ?? 99) ||
      a.order - b.order,
  );

export const ITEM_BY_ID = new Map(ITEMS.map((it) => [it.id, it]));
