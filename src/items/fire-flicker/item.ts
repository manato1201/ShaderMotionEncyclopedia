/* 炎のゆらぎ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fire-flicker",
  cat: "shader-vfx",
  kind: "shader",
  order: 100,
  title: "炎のゆらぎ",
  aka: ["Fire", "炎"],
  summary: "時間で上へずらしたノイズで炎の輪郭を削り、高さで色を白から橙、赤へ変える。板 1 枚でも、昇りながら揺れる炎の形が作れる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["tense", "immersive"],
  compare: { off: "静止した形", on: "上へ昇りながら揺れる" },
  values: ["rise 1.6", "sway 0.35", "板を十字に 2 枚"],
  related: ["water-caustics"]
};
export default meta;
