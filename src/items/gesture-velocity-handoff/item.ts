/* フリックの慣性スクロール — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gesture-velocity-handoff",
  cat: "motion-ui",
  kind: "motion",
  order: 190,
  title: "フリックの慣性スクロール",
  aka: ["Gesture Velocity Handoff"],
  summary: "指を速く弾いて離すと、その速度がスクロールの初速になって滑りながら減速する。離した位置に指の軌跡が残る一方でカード列は残像を引いて滑る。操作の続きに感じられるため、離した速度を受け渡すことが重要。",
  loop: 10,
  uses: ["ui"],
  impressions: ["calm", "soft"],
  compare: { off: "離すと決まった遅い速度に落ちる", on: "離した速度が初速になる" },
  values: ["loop 10s", "フリック初速 3.4/s", "摩擦係数 0.85"],
};
export default meta;
