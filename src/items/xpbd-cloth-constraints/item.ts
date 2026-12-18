/* 布シミュレーションの硬さ(伸びにくく曲がりやすい) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "xpbd-cloth-constraints",
  cat: "motion-blend",
  kind: "motion",
  order: 400,
  title: "布シミュレーションの硬さ(伸びにくく曲がりやすい)",
  aka: ["Cloth Simulation", "XPBD"],
  summary: "布は伸縮には硬く曲げには柔らかいため、長さを保ちながら折り目を作って垂れる。旗のような布に風を当てると、onでは長さが変わらず折り目が波打ち、offの伸びやすい布ではゴムのように伸びて垂れ下がる。デモは拘束ソルバではなく頂点変形でこの違いを見せる。",
  loop: 6,
  uses: ["product", "game"],
  impressions: ["calm", "dreamy"],
  compare: { off: "ゴムのように伸びて垂れる布", on: "長さを保って折り目が波打つ布" },
  values: ["loop 6s", "伸び on 2% / off 38%", "折り目 7本"],
};
export default meta;
