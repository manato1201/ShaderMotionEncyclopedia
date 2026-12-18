// ワイヤーフレーム表示(Three.js)
// 結び目の形状をインデックスなしに展開し、三角形ごとに重心座標の属性(aBary)を付ける。
// GLSL タブのシェーダーが、重心座標の最小成分から辺を判定して線を重ねる。
import * as THREE from "three";
import source from "../../../shaders/wireframe-overlay.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const LOOP = 8;

export function knotGeometry(): THREE.BufferGeometry {
  const base = new THREE.TorusKnotGeometry(0.72, 0.24, 120, 20);
  const geo = base.toNonIndexed();
  base.dispose();
  const count = geo.attributes.position!.count;
  const bary = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 3) {
    bary.set([1, 0, 0], i * 3);
    bary.set([0, 1, 0], (i + 1) * 3);
    bary.set([0, 0, 1], (i + 2) * 3);
  }
  geo.setAttribute("aBary", new THREE.BufferAttribute(bary, 3));
  return geo;
}

export function createMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uOn: { value: 1 },
      uAmount: { value: 1 },
      uBaseColor: { value: new THREE.Color(0.10, 0.48, 0.55) },
      uLineColor: { value: new THREE.Color(0.95, 0.60, 0.14) },
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uLightColor: { value: new THREE.Color(2.6, 2.5, 2.4) },
      uSkyColor: { value: new THREE.Color(0.35, 0.42, 0.52) },
      uGroundColor: { value: new THREE.Color(0.05, 0.045, 0.04) },
      uFogColor: { value: new THREE.Color(0.004, 0.005, 0.007) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
  });
}
