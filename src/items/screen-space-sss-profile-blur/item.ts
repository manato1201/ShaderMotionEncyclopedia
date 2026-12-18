/* 画面空間SSSプロファイルぼかし — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "screen-space-sss-profile-blur",
  cat: "shader-surface",
  kind: "shader",
  order: 310,
  title: "画面空間SSSプロファイルぼかし",
  aka: ["Screen-Space SSS Blur"],
  summary: "画面空間SSSは照明済み画像を拡散プロファイルの形で横と縦に分けてぼかし、深度差の大きい画素を混ぜないことで皮膚の柔らかさを近似する。デモでは陰影の境目が色を伴って柔らかくなる様子として見せる。",
  loop: 10,
  uses: ["diagram", "ui"],
  impressions: ["dreamy", "soft"],
  compare: { off: "境目が硬く蝋人形のようになる", on: "境目が柔らかく色づく" },
  values: ["loop 10s", "count 95 · freq 5", "cycles 1 / loop · amp 0.45", "#1d3557 → #457b9d → #f1faee"],
};
export default meta;
