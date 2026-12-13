/* 白へのディップ(白転) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "dip-to-white",
  cat: "transition",
  kind: "motion",
  order: 1020,
  title: "白へのディップ(白転)",
  aka: ["Dip to White", "白転", "ホワイトアウト"],
  summary: "画面全体を白へ飛ばし、まぶしさの頂点で場面を入れ替えて戻すつなぎ方。黒への暗転が区切りなら、白転は閃光や記憶の跳躍のように、明るい側へ抜ける印象を作る。",
  loop: 10,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "カットで切り替える", on: "白へ飛ばして入れ替える" },
  values: [
    "遷移 2.0s × 2 回 / ループ 10s",
    "入れ替え 3.0s / 8.0s(白の頂点)",
    "白さ = 0.92 × sin(πp)",
    "保持なし(山の一点で入れ替え)",
  ],
  related: ["fade-to-black", "cross-dissolve-scenes", "iris-wipe"],
};
export default meta;
