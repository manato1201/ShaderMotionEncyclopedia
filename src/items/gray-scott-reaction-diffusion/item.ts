/* 反応拡散の斑点模様(グレイ・スコット) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gray-scott-reaction-diffusion",
  cat: "shader-procedural",
  kind: "shader",
  order: 180,
  title: "反応拡散の斑点模様(グレイ・スコット)",
  aka: ["Reaction Diffusion", "Gray-Scott"],
  summary: "2つの物質が反応しながら広がると、均一な状態から斑点が分岐・増殖してサンゴや動物の毛皮のような迷路状パターンが面を埋める。吊るした布いっぱいに実際の反応拡散計算の経過を表示し、offの均一な濃度と比べる。",
  loop: 8,
  uses: ["product", "game"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "均一な濃度のまま", on: "斑点が分岐して面を埋める" },
  values: ["loop 8s", "格子 96×96 · F 0.037 · k 0.060", "事前計算 24コマ", "初期の種 8か所"],
};
export default meta;
