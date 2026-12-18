// 薄い葉の透過光(Three.js)
// GLSL は shaders/thin-translucency.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 葉の地色に葉脈の暗い線を引き、太陽の位置に近い薄い部分ほど黄緑に透かす。
// uOn を 0 にすると「表から見た暗い葉」になる(比較用)。
import * as THREE from "three";
import source from "../../../shaders/thin-translucency.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const THIN_TRANSLUCENCY_LOOP = 8;

export function createThinTranslucencyMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: THIN_TRANSLUCENCY_LOOP },
      uOn: { value: 1 },
      uTransAmt: { value: 0.9 },
      uVeinAmt: { value: 0.7 },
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
