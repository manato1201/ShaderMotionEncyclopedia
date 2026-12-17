/* 粗い屈折のBTDF — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "walter-rough-btdf",
  cat: "lighting",
  kind: "shader",
  order: 2270,
  title: "粗い屈折のBTDF",
  aka: ["Walter Rough BTDF"],
  summary: "すりガラスでは微小面ごとに屈折方向がばらつくため、向こう側の像が粗さに応じてぼける。デモでは球越しの模様が溶ける様子として見せる。",
  loop: 5,
  uses: ["product", "diagram"],
  impressions: ["immersive", "soft"],
  compare: { off: "鋭くずれる透過像", on: "粗さでぼける透過像" },
  values: ["loop 5s", "count 48 · freq 5", "cycles 3 / loop · amp 0.45", "#a7f3d0 → #38bdf8 → #1e293b"],
};
export default meta;
