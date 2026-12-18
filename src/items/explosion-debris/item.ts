/* 爆発の破片(放射と落下) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "explosion-debris",
  cat: "motion-physics",
  kind: "motion",
  order: 130,
  title: "爆発の破片(放射と落下)",
  aka: ["Explosion Debris", "破片", "デブリ"],
  summary: "爆発の破片は中心から放射状に飛び、重力で弧を描いて落ちる。初速と向きを破片ごとに決めれば、全ての破片の軌跡が放物運動の式で書ける。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["bold", "tense"],
  compare: { off: "重力なしで放射する", on: "重力で弧を描いて落ちる" },
  values: ["破片 42 個", "初速係数 1.2〜2.6（実速 約1.3〜2.7）", "g 4.9", "回転は着地で止まる"],
  related: ["projectile-motion", "crumbling-wall", "shatter-burst"]
};
export default meta;
