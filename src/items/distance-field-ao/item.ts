/* 距離場AO — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "distance-field-ao",
  cat: "lighting",
  kind: "shader",
  order: 2570,
  title: "距離場AO",
  aka: ["Distance Field Ambient Occlusion"],
  summary: "画面外の物も含む距離場を使えば、大きな遮蔽物による柔らかい暗さを安定して得られる。デモでは近づく物体の側の球面に広がる暗さとして見せる。",
  loop: 6,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "tense"],
  compare: { off: "画面内の遮蔽だけ", on: "三次元の近さで広がる暗さ" },
  values: ["loop 6s", "count 45 · freq 12", "cycles 4 / loop · amp 0.47", "#a7c957 → #386641 → #f2e8cf"],
};
export default meta;
