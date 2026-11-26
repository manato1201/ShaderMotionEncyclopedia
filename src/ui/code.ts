/* コードの色分け(自作の小さな字句分け)。結果は span の textContent で組む(innerHTML は使わない)。 */
import type { Method } from "../data/types";
import { el } from "./dom";

type Lang = NonNullable<Method["lang"]>;

const KW: Record<Lang, string> = {
  ts: "import export from const let var function return if else for of in new type as typeof interface extends class this true false null undefined void readonly async await",
  glsl: "uniform varying attribute in out inout const if else for while return discard break continue struct precision highp mediump lowp true false",
  hlsl: "cbuffer struct register return if else for while discard clip in out inout const static uniform true false unroll",
  vex: "if else foreach for while return int float vector vector2 vector4 matrix matrix3 string void",
  python:
    "import from def return for in if else elif with as assert and or not None True False lambda class try except",
};
const TYPES = new Set(
  "float int uint bool void vec2 vec3 vec4 mat3 mat4 sampler2D float2 float3 float4 float3x3 float4x4 half number string boolean".split(
    " ",
  ),
);

/** 字句: コメント・文字列・数・語・その他 */
const TOKEN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d+(?:\.\d*)?(?:e[-+]?\d+)?\b|\.\d+\b)|([@A-Za-z_][\w]*)/g;

export function highlight(code: string, lang: Lang | undefined): HTMLElement {
  const pre = el("pre", "code");
  const c = el("code");
  pre.append(c);
  const kw = new Set((KW[lang ?? "ts"] ?? "").split(" "));
  const commentHash = lang === "python"; // # はコメント(Python だけ)
  let last = 0;
  const push = (text: string, cls?: string) => {
    if (!text) return;
    if (cls) c.append(el("span", cls, text));
    else c.append(document.createTextNode(text));
  };
  for (let m = TOKEN.exec(code); m; m = TOKEN.exec(code)) {
    if (m[1] && m[1].startsWith("#") && !commentHash) {
      // GLSL/HLSL の # は前処理。色を付けずに 1 文字だけ進める
      push(code.slice(last, m.index + 1));
      last = m.index + 1;
      TOKEN.lastIndex = last;
      continue;
    }
    push(code.slice(last, m.index));
    const [tok] = m;
    if (m[1]) push(tok, "tk-c");
    else if (m[2]) push(tok, "tk-s");
    else if (m[3]) push(tok, "tk-n");
    else if (m[4]) {
      const next = code.slice(m.index + tok.length).match(/^\s*\(/);
      if (kw.has(tok)) push(tok, "tk-k");
      else if (TYPES.has(tok)) push(tok, "tk-t");
      else if (
        tok.startsWith("@") ||
        (/^[uv]?[A-Z]\w*$/.test(tok) && lang !== "python")
      )
        push(tok, next ? "tk-f" : "tk-v");
      else if (next) push(tok, "tk-f");
      else push(tok);
    }
    last = m.index + tok.length;
  }
  push(code.slice(last));
  TOKEN.lastIndex = 0;
  return pre;
}
