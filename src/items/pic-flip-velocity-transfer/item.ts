/* PICとFLIPの速度転送 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pic-flip-velocity-transfer",
  cat: "flow",
  kind: "shader",
  order: 2050,
  title: "PICとFLIPの速度転送",
  aka: ["PIC/FLIP Transfer"],
  summary: "PICは格子速度で粒子速度を置き換えるため安定だが鈍く、FLIPは格子の変化分だけを加えるため細部が残る。デモでは渦の残り方の違いとして見せる。",
  loop: 10,
  uses: ["diagram", "ui"],
  impressions: ["dreamy", "soft"],
  compare: { off: "転送が鈍く渦がすぐ消える", on: "差分転送で渦の細部が残る" },
  values: ["loop 10s", "count 44 · freq 15", "cycles 1 / loop · amp 0.36", "#1d3557 → #457b9d → #f1faee"],
};
export default meta;
