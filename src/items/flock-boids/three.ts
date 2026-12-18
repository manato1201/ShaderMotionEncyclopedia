// 群れの鳥(向きをそろえて回る)(Three.js)
// GLSL は shaders/flock-boids.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 位置はシェーダーが番号と uTime だけで決めるので、CPU 側の粒の状態(速度・位置の積み上げ)はいらない。
import * as THREE from "three";
import source from "../../../shaders/flock-boids.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createFlockBoidsMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 8 },
      uOn: { value: 1 },
      uSpread: { value: 0.55 }, // 群れの広がりの倍率
      uSize: { value: 0.24 }, // 鳥の大きさ(m)
      uColorA: { value: new THREE.Color("#e4dfd6") },
      uColorB: { value: new THREE.Color("#3fd8c7") },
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

/** 鳥の形: 頭を +Y に向け、後退した翼と二股の尾を持つ(長さ 1、翼幅 1.5) */
function birdGeometry(): THREE.BufferGeometry {
  type P = [number, number, number];
  const head: P = [0, 0.55, 0], tail: P = [0, -0.3, 0], back: P = [0, 0.05, 0.09], belly: P = [0, 0.05, -0.08];
  const tri: P[][] = [];
  for (const s of [-1, 1]) {
    const side: P = [0.09 * s, 0.05, 0];
    tri.push([head, back, side], [back, tail, side], [head, side, belly], [side, tail, belly]);
    const root: P = [0.07 * s, 0.22, 0.01], rear: P = [0.07 * s, -0.08, 0.01];
    const elbow: P = [0.38 * s, 0.2, 0.03], inner: P = [0.34 * s, -0.04, 0.02], tip: P = [0.78 * s, -0.14, 0];
    tri.push([root, elbow, inner], [root, inner, rear], [elbow, tip, inner]);
    tri.push([[0, -0.22, 0], [0.17 * s, -0.52, 0.01], [0.02 * s, -0.4, 0]]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(tri.flat(2), 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(tri.length * 6).fill(0), 2));
  geo.computeVertexNormals();
  return geo;
}

/** 主役の描画物。位置はシェーダーで決まるので、元の形の範囲で切らない */
export function createFlockBoidsMesh(material: THREE.ShaderMaterial, count: number): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(birdGeometry(), material, count);
  mesh.frustumCulled = false;
  return mesh;
}
