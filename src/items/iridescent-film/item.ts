/* 薄膜の虹色 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "iridescent-film",
  cat: "shader-light",
  kind: "shader",
  order: 330,
  title: "薄膜の虹色",
  aka: ["Iridescent Film", "シャボン玉", "油膜"],
  summary: "薄い膜の表と裏で反射した光が干渉し、見る角度で強まる色が変わる。視線と法線の角度から色相を回すと、球の縁ほど色が移り変わって見える。",
  loop: 6,
  uses: ["product", "film", "game"],
  impressions: ["dreamy", "soft"],
  compare: { off: "単色のまま", on: "視線の角度で色が変わる" },
  values: ["thickness 2.4", "色相の回転 1 周 / 6s", "膜色の混ぜ 0.85", "loop 6s"],
  related: ["fresnel-rim", "wet-surface", "fabric-sheen"]
};
export default meta;
