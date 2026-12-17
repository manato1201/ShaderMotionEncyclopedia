/* 円充填(接する円の緩和) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "circle-packing-tangency-relaxation",
  cat: "procedural",
  kind: "shader",
  order: 2430,
  title: "円充填(接する円の緩和)",
  aka: ["Circle Packing"],
  summary: "半径にばらつきがあれば小さな円が隙間を埋め、接点の網が有機的な模様になる。デモでは接し合って隙間を埋める円として見せ、重なり合う円の集まりとの対比で原理が読めるようにする。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "重なり合う円の集まり", on: "接し合って隙間を埋める円" },
  values: ["loop 5s", "count 36 · freq 15", "cycles 1 / loop · amp 0.23", "#2a9d8f → #e9c46a → #264653"],
};
export default meta;
