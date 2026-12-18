/* 色反転(ネガ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "invert-negative",
  cat: "shader-post",
  kind: "shader",
  order: 260,
  title: "色反転(ネガ)",
  aka: ["Invert", "Negative", "ネガ反転"],
  summary: "表示色の各成分を 1 から引いて、明暗と色を裏返す。暗い背景は明るく、赤は青緑へ変わり、フィルムのネガのような絵になる。形の読み取りは明暗が逆になる分だけ難しくなる。",
  loop: 8,
  uses: ["ui", "film", "diagram"],
  impressions: ["bold", "tense"],
  compare: { off: "元の色", on: "1 − 色 で裏返す" },
  values: ["amount 1.0", "exposure 1.0", "回転台 8s / 1 周", "絵 512 × 320"],
  related: ["solarize-effect", "sepia-tone", "duotone-map"]
};
export default meta;
