/* 運動視差の速度場(角速度と距離) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "motion-parallax-velocity-field",
  cat: "depth",
  kind: "motion",
  order: 2070,
  title: "運動視差の速度場(角速度と距離)",
  aka: ["Motion Parallax Velocity Field"],
  summary: "近い物ほど速く流れ、遠い物ほどゆっくり流れるため、速度の分布そのものが距離の地図になる。注視点を固定すると手前と奥で流れる向きが逆転する。デモでは距離ごとに速さの違う流れの場と、注視点での向きの反転として見せる。",
  loop: 5,
  uses: ["film", "product"],
  impressions: ["brisk", "bold"],
  compare: { off: "一様な速さの流れ", on: "距離で速さが変わる流れ" },
  values: ["loop 5s", "count 48 · freq 7", "cycles 3 / loop · amp 0.42", "#3a86ff → #8338ec → #ffbe0b"],
};
export default meta;
