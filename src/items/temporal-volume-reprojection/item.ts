/* 体積光の時間再投影 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "temporal-volume-reprojection",
  cat: "volumetrics",
  kind: "shader",
  order: 2120,
  title: "体積光の時間再投影",
  aka: ["Temporal Reprojection"],
  summary: "時間再投影は前フレームの結果を現在の画面位置へ写して混ぜ、レイマーチのノイズと縞を時間方向に平均化する。デモではフレームを重ねるほど像が滑らかになる様子として見せる。",
  loop: 10,
  uses: ["diagram", "ui"],
  impressions: ["dreamy", "soft"],
  compare: { off: "毎フレーム単独でノイズが残る", on: "蓄積で滑らかになる" },
  values: ["loop 10s", "count 25 · freq 3", "cycles 3 / loop · amp 0.405", "#1d3557 → #457b9d → #f1faee"],
};
export default meta;
