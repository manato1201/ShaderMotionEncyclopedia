/* アシュキミン・シャーリーのBRDF — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ashikhmin-shirley-brdf",
  cat: "lighting",
  kind: "shader",
  order: 2120,
  title: "アシュキミン・シャーリーのBRDF",
  aka: ["Ashikhmin-Shirley BRDF"],
  summary: "鏡面の山の形と拡散の配分を、入射エネルギーを超えないよう設計したモデルである。デモでは伸びたハイライトと下地の釣り合いとして見せる。",
  loop: 10,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "保存則を破る明るさ", on: "釣り合った鏡面と拡散" },
  values: ["loop 10s", "count 16 · freq 10", "cycles 2 / loop · amp 0.2", "#fca5a5 → #fde68a → #14532d"],
};
export default meta;
