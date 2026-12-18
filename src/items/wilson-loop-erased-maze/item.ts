/* 迷路生成(ウィルソン法) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wilson-loop-erased-maze",
  cat: "shader-procedural",
  kind: "shader",
  order: 770,
  title: "迷路生成(ウィルソン法)",
  aka: ["Wilson's Algorithm / Loop-Erased Random Walk"],
  summary: "ランダムウォークのループを消しながら木へつなぐと、偏りのない迷路ができる。壁だけの格子から通路が彫られ、光の玉が入口から出口まで辿る。",
  loop: 6,
  uses: ["product", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "壁だけの格子", on: "通路が彫られて迷路が育つ" },
  values: ["loop 6s", "grid 22x15", "solution path"],
};
export default meta;
