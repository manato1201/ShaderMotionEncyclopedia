/* 歩幅の安全率と行き過ぎ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "raymarch-safe-step",
  cat: "sdf",
  kind: "shader",
  order: 2150,
  title: "歩幅の安全率と行き過ぎ",
  aka: ["Safe Step / Overstepping"],
  summary: "安全率を下げるほど確実になるが、歩数が増えて遅くなる。デモでは道を進む物体として、薄い形を飛び越える場合と捉える場合をなぞらえる。",
  loop: 10,
  uses: ["diagram", "product"],
  impressions: ["calm", "soft"],
  compare: { off: "距離をそのまま進んで薄部を見落とす", on: "安全率で薄部を捉える" },
  values: ["loop 10s", "count 14 · freq 3", "cycles 3 / loop · amp 0.405", "#6d597a → #b56576 → #eaac8b"],
};
export default meta;
