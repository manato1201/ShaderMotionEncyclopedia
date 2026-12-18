/* GLSL ファイル(shaders/<id>.glsl)を頂点・フラグメントに分ける。
   1 つのファイルに `//== vertex ==` と `//== fragment ==` の見出しを置き、その間をそれぞれの段にする。
   見出しより前の行(説明のコメント)と `//== common ==` の段は両方の先頭に付ける。 */

export type Stages = { vertex: string; fragment: string };

export function splitStages(src: string): Stages {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const out: Record<string, string[]> = {
    head: [],
    common: [],
    vertex: [],
    fragment: [],
  };
  let cur = "head";
  for (const line of lines) {
    const m = /^\s*\/\/==\s*(common|vertex|fragment)\s*==\s*$/.exec(line);
    if (m) {
      cur = m[1]!;
      continue;
    }
    out[cur]!.push(line);
  }
  if (!out.vertex!.length || !out.fragment!.length) {
    throw new Error(
      "GLSL に //== vertex == と //== fragment == の見出しが要る",
    );
  }
  const common = [...out.head!, ...out.common!].join("\n");
  return {
    vertex: `${common}\n${out.vertex!.join("\n")}`,
    fragment: `${common}\n${out.fragment!.join("\n")}`,
  };
}

/** `uniform float uX; // @default 0.5` の既定値を読む(GLSL の検証用ハーネスで使う) */
export function uniformDefaults(
  src: string,
): { name: string; type: string; value: number[] }[] {
  const re =
    /^\s*uniform\s+(float|vec2|vec3|vec4|int)\s+(\w+)\s*;\s*\/\/.*?@default\s+([-\d.,\s]+)/gm;
  const res: { name: string; type: string; value: number[] }[] = [];
  for (let m = re.exec(src); m; m = re.exec(src)) {
    res.push({
      name: m[2]!,
      type: m[1]!,
      value: m[3]!.split(",").map((s) => Number(s.trim())),
    });
  }
  return res;
}

/** `// @harness key=value ...` を読む */
export function harnessSpec(src: string): Record<string, string> {
  const res: Record<string, string> = {};
  const re = /\/\/\s*@harness\s+(.+)$/gm;
  for (let m = re.exec(src); m; m = re.exec(src)) {
    for (const kv of m[1]!.trim().split(/\s+/)) {
      const [k, v] = kv.split("=");
      if (k && v) res[k] = v;
    }
  }
  return res;
}

/** 見本の GLSL の一部(from から to の末尾まで)を差し替える。
    デモだけが描き込んだ絵を使うためのもので、見つからなければ例外にする。 */
export function swapGlsl(source: string, from: string, to: string, replacement: string): string {
  const text = source.replace(/\r\n/g, "\n");
  const start = text.indexOf(from);
  const end = start < 0 ? -1 : text.indexOf(to, start);
  if (end < 0) throw new Error(`GLSL の差し替え位置がない: ${from}`);
  return text.slice(0, start) + replacement + text.slice(end + to.length);
}
