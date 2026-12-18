/* 織物の光沢(糸方向に伸びるハイライト) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "irawan-woven-cloth",
  cat: "shader-surface",
  kind: "shader",
  order: 170,
  title: "織物の光沢(糸方向に伸びるハイライト)",
  aka: ["Woven Cloth BRDF", "イラワン"],
  summary: "織物では縦糸と横糸の円柱が格子状に並ぶため、光の反射が糸方向に伸びた筋として現れる。ドレープした布地にonで異方性の光沢を付けると、揺れに合わせて筋状のハイライトが糸方向へ流れ、offの一様な艶では全体がぼんやり光るだけになる。",
  loop: 8,
  uses: ["product", "game"],
  impressions: ["immersive", "soft"],
  compare: { off: "一様な布の艶", on: "織り目に沿う光の筋" },
  values: ["loop 8s", "異方性 on 1.0 / off 0", "織り目テクスチャ反復 6×4"],
};
export default meta;
