/* ホワイトバランス(白を白く)(Three.js)
   芯の計算: 画面の平均色から光源色を推定し、チャンネルゲインで白を白に戻す。
   GLSLタブ(shaders/white-balance-color-constancy.glsl)のソースをそのまま板に貼る最小再現。
   デモ本体(demo.ts)とは別物。 */
import * as THREE from "three";
import source from "../../../shaders/white-balance-color-constancy.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const WHITEBALANCECOLORCONSTANCY_LOOP = 8;

export function createWhiteBalanceColorConstancyMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: WHITEBALANCECOLORCONSTANCY_LOOP },
      uOn: { value: 1 },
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
