/* トゥーンの段階陰影 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "toon-ramp",
  cat: "shader-light",
  kind: "shader",
  order: 660,
  title: "トゥーンの段階陰影",
  aka: ["Toon Shading", "Cel Shading", "セルシェーディング", "段階陰影"],
  summary: "光の当たり具合 N·L を数段の値に丸め、明るい面・中間・影の面をはっきり分ける。段の境目だけを細い幅でなめらかにつなぐと、ギザギザを出さずにセル画のような塗り分けになる。",
  loop: 8,
  uses: ["game", "film", "ui"],
  impressions: ["brisk", "soft"],
  compare: { off: "なめらかな陰影", on: "3 段の陰影" },
  values: ["段 3 · 境目 0.015", "ハイライト N·H > 0.97", "回転台 8s / 1 周", "base #e4dfd6 · 差し色 #ff6f61"],
  related: ["wrap-lighting", "fresnel-rim", "edge-outline"]
};
export default meta;
