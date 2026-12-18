/* 円のマスクと拡大で現れる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "zoom-reveal-mask",
  cat: "motion-ui",
  kind: "motion",
  order: 520,
  title: "円のマスクと拡大で現れる",
  aka: ["Zoom Reveal Mask", "円形マスク出現", "ズーム出現"],
  summary: "円形のマスクを中心から広げながら、形そのものを大きい倍率から定寸へ戻す。マスクの広がりと縮小が逆向きに働くので、奥から近づいてくるような出現になる。",
  loop: 6,
  uses: ["ui", "film", "product"],
  impressions: ["immersive", "bold"],
  compare: { off: "透明度で一様に出す", on: "円のマスクで広げて出す" },
  values: ["現れる 2.5s · 戻る 1.6s / 6s", "開始の倍率 1.35", "マスク半径は進み具合に比例", "edge 0.08 · glow 4"],
  related: ["radial-wipe-mask", "scale-pop-in", "spiral-wipe"]
};
export default meta;
