/* 鎖の揺れ(輪ごとの遅れ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "chain-swing-links",
  cat: "physics",
  kind: "motion",
  order: 1140,
  title: "鎖の揺れ(輪ごとの遅れ)",
  aka: ["Chain Swing", "鎖", "チェーン"],
  summary: "鎖は輪ごとに角度が少しずつ遅れて揺れる。遅れが輪の数だけ積み重なると、鎖全体に波が走り、棒やロープとは違ううねりが生まれる。",
  loop: 5,
  uses: ["film", "game", "diagram"],
  impressions: ["soft", "dreamy"],
  compare: { off: "棒のように一体で振れる", on: "輪ごとに遅れてうねる" },
  values: ["輪 14 個 · 長さ 1.68", "振れ幅 28°", "輪ごとの遅れ 0.22 rad", "先端の遅れ 合計 2.86 rad"],
  related: ["rope-swing", "double-pendulum", "mass-spring-cloth"],
};
export default meta;
