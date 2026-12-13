/* ロープの揺れ(先が遅れる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rope-swing",
  cat: "physics",
  kind: "motion",
  order: 1040,
  title: "ロープの揺れ(先が遅れる)",
  aka: ["Rope Swing", "ロープ", "しなり"],
  summary: "重りを吊ったロープは、棒と違って先の方が遅れてついてくる。区間ごとに角度の位相を少しずつ遅らせると、しなりながら振れるロープの姿が閉じた式で書ける。",
  loop: 4,
  uses: ["film", "game", "diagram"],
  impressions: ["soft", "explanatory"],
  compare: { off: "棒のようにまっすぐ振れる", on: "ロープがしなって遅れる" },
  values: ["長さ 1.8 · 振れ幅 32°", "周期 4.0s", "区間の遅れ 合計 0.9 rad", "θ(s) = A·cos(ωt − 0.9·s)"],
  related: ["double-pendulum", "chain-swing-links", "mass-spring-cloth"],
};
export default meta;
