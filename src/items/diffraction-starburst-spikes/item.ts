/* 光条(スターバースト) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "diffraction-starburst-spikes",
  cat: "shader-light",
  kind: "shader",
  order: 200,
  title: "光条(スターバースト)",
  aka: ["Diffraction Starburst"],
  summary: "レンズを絞り込むほど強い光源から細い光条が放射し、本数は絞り羽根の枚数で決まる。夜景や逆光のきらめきを、丸いハロだけでは出せない鋭さで表せる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["explanatory", "dreamy"],
  compare: { off: "丸いハロだけ", on: "光条が放射する(8 本)" },
  values: ["loop 8s", "光条 8 本", "長さ 最大 1.9 m"],
};
export default meta;
