/* ドメインの伸長 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-elongation",
  cat: "sdf",
  kind: "shader",
  order: 2200,
  title: "ドメインの伸長",
  aka: ["SDF Elongation"],
  summary: "端部の形はそのままで、胴部だけが長くなる。デモでは部品が組み上がる様子として、端部を保って胴部だけ伸びる考え方をなぞらえる。",
  loop: 4,
  uses: ["diagram", "product"],
  impressions: ["calm", "soft"],
  compare: { off: "形全体を拡大して伸ばす", on: "端部を保って胴部だけ伸ばす" },
  values: ["loop 4s", "count 56 · freq 7", "cycles 1 / loop · amp 0.27", "#0b3954 → #087e8b → #bfd7ea"],
};
export default meta;
