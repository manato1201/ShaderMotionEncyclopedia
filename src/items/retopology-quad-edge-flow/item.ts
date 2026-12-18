/* リトポロジーの四角形エッジフロー — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "retopology-quad-edge-flow",
  cat: "shader-procedural",
  kind: "shader",
  order: 420,
  title: "リトポロジーの四角形エッジフロー",
  aka: ["Retopology Edge Flow"],
  summary: "高密度スカルプトの表面に、変形で伸びる方向と稜線に沿う四角形の流れを張り直す。関節や目の周りは同心円状のループにすると曲げても潰れにくい。",
  loop: 10,
  uses: ["ui", "diagram"],
  impressions: ["soft", "explanatory"],
  compare: { off: "流れのない三角形の網", on: "四角形の流れへ張り替える" },
  values: ["loop 10s", "quad edges 648", "三角形網の線分 780"],
};
export default meta;
