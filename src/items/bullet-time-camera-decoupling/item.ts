/* バレットタイム(止まった瞬間をカメラが巡る) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "bullet-time-camera-decoupling",
  cat: "motion-special",
  kind: "motion",
  order: 10,
  title: "バレットタイム(止まった瞬間をカメラが巡る)",
  aka: ["Bullet Time"],
  summary: "被写体の時間だけを止め、カメラだけを動かす演出。跳躍の頂点や散らばる破片のような一瞬を、周囲から観察できる。",
  loop: 5,
  uses: ["ui", "diagram"],
  impressions: ["calm", "soft"],
  compare: { off: "被写体も通常時間で動く", on: "被写体は止まり視点だけ巡る" },
  values: ["loop 5s", "被写体 0x", "カメラ 1周/loop"],
};
export default meta;
