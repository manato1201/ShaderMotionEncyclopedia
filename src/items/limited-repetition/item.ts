/* 回数を限った繰り返し — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "limited-repetition",
  cat: "sdf",
  kind: "shader",
  order: 2110,
  title: "回数を限った繰り返し",
  aka: ["Limited Domain Repetition"],
  summary: "端のセルの外では複製が増えず、列や面が有限で止まる。デモでは棒の列として、複製の列が有限で止まる考え方をなぞらえる。",
  loop: 4,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "無限に繰り返す", on: "指定した回数で止まる" },
  values: ["loop 4s", "count 82 · freq 5", "cycles 3 / loop · amp 0.225", "#5f0f40 → #9a031e → #fb8b24"],
};
export default meta;
