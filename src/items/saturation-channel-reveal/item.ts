/* 彩度チャンネルだけを先行・遅行させる出現 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "saturation-channel-reveal",
  cat: "reveal",
  kind: "shader",
  order: 2250,
  title: "彩度チャンネルだけを先行・遅行させる出現",
  aka: ["Saturation Channel Reveal"],
  summary: "彩度が先に上がると色の手がかりで主題が先に見つかり、遅れると形の読みが先に成立する。チャンネルごとに時刻をずらすことで、読みの順序を分解できる。デモでは灰色の形に色だけが後から満ちる様子と、その逆の様子として見せる。",
  loop: 10,
  uses: ["ui", "game"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "色と形が同時に来る形", on: "色と形の時刻がずれる形" },
  values: ["loop 10s", "count 48 · freq 5", "cycles 1 / loop · amp 0.33", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
