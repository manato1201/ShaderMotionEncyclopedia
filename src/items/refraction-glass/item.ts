/* 屈折ガラス(背景がずれて見える) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "refraction-glass",
  cat: "surface",
  kind: "shader",
  order: 1100,
  title: "屈折ガラス(背景がずれて見える)",
  aka: ["Refraction", "Glass", "屈折率"],
  summary: "視線を面で屈折させ、その先にある背景を引いてくることで、ガラス越しに背景がずれて見える。輪郭ではフレネル反射が強くなり、正面では背景が主になる。",
  loop: 8,
  uses: ["product", "game", "film"],
  impressions: ["immersive", "calm"],
  compare: { off: "まっすぐ透ける(屈折なし)", on: "屈折させて背景を引く" },
  values: ["IOR 1.5 · eta 0.667", "背景の平面 z=-1.35", "屈折の強さ 1.0"],
  related: ["dielectric-f0", "transmission-thickness", "cubemap-reflection"],
};
export default meta;
