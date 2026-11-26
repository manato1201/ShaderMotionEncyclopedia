/* 視点(カメラ視点 / 舞台裏 / 並べる)と比較(off / on / 左右)の切り替え。状態はビューアが持ち、ここは表示だけ。 */
import { segmented } from "../ui/dom";
import type { CompareMode, ViewMode } from "./Viewer";

export type ViewState = { view: ViewMode; compare: CompareMode };

export function viewControls(
  state: ViewState,
  labels: { off: string; on: string },
  onView: (v: ViewMode) => void,
  onCompare: (c: CompareMode) => void,
): { view: ReturnType<typeof segmented<ViewMode>>; compare: ReturnType<typeof segmented<CompareMode>> } {
  const view = segmented<ViewMode>(
    "視点",
    [
      { id: "camera", label: "カメラ視点", title: "撮影カメラから見る" },
      { id: "backstage", label: "舞台裏", title: "カメラの外から見る(B)" },
      { id: "side", label: "並べる", title: "カメラ視点と舞台裏を並べる" },
    ],
    state.view,
    onView,
  );
  const compare = segmented<CompareMode>(
    "比較",
    [
      { id: "off", label: labels.off, title: "比べる前の状態" },
      { id: "on", label: labels.on, title: "この項目の状態" },
      { id: "split", label: "左右で比較", title: "左に前、右に後を並べる(C)" },
    ],
    state.compare,
    onCompare,
    "seg seg--compare",
  );
  return { view, compare };
}
