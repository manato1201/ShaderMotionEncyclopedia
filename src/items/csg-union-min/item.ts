/* 和集合は最小値 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "csg-union-min",
  cat: "sdf",
  kind: "shader",
  order: 2050,
  title: "和集合は最小値",
  aka: ["CSG Union via Min"],
  summary: "境目では距離が滑らかでなくなり、交線に鋭い稜ができる。デモでは部品が組み上がる様子として、二つの形が一つの輪郭になる考え方をなぞらえる。",
  loop: 10,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "形を別々に描く", on: "小さい方を取って一つの場にする" },
  values: ["loop 10s", "count 40 · freq 15", "cycles 1 / loop · amp 0.36", "#0b3954 → #087e8b → #bfd7ea"],
};
export default meta;
