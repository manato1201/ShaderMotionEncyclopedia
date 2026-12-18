/* 折り紙の折り畳み(剛体折り) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rigid-origami-folding",
  cat: "motion-physics",
  kind: "motion",
  order: 250,
  title: "折り紙の折り畳み(剛体折り)",
  aka: ["Rigid Origami Folding"],
  summary: "面自体は曲げず、折り線の二面角だけを変えて立体を平らに畳んだり開いたりする。デモは展開図の紙が箱に組み上がっては平らに戻る様子を見せる。",
  loop: 4,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "箱のまま止まる", on: "平らに畳んで組み直す" },
  values: ["loop 4s", "二面角 0〜90°", "面 6 枚"],
};
export default meta;
