/* 稲光の閃光(短い二重の発光) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "lightning-flash",
  cat: "shader-weather",
  kind: "shader",
  order: 170,
  title: "稲光の閃光(短い二重の発光)",
  aka: ["Lightning Flash", "雷光"],
  summary: "暗い舞台が、稲光の瞬間だけ青白く照らされて影が硬く出る。1 回の閃光の中に小さな明滅を重ねると、雷らしい「バリッ」という光り方になる。雨の筋を添えると、暗い間も時間の流れが読める。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["tense", "bold"],
  compare: { off: "月明かりで一定", on: "稲光が閃く" },
  values: ["ループ 6s · 閃光 3 回", "減衰 exp(-8·Δt)", "副閃光 +0.09s · 55%", "雨 240 本"],
  related: ["strobe-pulse", "neon-sign-flicker", "backlight-rise"]
};
export default meta;
