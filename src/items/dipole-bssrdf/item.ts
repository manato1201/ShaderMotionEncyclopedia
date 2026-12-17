/* 双極子近似の表面下散乱 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "dipole-bssrdf",
  cat: "lighting",
  kind: "shader",
  order: 2160,
  title: "双極子近似の表面下散乱",
  aka: ["Dipole BSSRDF"],
  summary: "光は表面下で散乱して少し離れた場所から出るため、影の境界が柔らかく色がにじむ。デモでは球の明暗境界がぼけて赤みを帯びる様子として見せる。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["bold", "tense"],
  compare: { off: "境界のはっきりした陰影", on: "にじんで柔らかい境界" },
  values: ["loop 5s", "count 20 · freq 9", "cycles 3 / loop · amp 0.15", "#fbbf24 → #f472b6 → #312e81"],
};
export default meta;
