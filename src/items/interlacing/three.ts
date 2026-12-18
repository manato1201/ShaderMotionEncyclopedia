// インターレース(Three.js)
// GLSL は shaders/interlacing.glsl をそのまま読み込み、見出しで 2 段に分けて ShaderMaterial に渡す。
// テレビの画面の板に貼る。uOn を 0 にするとプログレッシブ表示になる(比較用)。
// デモでは、画面の中の絵(scene)だけを描き込んだ夕景と車の絵に差し替える。
import * as THREE from "three";
import source from "../../../shaders/interlacing.glsl?raw";
import { splitStages, swapGlsl } from "../../kit/glsl";
import { paintCar } from "../../kit/layers";
import { paintDusk, pictureTexture } from "../../kit/scenery";

/** ループ秒数。フィールド切り替え回数(120 回)は整数なので頭と尻が一致する */
export const INTERLACE_LOOP = 4;

/** 時刻 t のフィールド番号(0 = 偶数行、1 = 奇数行)。HUD の実値用 */
export function interlaceField(t: number): number {
  const lt = ((t % INTERLACE_LOOP) + INTERLACE_LOOP) % INTERLACE_LOOP;
  return Math.floor((lt / INTERLACE_LOOP) * INTERLACE_LOOP * 30) % 2;
}

const SCENE = `uniform sampler2D uPicture;
uniform sampler2D uCar;

// 画面の中の絵。carShift はフィールドごとの車のずれ(コーミング用)
vec3 scene(vec2 uv, float phase, float carShift) {
  vec3 col = texture2D(uPicture, uv).rgb;
  // 道路の白線(流れる)
  float dash = step(0.5, fract(uv.x * 8.0 - phase * 2.0)) * smoothstep(0.009, 0.004, abs(uv.y - 0.165));
  col = mix(col, vec3(0.93, 0.86, 0.72), dash);
  // 車: 左右に往復する。フィールドで位置がずれる
  float carX = 0.5 + sin(phase * 2.0) * 0.32 + carShift;
  vec2 size = vec2(0.34, 0.227);
  vec2 cuv = (uv - vec2(carX - size.x * 0.5, 0.1)) / size;
  vec4 car = texture2D(uCar, cuv);
  float inside = step(0.0, cuv.x) * step(cuv.x, 1.0) * step(0.0, cuv.y) * step(cuv.y, 1.0);
  return mix(col, car.rgb, car.a * inside);
}`;

export function createInterlacingMaterial(): THREE.ShaderMaterial {
  const { vertex, ...stages } = splitStages(source);
  let fragment = stages.fragment;
  fragment = swapGlsl(fragment, "// 画面の中の絵。", "return col;\n}", SCENE);
  fragment = swapGlsl(fragment, "gl_FragColor = ", ";", "gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);");
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: INTERLACE_LOOP },
      uOn: { value: 1 },
      uScanLines: { value: 160 },
      uPicture: { value: pictureTexture(paintDusk(1280, 960, { ground: "road", sun: [0.7, 0.45] }), false) },
      uCar: { value: pictureTexture(paintCar(), false) },
      // 光と霧(舞台に合わせて差し替える)
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uLightColor: { value: new THREE.Color(2.6, 2.5, 2.4) },
      uSkyColor: { value: new THREE.Color(0.2, 0.25, 0.3) },
      uGroundColor: { value: new THREE.Color(0.02, 0.02, 0.02) },
      uFogColor: { value: new THREE.Color(0.005, 0.006, 0.008) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
  });
}
