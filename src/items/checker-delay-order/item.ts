/* 市松の順番(2色で交互に遅らせる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "checker-delay-order",
  cat: "array",
  kind: "motion",
  order: 1010,
  title: "市松の順番(2色で交互に遅らせる)",
  aka: ["Checker Delay", "市松の時間差"],
  summary: "市松模様の 2 色に、色ごとに違う遅れを与える。先に一方の色だけが浮き上がり、次にもう一方が追うので、模様そのものが順番の図になる。2 段階だけでも動きにリズムが出る。",
  loop: 6,
  uses: ["ui", "game", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "色を無視していっせいに浮く", on: "色ごとに 1.6s ずらす" },
  values: ["8×6 = 48 枚 · 間隔 0.44", "遅れ = (列 + 行) の偶奇 × 1.6s", "開始 0.4s · 山の幅 1.3s", "浮き上がり 0.5"],
  related: ["grid-wave-delay", "random-delay-order", "radial-ripple"],
};
export default meta;
