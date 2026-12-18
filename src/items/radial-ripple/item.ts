/* 中心から広がる波紋 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "radial-ripple",
  cat: "motion-basic",
  kind: "motion",
  order: 200,
  title: "中心から広がる波紋",
  aka: ["Radial Ripple", "波紋", "距離で遅らせる", "Stagger by Distance"],
  summary: "並べた物の動きを、中心からの距離に比例して遅らせ、離れるほど小さくする。同じ上下動でも、遅れと減衰を足すだけで中心から外へ広がる波に見え、どこが起点かが一目で分かる。",
  loop: 4.8,
  uses: ["ui", "game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "一斉に上下", on: "距離で遅れて減衰する" },
  values: [
    "h = A · e^(−r/D) · sin(2π(t/T − r/λ))",
    "A 0.35 · λ 2.4 · T 1.6s · D 3",
    "17 × 17 本 · 間隔 0.36",
    "InstancedMesh 1 回の描画",
  ],
  related: ["pendulum-wave", "domino-chain", "spring-settle", "vertex-wave-flag"]
};
export default meta;
