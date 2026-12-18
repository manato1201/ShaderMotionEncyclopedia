/* 倒れるモーション — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "death-fall",
  cat: "motion-character",
  kind: "motion",
  order: 80,
  title: "倒れるモーション",
  aka: ["Death Fall", "ダウン", "倒れる"],
  summary: "打撃を受けて力を失い、加速しながら倒れて地面で小さく跳ねる動き。倒れる速さがだんだん増すことと、着地後の余韻が、命の尽きた感じを作る。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["tense", "bold"],
  compare: { off: "瞬間に倒れた姿へ切替", on: "加速して倒れ、着地で跳ねる" },
  values: ["loop 6s", "倒れる角度 88°", "落下 0.9s・加速", "着地後に減衰する跳ね", "起き上がってループ"],
  related: ["ragdoll-joint-limits", "hit-stop-freeze-impact", "landing-impact-absorption"]
};
export default meta;
