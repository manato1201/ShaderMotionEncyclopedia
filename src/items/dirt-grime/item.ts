/* 汚れ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "dirt-grime",
  cat: "shader-surface",
  kind: "shader",
  order: 90,
  title: "汚れ",
  aka: ["Dirt", "Grime", "ウェザリング"],
  summary:
    "塗装した金属の上に、まだらな汚れ・上から垂れる筋・下部の黒ずみ・錆の斑点を重ねる。汚れた所ほど光沢を落とすと、新品のドラム缶が屋外に置きっぱなしの物に見えてくる。",
  loop: 6,
  uses: ["game", "film", "product"],
  impressions: ["immersive", "calm"],
  compare: { off: "塗りたてのきれいなドラム缶", on: "筋と斑点と下部の黒ずみのある汚れ" },
  values: [
    "loop 6s",
    "汚れ量 grime 1.0",
    "まだら fbm 3 オクターブ",
    "垂れ筋 縦に伸ばしたノイズ",
    "錆色は茶褐色 · 下部 30% で黒ずみ",
  ],
  related: ["baked-vertex-ao", "albedo-tint-mask"],
};
export default meta;
