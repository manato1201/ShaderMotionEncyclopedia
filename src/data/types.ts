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
  | "physics"
  | "optics"
  | "sampling"
  | "colorscience"
  | "sdf"
  | "geometryproc"
  | "volumetrics"
  | "interpolation"
  | "uimotion"
  | "constraints";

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
  /** 載せるコード。必須 4 種は書かない(決まった場所のファイル three.ts・shaders/<id>.glsl|.hlsl・
      houdini/<id>/snippet.* を、詳細を開いたときに読み込んで載せる)。任意 3 種の短いコードだけここに書いてよい */
  code?: string;
  /** コードの言語(表示の色分け用。Houdini は vex か python で、snippet.vex / snippet.py のどちらかを決める) */
  lang?: "ts" | "glsl" | "hlsl" | "vex" | "python";
  /** 手順(ノードの組み方など) */
  steps?: string[];
  notes?: string;
  /** 検証スクリプトで確かめたものだけ true */
  verified: boolean;
};

/** 一覧・検索・カードに出す項目(src/items/<id>/item.ts。最初に全件を読み込むので短く保つ) */
export type ItemMeta = {
  id: string;
  cat: CategoryId;
  kind: Kind;
  /** 同じ分類の中の並び順(小さいほど前) */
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
  related?: string[];
};

/** 詳細を開いたときだけ読み込む文章と作り方の説明(src/items/<id>/notes.ts) */
export type ItemNotes = {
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
  refs?: { title: string; url: string }[];
};

/** 1 項目の全部(検証と詳細画面で使う) */
export type Item = ItemMeta & ItemNotes;

export type Category = {
  id: CategoryId;
  kind: Kind;
  name: string;
  /** 例(分類の中身の見当) */
  examples: string;
};
