/* リトポロジーの四角形エッジフロー — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "retopology-quad-edge-flow",
  cat: "geometryproc",
  kind: "shader",
  order: 2100,
  title: "リトポロジーの四角形エッジフロー",
  aka: ["Retopology Edge Flow"],
  summary: "高密度スカルプトの表面に、変形で伸びる方向と稜線に沿う四角形の流れを新しく張り直す。デモでは乱れた三角形の上へ、関節の曲がる方向に沿った四角形の帯が流れていく様子として見せる。",
  loop: 10,
  uses: ["ui", "diagram"],
  impressions: ["soft", "explanatory"],
  compare: { off: "流れのない三角形の網", on: "変形方向に沿う四角形の流れ" },
  values: ["loop 10s", "count 79 · freq 12", "cycles 2 / loop · amp 0.23", "#4361ee → #b8f1cc → #f72585"],
};
export default meta;
