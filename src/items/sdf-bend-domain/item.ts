/* ドメインの曲げ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-bend-domain",
  cat: "sdf",
  kind: "shader",
  order: 2220,
  title: "ドメインの曲げ",
  aka: ["SDF Bend Domain"],
  summary: "内側は圧縮され外側は伸ばされ、断面の向きが弧に沿って回る。デモでは道を進む物体の弧の移動として、棒が弧を描いて曲がる考え方をなぞらえる。",
  loop: 6,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "頂点を曲げて内側が潰れる", on: "座標を曲げて形を沿わせる" },
  values: ["loop 6s", "count 70 · freq 13", "cycles 3 / loop · amp 0.36", "#6d597a → #b56576 → #eaac8b"],
};
export default meta;
