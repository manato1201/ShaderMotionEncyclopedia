/* ガラスを伝う雨滴 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "raindrops-on-glass",
  cat: "shader-weather",
  kind: "shader",
  order: 290,
  title: "ガラスを伝う雨滴",
  aka: ["Raindrops on Glass", "雨滴", "窓ガラスの雨"],
  summary: "窓ガラスに付いた水滴は小さなレンズになり、背景の街明かりを上下反転させて映す。重くなった滴は尾を引きながら下へ伝い、途中の小滴を吸って速くなる。滴の場所だけ背景をずらして引くと、雨の日の窓になる。",
  loop: 8,
  uses: ["film", "game", "ui"],
  impressions: ["calm", "immersive"],
  compare: { off: "乾いたガラス越しの街明かり", on: "滴が伝い、背景が滴の中で反転する" },
  values: ["loop 8s", "伝う滴 14 列 × 8 行のセル", "伝う滴の半径 0.014〜0.03", "屈折の倍率 2.6", "静止滴 セル46×28・出現率35%"],
  related: ["particle-rain", "refraction-glass", "water-ripple-rings"]
};
export default meta;
