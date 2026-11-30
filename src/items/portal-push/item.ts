/* 枠をくぐって別の場所へ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "portal-push",
  cat: "transition",
  kind: "motion",
  order: 20,
  title: "枠をくぐって別の場所へ",
  aka: ["Portal Transition", "門をくぐる場面転換", "どこでもドア風のつなぎ"],
  summary: "部屋の中に立つ枠の内側にだけ、別の場所を見せておく。カメラが枠をくぐると周りがその場所に入れ替わり、カットなしで場面がつながる。画素ごとに「カメラからの線が枠の開口を通ったか」で見せる場所を決める。",
  loop: 10,
  uses: ["film", "game", "ui"],
  impressions: ["dreamy", "immersive"],
  compare: { off: "くぐった瞬間にカット", on: "枠の中だけ別の場所" },
  values: ["開口 2.48 × 2.55", "CAM Z 7 → −4.5 · 0.8〜4.6s", "戻り 6.2〜9.6s", "FOV 44°", "ease inOutCubic"],
  related: ["iris-wipe", "crane-reveal", "dolly-zoom"],
};
export default meta;
