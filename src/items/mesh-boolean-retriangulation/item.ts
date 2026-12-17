/* メッシュブーリアンと再三角形化 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "mesh-boolean-retriangulation",
  cat: "geometryproc",
  kind: "shader",
  order: 2290,
  title: "メッシュブーリアンと再三角形化",
  aka: ["Mesh Boolean"],
  summary: "二つの立体の面同士の交線を求め、交線に沿って面を割り直して内外判定で必要な部分だけ残す。デモでは二つの立体が交わり、交線に沿って面が割れて合体・くり抜きが起きる様子として見せる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["bold", "tense"],
  compare: { off: "交わったままの二つの立体", on: "交線で割って合成した立体" },
  values: ["loop 8s", "count 52 · freq 3", "cycles 1 / loop · amp 0.38", "#118ab2 → #073b4c → #ffd166"],
};
export default meta;
