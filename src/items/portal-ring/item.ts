/* ポータル — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "portal-ring",
  cat: "shader-sf",
  kind: "shader",
  order: 270,
  title: "ポータル",
  aka: ["Portal", "ポータル", "転移門"],
  summary: "光る輪の内側に渦巻くエネルギーの膜を張ると、向こう側へ抜けられそうな門に見える。極座標で角度を回しながら半径方向へ流すと、吸い込まれる渦になる。輪の縁の明るさと粒子の放出で、開いている感じを強める。",
  loop: 6,
  uses: ["game", "film", "ui"],
  impressions: ["immersive", "bold", "dreamy"],
  compare: { off: "石の輪だけ、向こうが見える", on: "渦巻く膜が開き、光が漏れる" },
  values: ["loop 6s", "渦の回転 6s で 2 回転", "膜の半径 0.92m", "粒子の発光 2.2", "渦の巻きは中心ほど強い"],
  related: ["portal-push", "hologram-scan", "dissolve"]
};
export default meta;
