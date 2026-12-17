/* モアレ(回転差によるうなり) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "moire-beat-interference",
  cat: "procedural",
  kind: "shader",
  order: 2570,
  title: "モアレ(回転差によるうなり)",
  aka: ["Moire Pattern"],
  summary: "細かい縞の上に、ゆっくり変化する大きな明暗の帯が現れる。デモでは重ねて生じる大きなうなりとして見せ、一組だけの縞との対比で原理が読めるようにする。",
  loop: 4,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "一組だけの縞", on: "重ねて生じる大きなうなり" },
  values: ["loop 4s", "count 54 · freq 15", "cycles 3 / loop · amp 0.35", "#bc4749 → #6a994e → #f2e8cf"],
};
export default meta;
