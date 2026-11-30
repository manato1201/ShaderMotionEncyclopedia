/* 全項目の登録。1 項目 = 1 フォルダ(src/items/<id>/)。フォルダを足すだけで自動で拾う(共有のファイルは編集しない)。
   - item.ts  : 一覧・検索・カードに出す項目。最初に全件を読み込む(短く保つ)
   - notes.ts : 詳細を開いたときだけ読み込む文章と作り方の説明
   - 作り方のコード: 決まった場所のファイルを、詳細を開いたときだけ読み込む(loadMethodCode)
   並び順は分類の順(categories.ts)→ 各項目の order。 */
import { CATEGORIES } from "./categories";
import { methodFile } from "./files";
import type { Item, ItemMeta, ItemNotes, RequiredMethodId } from "./types";

const metas = import.meta.glob<ItemMeta>("../items/*/item.ts", { eager: true, import: "default" });
const notes = import.meta.glob<ItemNotes>("../items/*/notes.ts", { import: "default" });

/** フォルダ名(= id のはず。検証で確かめる) */
const dirOf = (path: string): string => path.replace(/^\.\.\/items\/([^/]+)\/.*$/, "$1");

const catOrder = new Map(CATEGORIES.map((c, i) => [c.id, i]));

export const ITEMS: ItemMeta[] = Object.values(metas).sort(
  (a, b) => (catOrder.get(a.cat) ?? 99) - (catOrder.get(b.cat) ?? 99) || a.order - b.order || a.id.localeCompare(b.id),
);

export const ITEM_BY_ID = new Map(ITEMS.map((it) => [it.id, it]));

/** id → フォルダ名(検証用) */
export const ITEM_DIRS: Record<string, string> = Object.fromEntries(
  Object.entries(metas).map(([path, m]) => [m.id, dirOf(path)]),
);

/** 詳細用: 文章と作り方の説明を読み込んで 1 項目にまとめる */
export async function loadItem(id: string): Promise<Item> {
  const meta = ITEM_BY_ID.get(id);
  if (!meta) throw new Error(`項目 ${id} がない`);
  const dir = ITEM_DIRS[id] ?? id;
  const load = notes[`../items/${dir}/notes.ts`];
  if (!load) throw new Error(`src/items/${dir}/notes.ts がない`);
  return { ...meta, ...(await load()) };
}

/* ---- 作り方のコード(必須 4 種)。決まった場所のファイルを、詳細を開いたときだけ読み込む ---- */
type Loader = () => Promise<string>;
const threeSrc = import.meta.glob<string>("../items/*/three.ts", { query: "?raw", import: "default" });
const glslSrc = import.meta.glob<string>("../../shaders/*.glsl", { query: "?raw", import: "default" });
const hlslSrc = import.meta.glob<string>("../../shaders/*.hlsl", { query: "?raw", import: "default" });
const houdiniSrc = import.meta.glob<string>(["../../houdini/*/snippet.vex", "../../houdini/*/snippet.py"], { query: "?raw", import: "default" });

function loaderFor(it: Item, k: RequiredMethodId): Loader | undefined {
  const dir = ITEM_DIRS[it.id] ?? it.id;
  switch (k) {
    case "three": return threeSrc[`../items/${dir}/three.ts`];
    case "glsl": return glslSrc[`../../shaders/${it.id}.glsl`];
    case "hlsl": return hlslSrc[`../../shaders/${it.id}.hlsl`];
    case "houdini": return houdiniSrc[`../../${methodFile(it, "houdini")}`];
  }
}

/** 必須 4 種のコードをまとめて読み込む(ないものは入れない) */
export async function loadMethodCode(it: Item): Promise<Partial<Record<RequiredMethodId, string>>> {
  const keys: RequiredMethodId[] = ["three", "glsl", "hlsl", "houdini"];
  const got = await Promise.all(keys.map(async (k) => [k, await loaderFor(it, k)?.()] as const));
  return Object.fromEntries(got.filter(([, v]) => typeof v === "string"));
}
