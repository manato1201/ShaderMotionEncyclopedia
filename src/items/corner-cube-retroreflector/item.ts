/* コーナーキューブの再帰反射 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "corner-cube-retroreflector",
  cat: "optics",
  kind: "shader",
  order: 2280,
  title: "コーナーキューブの再帰反射",
  aka: ["Corner Cube Retroreflector"],
  summary: "三つの直交面で順に反射すると、光は来た方向へ平行に戻るため、反射材や測距に使われる。デモでは光線が元の向きへ折り返す様子として見せる。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["bold", "tense"],
  compare: { off: "あらゆる方向へ散る反射", on: "入射方向へ戻る反射" },
  values: ["loop 10s", "count 16 · freq 10", "cycles 2 / loop · amp 0.2", "#fbbf24 → #f472b6 → #312e81"],
};
export default meta;
