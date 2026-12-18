/* カメラの遅延追従 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "camera-lag",
  cat: "motion-camera",
  kind: "motion",
  order: 20,
  title: "カメラの遅延追従",
  aka: ["Camera Lag", "遅延追従", "カメラの遅れ"],
  summary:
    "被写体の動きにカメラが少し遅れて付いていく追従。被写体が画面の中で先行して動き、カメラが後から追いつくので、剛体のように張り付いた追従より自然で、速さも伝わる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["immersive", "calm"],
  compare: { off: "被写体に張り付く剛体の追従", on: "少し遅れて追いつく柔らかい追従" },
  values: [
    "loop 8s",
    "被写体の往復 振幅 2.6 m · 周期 8s",
    "遅れ 位相 0.55 rad(約 0.7s)",
    "追従の振幅比 0.82",
    "最大のずれ 約 1.36 m",
  ],
  related: ["tracking-follow"],
};
export default meta;
