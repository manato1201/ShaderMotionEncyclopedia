/* FK/IK切替とブレンド — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fk-ik-blend-switch",
  cat: "constraints",
  kind: "motion",
  order: 2050,
  title: "FK/IK切替とブレンド",
  aka: ["FK IK Blending"],
  summary: "振る動作はFK、接地や掴む動作はIKと使い分け、境目を重みで滑らかにつなげる。デモでは連なりの姿勢の移り変わりを、二つの姿勢の補間の模式として見せる。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["calm", "soft"],
  compare: { off: "切替の瞬間に姿勢が跳ぶ", on: "重みで混ぜて滑らかに切替" },
  values: ["loop 10s", "count 40 · freq 7", "cycles 1 / loop · amp 0.38", "#be123c → #fda4af → #a3e635"],
};
export default meta;
