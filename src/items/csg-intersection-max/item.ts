/* 積集合は最大値 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "csg-intersection-max",
  cat: "sdf",
  kind: "shader",
  order: 2060,
  title: "積集合は最大値",
  aka: ["CSG Intersection via Max"],
  summary: "一方の外側に出た点は、もう一方の内側でも外側として扱われる。デモでは部品が組み上がる様子として、重なり部分だけが残る考え方をなぞらえる。",
  loop: 4,
  uses: ["game", "ui"],
  impressions: ["soft", "dreamy"],
  compare: { off: "重なりを描画順で作る", on: "大きい方を取って共通部を残す" },
  values: ["loop 4s", "count 47 · freq 4", "cycles 2 / loop · amp 0.405", "#3d405b → #81b29a → #f2cc8f"],
};
export default meta;
