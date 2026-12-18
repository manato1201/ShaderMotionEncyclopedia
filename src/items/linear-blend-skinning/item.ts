/* 線形ブレンドスキニング(関節の皮膚) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "linear-blend-skinning",
  cat: "motion-blend",
  kind: "motion",
  order: 190,
  title: "線形ブレンドスキニング(関節の皮膚)",
  aka: ["Linear Blend Skinning"],
  summary: "関節付近の頂点が二つの骨に重み付きで引かれることで、肘や膝の皮膚が折れずに滑らかに曲がる。重みの塗り方で曲がりの質が決まる、キャラクター変形の基本。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["calm", "soft"],
  compare: { off: "境目で折れて潰れる", on: "関節付近が滑らかに曲がる" },
  values: ["loop 5s", "重み遷移 肘±0.55 m"],
};
export default meta;
