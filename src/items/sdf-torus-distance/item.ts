/* トーラスの距離関数 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-torus-distance",
  cat: "sdf",
  kind: "shader",
  order: 2040,
  title: "トーラスの距離関数",
  aka: ["Torus SDF"],
  summary: "三次元の距離が、回転対称性を使って二次元の円の距離へ帰着する。デモでは断面の円と回転した輪を対応させて模式的に見せる。",
  loop: 8,
  uses: ["ui", "product"],
  impressions: ["bold", "brisk"],
  compare: { off: "三次元で直接測る", on: "断面の円へ帰着させる" },
  values: ["loop 8s", "count 33 · freq 12", "cycles 4 / loop · amp 0.315", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
