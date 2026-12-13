/* 積み木の崩れ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "stack-collapse",
  cat: "physics",
  kind: "motion",
  order: 130,
  title: "積み木の崩れ(上から順に倒れる)",
  aka: ["Stack Collapse", "積み木崩し", "崩落"],
  summary:
    "少しずつずらして積んだ積み木を横から押し、上から順に倒れて床へ散らばる様子を、開始時刻のずれと終了姿勢の個体差だけで作る。最後は逆再生で積み直して循環する。",
  loop: 6,
  uses: ["game", "film", "diagram"],
  impressions: ["bold", "tense"],
  compare: { off: "立っている", on: "押すと上から崩れる" },
  values: [
    "積み木 6個 · 0.72×0.36×0.72",
    "押す 1.2-1.8s · 崩れる 1.8-4.2s",
    "倒れ始め 0.28sずらし(上から)",
    "終了回転 82-100° · 倒れる弧 0.05-0.15",
    "静止 4.2-4.6s · 逆再生 4.6-6.0s",
  ],
  related: ["domino-chain", "shatter-burst", "bounce-energy"],
};
export default meta;
