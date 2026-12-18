/* 被写界深度（絞りで前後のぼけを変える） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "depth-of-field-aperture",
  cat: "shader-light",
  kind: "shader",
  order: 180,
  title: "被写界深度（絞りで前後のぼけを変える）",
  aka: ["Depth of Field and Aperture"],
  summary: "花畑の列に焦点を合わせると、手前と奥の花がぼけて主役が浮き上がる。絞りを絞れば全体が鮮明になり、開ければ合焦範囲が狭くなる。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["brisk", "bold"],
  compare: { off: "全体が鮮明で主役が埋もれる", on: "焦点の列だけ鮮明で前後がぼける" },
  values: ["花の列 6 列 · 列間隔 1.05m · 奥行き 5.25m", "絞り F1.8 相当", "焦点が列を往復"],
};
export default meta;
