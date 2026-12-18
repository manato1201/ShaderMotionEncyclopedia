/* 圧力による体積拘束ソフトボディ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pressure-volume-softbody",
  cat: "motion-physics",
  kind: "motion",
  order: 220,
  title: "圧力による体積拘束ソフトボディ",
  aka: ["Pressure Soft Body"],
  summary: "閉じた表面の内部体積を目標値へ戻す圧力を加え、風船のような張りと潰れにくさを作る。デモでは押し潰されても、内部の圧力で膨らみ戻ろうとする様子として見せる。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "潰れたままの袋", on: "圧力で張り戻る袋" },
  values: ["loop 10s", "count 69 · freq 8", "cycles 4 / loop · amp 0.33", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
