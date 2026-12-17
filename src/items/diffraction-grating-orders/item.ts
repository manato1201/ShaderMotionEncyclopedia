/* 回折格子の次数と分光 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "diffraction-grating-orders",
  cat: "optics",
  kind: "shader",
  order: 2090,
  title: "回折格子の次数と分光",
  aka: ["Diffraction Grating"],
  summary: "細かい溝の周期構造は波長ごとに回折角が違うため、白い光を次数ごとのスペクトルに分ける。デモでは板から色の帯が扇状に広がる様子として見せる。",
  loop: 6,
  uses: ["product", "diagram"],
  impressions: ["immersive", "soft"],
  compare: { off: "分かれない白い光", on: "次数ごとに分かれる色" },
  values: ["loop 6s", "count 24 · freq 6", "cycles 2 / loop · amp 0.35", "#a7f3d0 → #38bdf8 → #1e293b"],
};
export default meta;
