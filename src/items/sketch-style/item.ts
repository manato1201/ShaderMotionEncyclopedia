/* スケッチ風 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";
const meta: ItemMeta = {
  id: "sketch-style",
  cat: "shader-post",
  kind: "shader",
  order: 430,
  title: "スケッチ風",
  aka: ["Sketch Style", "鉛筆画", "ハッチング"],
  summary: "鉛筆で描いたようなスケッチ風の質感。明暗の段ごとに斜めのハッチング線を重ね、暗い所では線を交差させ、輪郭を濃くすると、静物のデッサンになる。線の密度が影の濃さを決める。",
  loop: 8,
  uses: ["film", "ui", "game"],
  impressions: ["calm", "explanatory"],
  compare: { off: "滑らかな色の静物", on: "ハッチングで描く鉛筆スケッチ" },
  values: ["loop 8s", "線の密度 1.0(36本/単位)", "影 2段: 斜線→交差", "紙色の地に鉛筆の線"],
  related: ["toon-ramp", "error-diffusion-dithering"],
};
export default meta;
