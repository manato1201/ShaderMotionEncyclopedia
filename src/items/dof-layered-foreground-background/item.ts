/* 被写界深度の前後レイヤー分離 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "dof-layered-foreground-background",
  cat: "screen",
  kind: "shader",
  order: 2020,
  title: "被写界深度の前後レイヤー分離",
  aka: ["Layered Depth of Field"],
  summary: "手前のぼけた物体と奥の背景を分けて処理すると、境界で色が混ざらず自然な前後関係になる。デモでは部品が層状に組み上がる様子として、前後の分離合成をなぞらえる。",
  loop: 5,
  uses: ["game", "product"],
  impressions: ["explanatory", "dreamy"],
  compare: { off: "一括でぼかして境界が滲む", on: "層ごとにぼかして合成する" },
  values: ["loop 5s", "count 29 · freq 8", "cycles 2 / loop · amp 0.25", "#0f4c5c → #2a9d8f → #e9c46a"],
};
export default meta;
