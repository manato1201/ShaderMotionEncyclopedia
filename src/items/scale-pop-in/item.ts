/* 弾んで大きくなる出現(行き過ぎつき) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "scale-pop-in",
  cat: "motion-ui",
  kind: "motion",
  order: 370,
  title: "弾んで大きくなる出現(行き過ぎつき)",
  aka: ["Scale Pop In", "ポップイン", "弾む出現"],
  summary: "小さく縮んだ形を、行き過ぎてから定位置の大きさへ戻る倍率で現れさせる。頂点シェーダーで中心から拡縮し、遅延をずらすと、物が次々に弾けて出る並びになる。",
  loop: 6,
  uses: ["ui", "game", "product"],
  impressions: ["brisk", "bold"],
  compare: { off: "透明度で一様に出す", on: "行き過ぎつきで弾んで出る" },
  values: ["現れる 2.5s · 戻る 1.6s / 6s", "行き過ぎ係数 1.7(最大約 1.10 倍)", "1 つ進み 0.35 · 遅延 0.15 ずつ", "倍率は easeOutBack"],
  related: ["mosaic-assemble", "particle-assemble", "zoom-reveal-mask"]
};
export default meta;
