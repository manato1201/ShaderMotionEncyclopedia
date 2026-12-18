/* ソフトボディ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "soft-body-jelly",
  cat: "motion-physics",
  kind: "motion",
  order: 340,
  title: "ソフトボディ",
  aka: ["Soft Body", "ソフトボディ", "柔体"],
  summary: "柔らかい物体は、衝突で潰れ、内部のバネが形を戻そうとして震えながら収まる。潰れた分だけ横へ広がる近似と、減衰する振動を組み合わせると、ゼリーやクッションのような質感になる。半透明のゼリーの塊が皿へ落ち、着地で大きく潰れて側面が膨らむ。落下の残像3つが過程を示す。硬い物体との違いは、形そのものが変わることにある。",
  loop: 4,
  uses: ["game", "film", "ui"],
  impressions: ["soft", "brisk"],
  compare: { off: "硬い球が跳ねる", on: "潰れて震えながら戻る" },
  values: ["loop 4s · 落下と反発 2 回", "最大の潰れ 52%", "振動 減衰 exp(−3t)", "横への広がりで体積感を近似", "跳ね高さ 0.85m", "落下の残像 3つ"],
  related: ["jelly-wobble", "squash-stretch", "bounce-decay", "spring-settle"]
};
export default meta;
