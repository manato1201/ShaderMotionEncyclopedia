/* スクリーンスペース表面下散乱 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "screen-space-subsurface-scattering",
  cat: "screen",
  kind: "shader",
  order: 2250,
  title: "スクリーンスペース表面下散乱",
  aka: ["Screen Space Subsurface Scattering"],
  summary: "光が皮膚の中で散ってから出てくるため、明暗の境目が色ごとに違う幅で滲む。デモでは球の表面の勾配として、明暗境界が柔らかく滲む考え方をなぞらえる。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "明暗の境目が硬い", on: "境目が色づいて柔らかく滲む" },
  values: ["loop 10s", "count 88 · freq 6", "cycles 1 / loop · amp 0.26", "#5f0f40 → #fb8b24 → #e36414"],
};
export default meta;
