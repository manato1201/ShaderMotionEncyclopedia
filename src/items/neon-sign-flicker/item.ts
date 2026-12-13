/* ネオン管のちらつき(点滅の不調) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "neon-sign-flicker",
  cat: "lightmove",
  kind: "motion",
  order: 1020,
  title: "ネオン管のちらつき(点滅の不調)",
  aka: ["Neon Flicker", "看板の明滅"],
  summary: "ネオン管の看板が、短い消灯と再点灯を繰り返しながら光る。最大で 92% まで落ちる瞬間と、かすかに震える明るさの差が、古い看板の不調らしさを作る。規則的な点滅ではなく、決めた時刻の表で不規則に見せる。",
  loop: 6,
  uses: ["film", "game", "ui"],
  impressions: ["tense", "dreamy"],
  compare: { off: "安定して点灯", on: "ちらついて点滅" },
  values: ["ループ 6s · 消灯 4 回", "消灯は 0.12〜0.18s", "震え ±6% · 13Hz", "管の発光 3.2"],
  related: ["strobe-pulse", "glow-pulse-light", "practical-lamp-dim"],
};
export default meta;
