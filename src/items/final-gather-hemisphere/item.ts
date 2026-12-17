/* ファイナルギャザー — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "final-gather-hemisphere",
  cat: "lighting",
  kind: "shader",
  order: 2680,
  title: "ファイナルギャザー",
  aka: ["Final Gathering"],
  summary: "着色点で半球積分を直接行えば、遮蔽と色移りをその場で正確に評価できる。デモでは半球へ散る線の先の明るさが平均される様子として見せる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "間接光を集めない", on: "半球から集める間接光" },
  values: ["loop 6s", "count 88 · freq 9", "cycles 2 / loop · amp 0.41", "#cdb4db → #3a0ca3 → #ffc8dd"],
};
export default meta;
