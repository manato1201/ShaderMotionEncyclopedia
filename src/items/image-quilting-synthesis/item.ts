/* 継ぎ目のない質感生成（イメージキルティング） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "image-quilting-synthesis",
  cat: "shader-procedural",
  kind: "shader",
  order: 220,
  title: "継ぎ目のない質感生成（イメージキルティング）",
  aka: ["Image Quilting"],
  summary: "小さい石壁の見本から大きな壁を作るとき、単純な繰り返しでは周期が目立つ。見本の断片を継ぎ目が目立たない位置で縫い合わせると、繰り返しに見えない大きな面が得られる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["soft", "explanatory"],
  compare: { off: "同じ模様の繰り返しが目立つ", on: "断片を縫い合わせて周期が見えない" },
  values: ["見本 1 枚 → 壁 6.4×3.2m", "断片 5×3 枚を縫い合わせ", "継ぎ目は誤差の小さい経路"],
};
export default meta;
