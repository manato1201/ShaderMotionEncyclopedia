/* ブレンドツリー — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";
const meta: ItemMeta = {
  id: "blend-tree",
  cat: "motion-blend",
  kind: "motion",
  order: 70,
  title: "ブレンドツリー",
  aka: ["Blend Tree", "ブレンドスペース", "速度ブレンド"],
  summary: "速度のような1つのパラメータで、待機・歩き・走りのアニメーションを重みで混ぜる仕組み。速度が上がるにつれて歩幅と腕振りと前傾が連続的に増えるので、切り替えの跳びがない移動になる。",
  loop: 8,
  uses: ["game"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "速度の境目で動作が跳ぶ", on: "速度で重みを混ぜて滑らかに移る" },
  values: ["loop 8s", "速度 0→6→0 m/s", "重み 待機/歩き/走り", "歩幅 最大52°"],
  related: ["fk-ik-blend-switch", "walk-cycle-bob"],
};
export default meta;
