/* アルベドの色替えマスク(塗り分け) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "albedo-tint-mask",
  cat: "shader-surface",
  kind: "shader",
  order: 20,
  title: "アルベドの色替えマスク(塗り分け)",
  aka: ["Tint Mask", "Color Mask", "塗り分けマスク"],
  summary: "マスクの白い所だけアルベドを差し色へ85%混ぜ、一つの素材で塗り分けを作る。マスクを差し替えれば、同じ形のまま色違いのバリエーションが作れる。",
  loop: 8,
  uses: ["game", "product", "ui"],
  impressions: ["bold", "explanatory"],
  compare: { off: "全体を差し色へ85%染める", on: "マスクの所だけ染める" },
  values: ["tint strength 0.85", "縁のぼかし 0.03", "マスク = 円+斜め帯"],
  related: ["emissive-mask", "metalness-roughness-map", "alpha-test-cutout"]
};
export default meta;
