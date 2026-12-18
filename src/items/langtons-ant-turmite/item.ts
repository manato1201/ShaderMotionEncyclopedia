/* ラングトンの蟻 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "langtons-ant-turmite",
  cat: "shader-procedural",
  kind: "shader",
  order: 260,
  title: "ラングトンの蟻",
  aka: ["Langton's Ant"],
  summary: "白いマスでは右へ、黒いマスでは左へ曲がり、マスの色を反転して進む。しばらく不規則にさまよった後、周期的な帯を伸ばし始める。",
  loop: 5,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "白いタイルの面", on: "蟻の軌跡が模様を育てる" },
  values: ["loop 5s", "steps 11800", "grid 84x56"],
};
export default meta;
