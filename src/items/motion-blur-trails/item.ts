/* モーションブラー(動きの尾) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "motion-blur-trails",
  cat: "shader-post",
  kind: "shader",
  order: 320,
  title: "モーションブラー(動きの尾)",
  aka: ["Motion Blur", "残像", "動きぼかし"],
  summary: "速く動く物の進む向きと反対側に沿って絵を何点か読み、平均して尾を引かせる。本来は物ごとの速度が要るが、このデモは画面全体に同じ向きの尾を引く簡易版で、背景も一緒に流れる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["brisk", "bold"],
  compare: { off: "尾なし(瞬間の絵)", on: "進む向きの反対へ尾を引く" },
  values: ["length 0.16 uv", "samples 12", "球 往復 3.0s", "絵 320 × 200"],
  related: ["radial-blur", "gaussian-blur", "tilt-shift-blur"]
};
export default meta;
