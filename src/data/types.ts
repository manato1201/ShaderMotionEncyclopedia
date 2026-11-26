/* 1 項目のデータ型(設計書 §3)。文字列は日本語のみ。多言語にするときは string を Text 型へ置き換える。 */

export type Kind = "shader" | "motion";

export type CategoryId =
  // シェーダー
  | "lighting"
  | "surface"
  | "deform"
  | "reveal"
  | "procedural"
  | "screen"
  | "flow"
  // 3D モーション
  | "depth"
  | "camera"
  | "body"
  | "array"
  | "transition"
  | "lightmove"
  | "physics";

export type UseId = "ui" | "film" | "game" | "product" | "diagram";
export type ImpressionId =
  | "immersive"
  | "calm"
  | "brisk"
  | "bold"
  | "soft"
  | "tense"
  | "explanatory"
  | "dreamy";

/** 必須 4 種 */
export type RequiredMethodId = "three" | "glsl" | "hlsl" | "houdini";
/** 任意 3 種 */
export type OptionalMethodId = "blender" | "unreal" | "unity";
export type MethodId = RequiredMethodId | OptionalMethodId;

export type Method = {
  /** 載せるコード(そのまま検証に使うファイルを ?raw で読み込む) */
  code?: string;
  /** コードの言語(表示の色分け用) */
  lang?: "ts" | "glsl" | "hlsl" | "vex" | "python";
  /** 手順(ノードの組み方など) */
  steps?: string[];
  notes?: string;
  /** 検証スクリプトで確かめたものだけ true */
  verified: boolean;
};

export type Item = {
  id: string;
  cat: CategoryId;
  kind: Kind;
  order: number;
  title: string;
  aka?: string[];
  summary: string;
  /** ループ秒数 */
  loop: number;
  uses: UseId[];
  impressions: ImpressionId[];
  /** 比較の 2 状態 */
  compare: { off: string; on: string };
  /** 数値チップ(画角・時間・イージング・uniform) */
  values: string[];
  lookFor: string;
  caution: string;
  tips: string[];
  methods: {
    three: Method;
    glsl: Method;
    hlsl: Method;
    houdini: Method;
    blender?: Method;
    unreal?: Method;
    unity?: Method;
  };
  related?: string[];
  refs?: { title: string; url: string }[];
};

export type Category = {
  id: CategoryId;
  kind: Kind;
  name: string;
  /** 例(分類の中身の見当) */
  examples: string;
};
