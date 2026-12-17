/* 横方向の色収差 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "lateral-chromatic-aberration",
  cat: "screen",
  kind: "shader",
  order: 2060,
  title: "横方向の色収差",
  aka: ["Lateral Chromatic Aberration"],
  summary: "レンズの倍率が波長で違うと、画面端ほど色の像が放射方向に離れていく。デモでは同心円の板として、半径に比例して色が離れる考え方をなぞらえる。",
  loop: 4,
  uses: ["game", "product"],
  impressions: ["explanatory", "dreamy"],
  compare: { off: "色が重なって白く見える", on: "端ほど色が放射方向に離れる" },
  values: ["loop 4s", "count 81 · freq 15", "cycles 2 / loop · amp 0.53", "#073b4c → #118ab2 → #ffd166"],
};
export default meta;
