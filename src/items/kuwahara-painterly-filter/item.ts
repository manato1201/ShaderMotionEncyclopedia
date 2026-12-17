/* 桑原フィルタ(絵画調平滑化) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "kuwahara-painterly-filter",
  cat: "screen",
  kind: "shader",
  order: 2210,
  title: "桑原フィルタ(絵画調平滑化)",
  aka: ["Kuwahara Filter"],
  summary: "輪郭を跨ぎにくい象限の平均を選ぶと、面が平らになりながら境目が残って絵画のようになる。デモでは干渉模様の板として、平らな色面に分かれる考え方をなぞらえる。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "写真のように細部が多い", on: "平らな色面に分かれる" },
  values: ["loop 4s", "count 36 · freq 12", "cycles 1 / loop · amp 0.38", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
