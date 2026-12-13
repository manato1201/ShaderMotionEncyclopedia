/* 両開きの扉が開いて現れる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "door-open-reveal",
  cat: "reveal",
  kind: "shader",
  order: 1090,
  title: "両開きの扉が開いて現れる",
  aka: ["Door Open Reveal", "観音開き", "扉の出現"],
  summary: "左右の扉を蝶番の軸で回して開き、奥の主役を現れさせる。扉の面には溝の模様をシェーダーで刻み、継ぎ目の光は開くにつれて弱めると、閉じた状態の密閉感が出る。",
  loop: 6,
  uses: ["film", "game", "product"],
  impressions: ["bold", "tense"],
  compare: { off: "扉を透明にして消す", on: "両開きの扉を開く" },
  values: ["開く 2.5s · 閉じる 1.6s / 6s", "開き角 106°", "溝の深さ 0.45", "継ぎ目の明るさ 1.8"],
  related: ["curtain-open-reveal", "clip-plane-reveal", "blinds-wipe"],
};
export default meta;
