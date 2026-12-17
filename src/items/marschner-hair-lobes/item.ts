/* マルシュナーの髪の三成分 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "marschner-hair-lobes",
  cat: "lighting",
  kind: "shader",
  order: 2140,
  title: "マルシュナーの髪の三成分",
  aka: ["Marschner Hair Model"],
  summary: "髪の毛では表面反射と内部を通る光が分かれ、色のついた第二のハイライトがずれて現れる。デモでは束の上に二本の光の帯として見せる。",
  loop: 6,
  uses: ["diagram", "film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "帯が一本の髪の艶", on: "色の違う二本の帯" },
  values: ["loop 6s", "count 32 · freq 12", "cycles 1 / loop · amp 0.3", "#ff8a80 → #ffd1dc → #334155"],
};
export default meta;
