/* ロンメル・ゼーリガーの拡散 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "lommel-seeliger-diffuse",
  cat: "lighting",
  kind: "shader",
  order: 2100,
  title: "ロンメル・ゼーリガーの拡散",
  aka: ["Lommel-Seeliger Law"],
  summary: "薄く散乱する層では、入射と出射の経路長で反射が決まり、円盤の縁まで明るさが保たれる。デモでは球が平らな円盤のように均一に明るく見せる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["bold", "tense"],
  compare: { off: "中心が明るく縁が暗い球", on: "縁まで均一に明るい円盤" },
  values: ["loop 8s", "count 36 · freq 8", "cycles 1 / loop · amp 0.25", "#fbbf24 → #f472b6 → #312e81"],
};
export default meta;
