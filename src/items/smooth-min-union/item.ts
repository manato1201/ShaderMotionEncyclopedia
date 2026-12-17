/* 滑らかな和(smin) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "smooth-min-union",
  cat: "sdf",
  kind: "shader",
  order: 2080,
  title: "滑らかな和(smin)",
  aka: ["Smooth Minimum Union"],
  summary: "接続部では距離が引き下げられ、首のような膨らみが現れる。デモでは部品が組み上がる様子として、触れる前から橋が架かる考え方をなぞらえる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "触れた所に鋭い稜が残る", on: "橋が架かって溶け合う" },
  values: ["loop 6s", "count 61 · freq 10", "cycles 4 / loop · amp 0.495", "#14213d → #fca311 → #e5e5e5"],
};
export default meta;
