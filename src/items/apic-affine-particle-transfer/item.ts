/* APICのアフィン転送 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "apic-affine-particle-transfer",
  cat: "flow",
  kind: "shader",
  order: 2060,
  title: "APICのアフィン転送",
  aka: ["APIC Affine Transfer"],
  summary: "APICは粒子に局所的な速度勾配の行列を持たせ、回転成分を転送に含めることでFLIPのノイズを抑えながら渦を残す。デモでは回る塊が崩れず回り続ける様子として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "回転成分が転送で失われる", on: "回転まで運ばれ渦が保たれる" },
  values: ["loop 4s", "count 51 · freq 4", "cycles 2 / loop · amp 0.405", "#2b2d42 → #8d99ae → #edf2f4"],
};
export default meta;
