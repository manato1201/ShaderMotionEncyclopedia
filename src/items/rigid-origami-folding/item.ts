/* 剛体折り紙の折り畳み — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rigid-origami-folding",
  cat: "deform",
  kind: "shader",
  order: 2280,
  title: "剛体折り紙の折り畳み",
  aka: ["Rigid Origami Folding"],
  summary: "面自体は曲げず、折り線の二面角だけを変えて立体を平らに畳んだり開いたりする。デモでは硬い面同士が折り線で回り、立体が平らに畳まれていく様子として見せる。",
  loop: 4,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "開いた立体", on: "平らに畳まれた形" },
  values: ["loop 4s", "count 66 · freq 5", "cycles 3 / loop · amp 0.48", "#00bbf9 → #00f5d4 → #f15bb5"],
};
export default meta;
