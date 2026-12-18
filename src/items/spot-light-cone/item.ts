/* スポットライトの円錐(内角と外角) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spot-light-cone",
  cat: "shader-light",
  kind: "shader",
  order: 580,
  title: "スポットライトの円錐(内角と外角)",
  aka: ["Spotlight", "円錐光", "ペナンブラ"],
  summary: "光源から目標への向きと、画素への向きの角度で明るさを絞り、円錐の内側だけを照らす。内角と外角の間で滑らかに落とすと、縁の柔らかい光の円ができる。",
  loop: 8,
  uses: ["film", "game", "product"],
  impressions: ["tense", "immersive"],
  compare: { off: "円錐なし(点光源)", on: "内角 18°・外角 32° の円錐" },
  values: ["内角 18° · 外角 32°", "intensity 5.0", "cone = smoothstep(cos外, cos内, cosθ)", "光源 左右 ±0.8 / 8s"],
  related: ["point-light-falloff", "area-light-softbox", "spot-sweep"]
};
export default meta;
