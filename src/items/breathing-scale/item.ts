/* 呼吸の拡縮 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "breathing-scale",
  cat: "deform",
  kind: "shader",
  order: 1050,
  title: "呼吸の拡縮",
  aka: ["Breathing Scale", "呼吸", "膨らみ"],
  summary: "球の横方向だけをゆっくり膨らませ、縦はわずかしか動かさない呼吸の変形。全体を一様に大きくするより、胸が膨らむような生き物の気配が出て、待機モーションの土台になる。",
  loop: 6,
  uses: ["game", "film", "ui"],
  impressions: ["calm", "soft"],
  compare: { off: "全体を一様に拡縮", on: "横だけ膨らむ呼吸" },
  values: ["横 1 + 0.10a · 縦 1 + 0.03a", "a は 6s で 0→1→0(余弦)", "赤道の帯が横の膨らみを示す", "球 半径 0.85"],
  related: ["jelly-wobble", "balloon-pinch", "squash-stretch"],
};
export default meta;
