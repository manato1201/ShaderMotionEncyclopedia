/* ぼかし遷移(焦点が溶けて替わる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "blur-transition",
  cat: "transition",
  kind: "motion",
  order: 1110,
  title: "ぼかし遷移(焦点が溶けて替わる)",
  aka: ["Blur Transition", "デフォーカス遷移"],
  summary: "絵全体がぼけて輪郭を失い、最もぼけた瞬間に場面を替えて、焦点が戻るにつれて次の場面が結ぶつなぎ方。夢や記憶、視点の切り替えの合図になる。",
  loop: 10,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "カットで切り替える", on: "ぼかして入れ替え、焦点を戻す" },
  values: [
    "遷移 2.0s × 2 回 / ループ 10s",
    "ぼかし半径は最大 0.012(画面幅比)",
    "入れ替え 3.0s / 8.0s(最大のぼけ)",
    "9タップのぼかし、半径は sin(πp) に比例",
  ],
  related: ["rgb-split-transition", "cross-dissolve-scenes", "rack-focus"],
};
export default meta;
