/* 誘導線で視線の順路を作る — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "leading-lines-gaze-path",
  cat: "camera",
  kind: "motion",
  order: 2020,
  title: "誘導線で視線の順路を作る",
  aka: ["Leading Lines"],
  summary: "手すりや道路の縁などの線は、視線をその方向へ運ぶ。デモでは複数の線が一点へ集まり、到達先が強調される様子として見せる。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["bold", "explanatory"],
  compare: { off: "線の向きがばらばら", on: "線が主役へ視線を運ぶ" },
  values: ["loop 5s", "count 18 · freq 5", "cycles 2 / loop · amp 0.24", "#ffd166 → #ef476f → #118ab2"],
};
export default meta;
