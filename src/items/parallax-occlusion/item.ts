/* 視差遮蔽(へこみの奥行き) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "parallax-occlusion",
  cat: "shader-light",
  kind: "shader",
  order: 430,
  title: "視差遮蔽(へこみの奥行き)",
  aka: ["Parallax Occlusion Mapping", "POM", "視差マッピング", "石畳の凹凸"],
  summary: "平らな板のまま、画素ごとに視線を板の中へ伸ばして高さの図と交わる所を段で探し、その位置の色と法線を使う。斜めから見ると手前の石が奥の目地を隠し、本当に掘れているように見える。",
  loop: 8,
  uses: ["game", "product"],
  impressions: ["immersive", "calm"],
  compare: { off: "法線だけ", on: "視線に沿ってずらす" },
  values: ["depth 0.04 m", "steps 24 + 補間", "石 6 × 6(段ごとに半分ずらす)", "orbit ±34° / 8s"],
  related: ["triplanar-mapping", "matcap-lookup", "voronoi-cells"]
};
export default meta;
