/* 幕が左右に開いて現れる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "curtain-open-reveal",
  cat: "reveal",
  kind: "shader",
  order: 1080,
  title: "幕が左右に開いて現れる",
  aka: ["Curtain Open", "幕開け", "カーテン出現"],
  summary: "ひだのある 2 枚の幕を左右へ寄せながら幅を縮め、後ろの主役を現れさせる。ひだは頂点の波と縦縞の濃淡で作り、開くにつれて波を浅くすると布が集まる感じが出る。",
  loop: 6,
  uses: ["film", "product", "ui"],
  impressions: ["bold", "dreamy"],
  compare: { off: "幕を透明にして消す", on: "幕を左右に開く" },
  values: ["開く 2.5s · 閉じる 1.6s / 6s", "ひだの細かさ 26", "寄せ幅 0.82 · 幅は 0.55 倍へ", "継ぎ目の明るさ 1.6"],
  related: ["door-open-reveal", "blinds-wipe", "height-fade-in"],
};
export default meta;
