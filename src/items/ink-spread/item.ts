/* インクが広がって現れる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ink-spread",
  cat: "shader-sf",
  kind: "shader",
  order: 160,
  title: "インクが広がって現れる",
  aka: ["Ink Spread", "にじみ出現"],
  summary: "種の点からの距離にノイズを足した値へしきい値を当て、インクがにじむように縁を乱しながら広がって形が現れる。距離だけの円形の広がりと比べると、にじみの不規則さがよく分かる。",
  loop: 6,
  uses: ["ui", "film", "product"],
  impressions: ["dreamy", "soft"],
  compare: { off: "円形に出る", on: "ノイズで縁が乱れて広がる" },
  values: [
    "progress 0 → 1 → 0 / 6s",
    "広がる 2.4s · 戻る 1.8s",
    "noise amp 0.35",
    "fBm 4 オクターブ · scale 3.0",
    "wet edge 0.07",
  ],
  related: ["dissolve", "burn-edge"]
};
export default meta;
