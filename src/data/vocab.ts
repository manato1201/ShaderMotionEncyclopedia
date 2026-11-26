/* 用途・印象・種類・作り方の語彙(設計書 §4。参考サイトの語彙は使わず、自分で決め直したもの)。 */
import type { ImpressionId, Kind, MethodId, UseId } from "./types";

export const KINDS: Record<Kind, string> = {
  shader: "シェーダー",
  motion: "3D モーション",
};

export const USES: Record<UseId, string> = {
  ui: "UI・Web",
  film: "映像",
  game: "ゲーム",
  product: "製品",
  diagram: "図解",
};

export const IMPRESSIONS: Record<ImpressionId, string> = {
  immersive: "没入",
  calm: "静か",
  brisk: "軽快",
  bold: "力強い",
  soft: "柔らかい",
  tense: "緊張",
  explanatory: "説明的",
  dreamy: "幻想的",
};

export const METHOD_LABELS: Record<MethodId, string> = {
  three: "Three.js",
  glsl: "GLSL",
  hlsl: "HLSL",
  houdini: "Houdini",
  blender: "Blender",
  unreal: "Unreal Engine",
  unity: "Unity",
};

export const REQUIRED_METHODS = ["three", "glsl", "hlsl", "houdini"] as const;
export const OPTIONAL_METHODS = ["blender", "unreal", "unity"] as const;

/** 検証済みの作り方に添える「どう確かめたか」 */
export const VERIFIED_HOW: Record<MethodId, string> = {
  three: "ヘッドレス Chrome でデモを描画して確認",
  glsl: "ヘッドレス Chrome でコンパイル・描画して確認",
  hlsl: "dxc(Windows SDK 10.0.22621)でコンパイルして確認",
  houdini: "hython(Houdini 22.0)で組んで cook して確認",
  blender: "Blender で実行して確認",
  unreal: "Unreal Engine で確認",
  unity: "Unity で確認",
};
