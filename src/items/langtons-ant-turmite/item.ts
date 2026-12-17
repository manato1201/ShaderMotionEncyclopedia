/* ラングトンの蟻 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "langtons-ant-turmite",
  cat: "procedural",
  kind: "shader",
  order: 2530,
  title: "ラングトンの蟻",
  aka: ["Langton's Ant"],
  summary: "しばらく不規則にさまよった後、周期的な帯を伸ばし始める。デモでは蟻の軌跡が作る模様として見せ、白いマスの面との対比で原理が読めるようにする。",
  loop: 5,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "白いマスの面", on: "蟻の軌跡が作る模様" },
  values: ["loop 5s", "count 26 · freq 9", "cycles 3 / loop · amp 0.25", "#606c38 → #dda15e → #283618"],
};
export default meta;
