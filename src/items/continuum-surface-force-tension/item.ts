/* 水滴の表面張力 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "continuum-surface-force-tension",
  cat: "shader-weather",
  kind: "shader",
  order: 80,
  title: "水滴の表面張力",
  aka: ["表面張力", "Surface Tension"],
  summary: "水滴は表面を小さくしようとする力で丸く戻り、触れた小滴を吸い寄せて合体する。葉の上やガラス面の水滴を球に近く保つと、濡れや結露の表現が締まる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "張力なし:平たく広がる", on: "表面張力で丸く戻る" },
  values: ["loop 8s", "小滴 4 個が合体", "縦横比 球=1.00"],
};
export default meta;
