/* 細い格子でも崩れない硬い影(シャドウレイ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ray-traced-shadow-rays",
  cat: "shader-light",
  kind: "shader",
  order: 520,
  title: "細い格子でも崩れない硬い影(シャドウレイ)",
  aka: ["Ray-Traced Shadow Rays"],
  summary: "光源への直線が遮蔽物に当たるかを直接調べる影。細い格子や遠くの物でも影の縁が硬く正確に出る。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "遮蔽を調べず影が消える", on: "細い格子でも硬い影" },
  values: ["loop 6s", "格子9x5本", "地面と人形に影"],
};
export default meta;
