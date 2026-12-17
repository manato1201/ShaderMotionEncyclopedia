/* 逆再生(時間の向きを反転する) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "reverse-playback-asymmetry",
  cat: "interpolation",
  kind: "motion",
  order: 2330,
  title: "逆再生(時間の向きを反転する)",
  aka: ["Reverse Playback"],
  summary: "逆再生では落下が上昇に、拡散が収束に変わり、因果の向きが逆転して見える。デモでは円形の道を辿る要素として、軌跡を逆向きに読む考え方を見せる。",
  loop: 8,
  uses: ["ui", "diagram"],
  impressions: ["calm", "soft"],
  compare: { off: "始まりから終わりへ進む", on: "終わりから始まりへ戻る" },
  values: ["loop 8s", "count 37 · freq 12", "cycles 4 / loop · amp 0.33", "#2a9d8f → #e9c46a → #e76f51"],
};
export default meta;
