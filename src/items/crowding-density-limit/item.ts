/* 密集による個体識別の限界 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "crowding-density-limit",
  cat: "array",
  kind: "motion",
  order: 2090,
  title: "密集による個体識別の限界",
  aka: ["Visual Crowding"],
  summary: "間隔を詰めていくと、視野の中心から離れた場所ほど早く個々の向きや色が読めなくなり、群の質感だけが残る。デモでは密度の違う領域を並べ、識別できる側と潰れる側の境目として見せる。",
  loop: 4,
  uses: ["film", "product"],
  impressions: ["explanatory", "bold"],
  compare: { off: "個々がはっきり読める", on: "群の質感に潰れる" },
  values: ["loop 4s", "count 24 · freq 3", "cycles 1 / loop · amp 0.2", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
