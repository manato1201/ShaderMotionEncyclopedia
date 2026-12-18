/* 接地固定(フットロック) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "foot-contact-locking",
  cat: "motion-character",
  kind: "motion",
  order: 110,
  title: "接地固定(フットロック)",
  aka: ["Foot Contact Locking"],
  summary: "歩行で地面に着いた足は、その場に固定されて体だけが進む。この固定が崩れると足が滑って見え、体重が乗っている感覚が消える。IKで接地位置を固定するのが定石。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["soft", "explanatory"],
  compare: { off: "足がベルトの上で滑る", on: "接地した足はベルトと一緒に流れる" },
  values: ["loop 4s", "ベルト 0.73 m/s", "歩幅 0.85 m"],
};
export default meta;
