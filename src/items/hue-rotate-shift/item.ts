/* 色相回転 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "hue-rotate-shift",
  cat: "shader-post",
  kind: "shader",
  order: 240,
  title: "色相回転",
  aka: ["Hue Rotate", "色相シフト", "色替え"],
  summary: "色の明るさと鮮やかさを概ね保ちながら、色相を角度ぶん回す近似。赤は黄へ、黄は緑へと色の輪を巡るので、素材を作り直さずに配色の案を比べられる。",
  loop: 8,
  uses: ["ui", "game", "product"],
  impressions: ["bold", "brisk"],
  compare: { off: "元の色相", on: "色相を −120° 回す" },
  values: ["shift −120°", "amount 1.0", "回転台 8s / 1 周", "絵 512 × 320"],
  related: ["saturation-control", "color-grading-lut", "duotone-map"]
};
export default meta;
