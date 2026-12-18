/* 歩行の腕振りと体幹の反回旋 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "arm-swing-counter-rotation",
  cat: "motion-character",
  kind: "motion",
  order: 10,
  title: "歩行の腕振りと体幹の反回旋",
  aka: ["Arm Swing and Counter-Rotation"],
  summary: "歩行では反対側の腕と脚が前に出て、肩と骨盤が逆に回ることで脚の回転の反動を消す。デモはベルト上をその場歩行するマネキンで、同側同時の歩きと比べる。",
  loop: 10,
  uses: ["film", "ui"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "同側の腕と脚が同時に出る", on: "反対側の腕と脚が前に出る" },
  values: ["loop 10s", "歩調 96 歩/分 · 16 歩 / loop", "肩と骨盤は逆回旋"],
};
export default meta;
