/* クロマキーとスピル除去 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "chroma-key-spill-suppression",
  cat: "screen",
  kind: "shader",
  order: 2240,
  title: "クロマキーとスピル除去",
  aka: ["Chroma Keying"],
  summary: "均一な背景色からの距離で前景の不透明度を決め、縁に残る背景色の被りを差し引く。デモでは球の表面の勾配として、輪郭で背景色が抜ける考え方をなぞらえる。",
  loop: 8,
  uses: ["product", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "背景色がそのまま残る", on: "前景だけが切り抜かれて合成される" },
  values: ["loop 8s", "count 75 · freq 14", "cycles 4 / loop · amp 0.19", "#ff6b35 → #004e89 → #f7c548"],
};
export default meta;
