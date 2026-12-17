/* キューブシャドウマップ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cube-shadow-map",
  cat: "lighting",
  kind: "shader",
  order: 2420,
  title: "キューブシャドウマップ",
  aka: ["Cube Shadow Maps"],
  summary: "立方体の各面へ深度を描くことで点光源まわりの影を方向だけで参照できる。デモでは六つの面に分かれた深度の模様として見せる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "一方向だけの影", on: "六面で囲む影" },
  values: ["loop 6s", "count 20 · freq 7", "cycles 1 / loop · amp 0.22", "#cdb4db → #3a0ca3 → #ffc8dd"],
};
export default meta;
