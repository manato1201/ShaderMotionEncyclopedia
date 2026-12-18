/* タイムリバース — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";
const meta: ItemMeta = {
  id: "time-reverse",
  cat: "motion-special",
  kind: "motion",
  order: 230,
  title: "タイムリバース",
  aka: ["Time Reverse", "時間逆行", "巻き戻し"],
  summary: "崩れた物が元通りに組み上がる時間の逆行。場面の時刻を進めてから逆向きに再生すると、左に散らばった破片が弧を描いて右のゴースト塔へ吸い寄せられ、塔が立ち直る。逆行の区間では動きの向きだけが反転し、速さの緩急も裏返る。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["dreamy", "bold"],
  compare: { off: "崩れたまま止まって瞬時に戻る", on: "崩壊が逆再生で組み上がる" },
  values: ["loop 8s", "順行3s→停止1s→逆行3s→停止1s", "ブロック 12個", "場面時刻 s 0→1→0"],
  related: ["reverse-playback-asymmetry", "explosion-debris"],
};
export default meta;
