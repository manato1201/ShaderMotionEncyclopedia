// CRTエフェクト(Three.js)
// GLSL は shaders/crt-effect.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// uOn を 0 にすると効果なしの比較状態になる。
// デモでは、ゲーム画面(gameScene)だけをドット絵のテクスチャに差し替える。
import * as THREE from "three";
import source from "../../../shaders/crt-effect.glsl?raw";
import { splitStages, swapGlsl } from "../../kit/glsl";
import { GAME_H, GAME_W, drawGame } from "../../kit/layers";
import { canvas, pictureTexture } from "../../kit/scenery";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const LOOP = 6;

const SCENE = `uniform sampler2D uPicture;
vec3 gameScene(vec2 p, float t, float loopSec) {
  return texture2D(uPicture, p).rgb;
}`;

/** 画面に映すドット絵。draw(t) で時刻 t の 1 枚を描き直す */
export function createCrtPicture(): { texture: THREE.CanvasTexture; draw(t: number): void } {
  const [source_, c] = canvas(GAME_W, GAME_H);
  const texture = pictureTexture(source_, false);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  return {
    texture,
    draw(t) {
      drawGame(c, ((t / LOOP) % 1 + 1) % 1);
      texture.needsUpdate = true;
    },
  };
}

export function createCrtEffectMaterial(
  opts: { colorA?: THREE.ColorRepresentation; colorB?: THREE.ColorRepresentation; amount?: number; picture?: THREE.Texture } = {},
): THREE.ShaderMaterial {
  const { vertex, ...stages } = splitStages(source);
  let fragment = stages.fragment;
  fragment = swapGlsl(fragment, "vec3 gameScene(vec2 p, float t, float loopSec) {", "return col;\n}", SCENE);
  // 画面に細かい縞が収まらない大きさでは縞を弱める(モアレ防止)。周辺の暗さも少し控える
  fragment = swapGlsl(fragment, "float scan = ", ";", "float scan = 0.72 + 0.28 * sin(sp.y * 760.0) * (1.0 - smoothstep(0.2, 0.45, fwidth(sp.y) * 121.0));");
  fragment = swapGlsl(fragment, "float grille = ", ";", "float grille = 0.82 + 0.18 * sin(sp.x * 1500.0) * (1.0 - smoothstep(0.2, 0.45, fwidth(sp.x) * 239.0));");
  fragment = swapGlsl(fragment, "float vig = ", ";", "float vig = 1.0 - 0.36 * pow(length(cc), 2.6) * uAmount;");
  fragment = swapGlsl(fragment, "col *= clamp(vig, 0.15, 1.0);", ";", "col *= clamp(vig, 0.15, 1.0) * mix(1.0, 1.25, min(uAmount, 1.0));");
  fragment = swapGlsl(fragment, "gl_FragColor = ", ";", "gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), alpha);");
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: false,
    depthWrite: true,
    side: THREE.FrontSide,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: LOOP },
      uOn: { value: 1 },
      uAmount: { value: opts.amount ?? 1.0 }, // CRT の強さ
      uPicture: { value: opts.picture ?? null },
      uColorA: { value: new THREE.Color(opts.colorA ?? "#3fd8c7") },
      uColorB: { value: new THREE.Color(opts.colorB ?? "#ff6f61") },
      // 光と霧(舞台に合わせて studio.bind で差し替える)
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uLightColor: { value: new THREE.Color(1.4, 1.35, 1.3) },
      uSkyColor: { value: new THREE.Color(0.2, 0.25, 0.3) },
      uGroundColor: { value: new THREE.Color(0.02, 0.02, 0.02) },
      uFogColor: { value: new THREE.Color(0.005, 0.006, 0.008) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
  });
}
