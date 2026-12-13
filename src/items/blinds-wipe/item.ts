/* ブラインドワイプ(横羽根が順に開く) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "blinds-wipe",
  cat: "reveal",
  kind: "shader",
  order: 1030,
  title: "ブラインドワイプ(横羽根が順に開く)",
  aka: ["Blinds Wipe", "羽根ワイプ", "すだれ出現"],
  summary: "画面を横向きの帯に分け、帯の順と横の順を混ぜた斜めの波面で現れさせる。帯ごとに明るさの勾配と隙間の影を入れると、ブラインドの羽根が開く質感になる。",
  loop: 6,
  uses: ["ui", "film", "product"],
  impressions: ["brisk", "calm"],
  compare: { off: "透明度で一様に出す", on: "横羽根を上から順に開く" },
  values: ["現れる 2.5s · 戻る 1.6s / 6s", "羽根 7 枚", "帯の順 0.55 · 横の順 0.45", "edge 0.08 · glow 4"],
  related: ["checker-wipe", "slice-reveal", "curtain-open-reveal"],
};
export default meta;
