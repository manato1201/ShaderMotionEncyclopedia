// VHSエフェクト(Three.js)
// GLSL は shaders/vhs-effect.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 夕景の映像を色ごとに横へずらして引き、走査線・ノイズ・流れるトラッキング帯・下端の折れを重ねる。
// uOn を 0 にすると「きれいな元の映像」になる(比較用)。
// デモでは、元の映像(scene)だけを描き込んだ夕景の絵に差し替える。
import * as THREE from "three";
import source from "../../../shaders/vhs-effect.glsl?raw";
import { splitStages, swapGlsl } from "../../kit/glsl";
import { paintDusk, pictureTexture } from "../../kit/scenery";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const VHS_EFFECT_LOOP = 6;

const SCENE = `uniform sampler2D uPicture;
vec3 scene(vec2 p) {
  return texture2D(uPicture, clamp(p, 0.0, 1.0)).rgb;
}`;

export function createVhsEffectMaterial(): THREE.ShaderMaterial {
  const { vertex, ...stages } = splitStages(source);
  let fragment = stages.fragment;
  fragment = swapGlsl(fragment, "vec3 scene(vec2 p) {", "return col;\n}", SCENE);
  fragment = swapGlsl(fragment, "gl_FragColor = ", ";", "gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);");
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: VHS_EFFECT_LOOP },
      uOn: { value: 1 },
      uNoiseAmt: { value: 0.7 },
      uTrackingAmt: { value: 0.8 },
      uPicture: { value: pictureTexture(paintDusk(1280, 940, { ground: "lake", sun: [0.66, 0.46] }), false) },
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
