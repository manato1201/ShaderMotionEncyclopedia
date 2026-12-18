/* 魚眼レンズ(180° 近い視野と丸い歪み) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fisheye-lens",
  cat: "shader-post",
  kind: "shader",
  order: 180,
  title: "魚眼レンズ(180° 近い視野と丸い歪み)",
  aka: ["Fisheye Lens", "魚眼"],
  summary: "180° 近い視野を一枚に収める代わりに、直線が画面の端で丸く曲がるレンズ。中心の被写体は大きく、周囲の空間は球面のように包み込む。デモは画角 112° の近似で、丸い歪み自体は GLSL 版で実装する。",
  loop: 8,
  uses: ["film", "game", "product"],
  impressions: ["bold", "dreamy"],
  compare: { off: "標準レンズ(FOV 42°)", on: "魚眼に近い広角(FOV 112°)" },
  values: ["FOV 70° → 112°", "前後 z 2.6 → 1.55", "off FOV 42° · z 4.6", "歪み係数 0.20(GLSL)"],
  related: ["wide-angle-distortion", "telephoto-compression", "pov-shot", "dolly-zoom"]
};
export default meta;
