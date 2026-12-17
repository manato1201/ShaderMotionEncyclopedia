/* 距離場による柔らかい影 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-soft-shadow",
  cat: "lighting",
  kind: "shader",
  order: 2450,
  title: "距離場による柔らかい影",
  aka: ["Signed Distance Field Soft Shadows"],
  summary: "レイが遮蔽物にどれだけ近づいたかを距離と進んだ距離の比で測ると、半影の柔らかさを近似できる。デモでは物体の脇を通る線の近さで影が薄くなる様子として見せる。",
  loop: 4,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "tense"],
  compare: { off: "当たるか外れるかの影", on: "近さで薄まる半影" },
  values: ["loop 4s", "count 41 · freq 8", "cycles 4 / loop · amp 0.43", "#f72585 → #4361ee → #4cc9f0"],
};
export default meta;
