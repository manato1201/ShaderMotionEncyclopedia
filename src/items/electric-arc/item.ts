/* 電撃アーク — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "electric-arc",
  cat: "shader-sf",
  kind: "shader",
  order: 70,
  title: "電撃アーク",
  aka: ["Electric Arc", "放電", "アーク放電"],
  summary:
    "2 つの電極の間を、折れ曲がった細い光の線が高速で形を変えながらつなぐ。中点変位で作った折れ線を毎フレームではなく 1/12 秒ごとに引き直すと、目に残る放電のちらつきになる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["tense", "bold"],
  compare: { off: "放電していない電極だけ", on: "折れ曲がって明滅する放電の線" },
  values: [
    "loop 4s",
    "引き直し 12 回/s",
    "折れ点 25 · 枝 2 本",
    "変位の振幅 0.34 m",
    "芯 #ffffff + 外側 #9a8cff",
  ],
  related: ["lightning-flash", "particle-sparks"],
};
export default meta;
