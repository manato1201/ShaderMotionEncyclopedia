/* 1 項目のファイルの決まった置き場所(登録・遅延読み込み・検証で共通に使う)。 */
import type { Item, RequiredMethodId } from "./types";

/** 1 項目のフォルダに置くファイル */
export const ITEM_FILES = ["item.ts", "notes.ts", "demo.ts", "three.ts"] as const;

/** 必須 4 種のコードのファイル(プロジェクトの根からの相対パス) */
export function methodFile(it: Pick<Item, "id"> & { methods?: Partial<Item["methods"]> }, k: RequiredMethodId): string {
  switch (k) {
    case "three":
      return `src/items/${it.id}/three.ts`;
    case "glsl":
      return `shaders/${it.id}.glsl`;
    case "hlsl":
      return `shaders/${it.id}.hlsl`;
    case "houdini":
      return `houdini/${it.id}/snippet.${it.methods?.houdini?.lang === "python" ? "py" : "vex"}`;
  }
}
