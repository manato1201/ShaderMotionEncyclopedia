/* キャラクターの呼吸待機(胸の膨らみ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "breathing-scale",
  cat: "motion-character",
  kind: "motion",
  order: 50,
  title: "キャラクターの呼吸待機(胸の膨らみ)",
  aka: ["Breathing Idle", "呼吸"],
  summary: "待機中のキャラクターは、胸だけがゆっくり膨らみ、肩がわずかに上がり、頭が小さく揺れると生きて見える。onでは胸と肩だけが動き、offの体全体の一様な拡縮では足元まで大きさが変わって風船のように見える。",
  loop: 6,
  uses: ["game", "film", "ui"],
  impressions: ["calm", "soft"],
  compare: { off: "体全体が一様に拡縮する", on: "胸が膨らみ肩が上がる" },
  values: ["loop 6s · 1呼吸", "胸 横 +10% · 肩 +0.03", "off 全身 +6.5%"],
  related: ["jelly-wobble", "squash-stretch"]
};
export default meta;
